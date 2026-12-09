// Command prism-demo serves a gallery of the Go build of Prism.
//
//	go run ./cmd/prism-demo            # http://localhost:3260
//	go run ./cmd/prism-demo -addr :8080
//
// "/" shows the typed components with sample data; "/recipes" renders the markup of every
// component in the kit. ?hue=150&scheme=dark re-themes either page.
package main

import (
	"flag"
	"html/template"
	"log"
	"net/http"
	"strconv"

	"github.com/nirwo/components/packages/go/prism"
)

var page = template.Must(template.New("page").Parse(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{.Title}}</title>
{{.Head}}
<style>
  body { margin: 0; background: var(--pz-ground); }
  .demo { max-inline-size: 1120px; margin-inline: auto; padding: 32px 24px 80px; display: grid; gap: 40px; }
  .demo h1 { font: 700 2rem/1.1 var(--pz-font-display); margin: 0; }
  .demo h2 { font: 650 1.15rem/1.2 var(--pz-font-display); margin: 0 0 14px; color: var(--pz-ink-soft); letter-spacing: 0.02em; text-transform: uppercase; }
  .demo header { display: flex; flex-wrap: wrap; gap: 16px 28px; align-items: end; justify-content: space-between; }
  .demo header p { margin: 6px 0 0; color: var(--pz-ink-soft); }
  .demo header form { display: flex; flex-wrap: wrap; gap: 16px; align-items: end; }
  .demo header form .pz-slider { inline-size: 220px; }
  .row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); align-items: start; }
  .stack { display: grid; gap: 16px; }
  .recipe { display: grid; gap: 10px; }
  .recipe h3 { margin: 0; font: 600 1rem var(--pz-font-display); }
  .recipe small { color: var(--pz-ink-soft); }
  a.nav { color: var(--pz-primary); }
  .grid > .pz-surface[data-tone], .stack > .pz-surface[data-tone] { display: grid; gap: 18px; align-content: start; }
</style>
</head>
{{.Body}}
</html>`))

type view struct {
	Title string
	Head  template.HTML
	Body  template.HTML
}

func main() {
	addr := flag.String("addr", ":3260", "address to listen on")
	flag.Parse()

	mux := http.NewServeMux()
	mux.Handle("/prism/", http.StripPrefix("/prism/", prism.Handler()))
	mux.HandleFunc("/{$}", func(w http.ResponseWriter, r *http.Request) { render(w, r, "Prism for Go", gallery()) })
	mux.HandleFunc("/recipes", func(w http.ResponseWriter, r *http.Request) { render(w, r, "Prism for Go: every recipe", recipes()) })

	log.Printf("Prism for Go demo on http://localhost%s", *addr)
	log.Fatal(http.ListenAndServe(*addr, mux))
}

func render(w http.ResponseWriter, r *http.Request, title string, content prism.HTML) {
	hue := prism.DefaultHue
	if h, err := strconv.Atoi(r.URL.Query().Get("hue")); err == nil && h >= 0 && h <= 360 {
		hue = h
	}
	scheme := prism.Scheme(r.URL.Query().Get("scheme"))
	if scheme != prism.SchemeLight && scheme != prism.SchemeDark {
		scheme = prism.SchemeAuto
	}
	body := prism.Scope{Tag: "body", Hue: prism.Hue(hue), Scheme: scheme, Children: prism.El("main", []prism.Attr{prism.A("class", "demo")},
		header(title, r.URL.Path, hue, scheme), content)}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	if err := page.Execute(w, view{Title: title, Head: prism.Head("/prism"), Body: body.HTML()}); err != nil {
		log.Print(err)
	}
}

func header(title, path string, hue int, scheme prism.Scheme) prism.HTML {
	other, otherLabel := "/recipes", "See every recipe"
	if path == "/recipes" {
		other, otherLabel = "/", "Back to the components"
	}
	link := prism.El("a", []prism.Attr{prism.A("class", "nav"), prism.A("href", other+"?hue="+strconv.Itoa(hue)+"&scheme="+string(scheme))}, prism.Text(otherLabel))
	return prism.El("header", nil,
		prism.El("div", nil,
			prism.El("h1", nil, prism.Text(title)),
			prism.El("p", nil, prism.Text("Server-rendered with Go's standard library. "), link)),
		prism.El("form", []prism.Attr{prism.A("method", "get")},
			prism.Slider{ID: "hue", Name: "hue", Label: "Hue", Max: 360, Value: float64(hue), Format: "{value}°",
				Track: "linear-gradient(to right in oklch longer hue, oklch(62% 0.2 0), oklch(62% 0.2 360))"}.HTML(),
			prism.Segmented{Label: "Scheme", Name: "scheme", Value: string(scheme), Options: []prism.Option{
				{Value: "", Label: "Auto"}, {Value: "light", Label: "Light"}, {Value: "dark", Label: "Dark"}}}.HTML(),
			prism.Button{Label: "Apply", Type: "submit", Variant: prism.VariantQuiet}.HTML()))
}

func section(title string, class string, items ...prism.Component) prism.HTML {
	return prism.El("section", nil, prism.El("h2", nil, prism.Text(title)), prism.El("div", []prism.Attr{prism.A("class", class)}, prism.Render(items...)))
}

func recipes() prism.HTML {
	var parts []prism.HTML
	group := ""
	for _, name := range prism.RecipeNames() {
		if g := prism.RecipeGroup(name); g != group {
			group = g
			parts = append(parts, prism.El("h2", nil, prism.Text(g)))
		}
		markup, _ := prism.Recipe(name)
		parts = append(parts, prism.Surface{Class: "recipe", Children: prism.Join(
			prism.El("h3", nil, prism.Text(name)), markup)}.HTML())
	}
	return prism.El("div", []prism.Attr{prism.A("class", "stack")}, parts...)
}
