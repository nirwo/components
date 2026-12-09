package prism

import (
	"embed"
	"io/fs"
	"net/http"
	"regexp"
	"sort"
	"strings"
)

// The assets are copies made by tools/build-go.mjs; do not edit them here.
//
//go:embed assets/prism.css assets/js/*.js assets/recipes/*.html
var assets embed.FS

// CSS returns the whole Prism stylesheet: the tokens and every component style.
func CSS() string {
	data, err := assets.ReadFile("assets/prism.css")
	if err != nil {
		panic("prism: embedded stylesheet missing: " + err.Error())
	}
	return string(data)
}

// Assets is the stylesheet and the behaviour scripts as a file system:
// prism.css, js/index.js (the entry module) and the modules it imports.
func Assets() fs.FS {
	sub, err := fs.Sub(assets, "assets")
	if err != nil {
		panic(err)
	}
	return sub
}

// Handler serves Assets. Mount it under a prefix with http.StripPrefix:
//
//	mux.Handle("/prism/", http.StripPrefix("/prism/", prism.Handler()))
//
// and put prism.Head("/prism") in the page's <head>.
func Handler() http.Handler {
	files := http.FileServerFS(Assets())
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "recipes/") || strings.HasPrefix(r.URL.Path, "/recipes/") {
			http.NotFound(w, r)
			return
		}
		if strings.HasSuffix(r.URL.Path, ".js") {
			w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
		}
		files.ServeHTTP(w, r)
	})
}

// Head returns the <link> for the stylesheet and the <script type="module"> that wires up every
// interactive component, for assets served by Handler under prefix (for example "/prism").
// The script is optional: every component renders and reads correctly without it, and only the
// behaviours (sorting, tab switching, dialogs opening) need it.
func Head(prefix string) HTML {
	prefix = strings.TrimSuffix(prefix, "/")
	return Join(
		El("link", []Attr{A("rel", "stylesheet"), A("href", prefix+"/prism.css")}),
		Raw("\n"),
		El("script", []Attr{A("type", "module"), A("src", prefix+"/js/index.js")}),
	)
}

var recipeBlock = regexp.MustCompile(`(?s)<!-- pz:([A-Za-z]+)\n(.*?)-->\n(.*?)<!-- /pz:([A-Za-z]+) -->`)

type recipe struct {
	group, notes string
	markup       HTML
}

var recipes = func() map[string]recipe {
	out := map[string]recipe{}
	entries, _ := fs.Glob(assets, "assets/recipes/*.html")
	for _, path := range entries {
		data, _ := assets.ReadFile(path)
		group := strings.TrimSuffix(strings.TrimPrefix(path, "assets/recipes/"), ".html")
		for _, m := range recipeBlock.FindAllStringSubmatch(string(data), -1) {
			if m[1] != m[4] {
				continue
			}
			out[m[1]] = recipe{group: group, notes: strings.TrimSpace(m[2]), markup: HTML(strings.TrimSpace(m[3]))}
		}
	}
	return out
}()

// Recipe returns the sample markup of any Prism component by its React name ("Carousel",
// "PricingTable"), copied from the HTML recipes. It covers the whole kit, including the
// components this package has no typed builder for: edit the returned markup, or use it as the
// reference for the attributes a component needs. ok is false for an unknown name.
func Recipe(name string) (markup HTML, ok bool) {
	r, ok := recipes[name]
	return r.markup, ok
}

// RecipeNotes returns the usage notes written above a recipe: the attributes, ids and events.
func RecipeNotes(name string) string { return recipes[name].notes }

// RecipeGroup returns the group a recipe belongs to ("core", "forms", "monitoring", ...).
func RecipeGroup(name string) string { return recipes[name].group }

// RecipeNames lists every recipe, sorted by group and then name.
func RecipeNames() []string {
	names := make([]string, 0, len(recipes))
	for name := range recipes {
		names = append(names, name)
	}
	sort.Slice(names, func(i, j int) bool {
		gi, gj := recipes[names[i]].group, recipes[names[j]].group
		if gi != gj {
			return gi < gj
		}
		return names[i] < names[j]
	})
	return names
}
