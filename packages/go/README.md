# Prism for Go

Prism as server-rendered HTML from Go, using only the standard library. Each component is a struct
whose `HTML()` method returns `template.HTML`, so it drops into `html/template` (or templ, via
`templ.Raw`) without being escaped again. The stylesheet and the dependency-free behaviours of
`@prism/html` are embedded in the package, so a Go binary serves the whole kit with nothing to
install or build.

```go
import "github.com/nirwo/components/packages/go/prism"

mux.Handle("/prism/", http.StripPrefix("/prism/", prism.Handler()))

// in <head>
prism.Head("/prism") // <link> to prism.css and <script type="module"> for the behaviours

// in <body>
prism.Scope{Hue: prism.Hue(150), Children: prism.Render(
	prism.Button{Label: "Publish"},
	prism.Badge{Label: "Live", Tone: prism.ToneSpark},
	prism.Meter{ID: "storage", Label: "Storage", Value: 462, Max: 500, ValueText: "462 of 500 MB"},
)}.HTML()
```

The script is optional. Every component renders and reads correctly without it; only the
behaviours (sorting a table, switching tabs, opening a dialog, copying code) need it.

## Run the demo

```bash
cd packages/go
go run ./cmd/prism-demo          # http://localhost:3260
go test ./...
```

`/` shows the typed components with sample data. `/recipes` renders every component in the kit.
Add `?hue=150&scheme=dark` to re-theme either page.

## What is in it

| | |
| --- | --- |
| Tokens | `Scope` (hue, light/dark), `Token` constants for every `--pz-*` property |
| Core | `Surface`, `Button`, `Badge`, `Field`, `Switch`, `Checkbox`, `Segmented`, `Slider`, `Meter`, `Dialog`, `Spinner`, `AvatarStack`, `Sparkline` |
| Display | `DataTable`, `BarChart`, `DonutChart`, `StatCard`, `Timeline`, `Tag`, `KeyValueList`, `CodeBlock` |
| Forms | `Select`, `Textarea`, `SearchField` |
| Navigation | `Tabs`, `Accordion`, `Breadcrumbs`, `Pagination` |
| Feedback | `Alert`, `Banner`, `Skeleton`, `ProgressRing`, `EmptyState`, `Kbd` |
| Light | `Refraction`, `HuePicker`, `SchemeToggle` |
| Monitoring | `StatusGlyph`, `HealthTile`, `UptimeBars`, plus `StatusFor`, `WorstStatus` |
| Everything else | `Recipe(name)` returns the markup of any of the kit's ~100 components, `RecipeNotes(name)` its usage notes |

Charts and traces are computed in Go with the same maths as the React components (sparkline and
tile paths, bar heights, donut arcs, pagination gaps), so the server and the browser draw the same
thing. The tests check those numbers against the HTML recipes, and check that every `pz-` class
the builders write exists in the kit.

## Keeping it in sync

`prism/assets/` is a copy of `prebuilt/prism.css`, `packages/html/src/*.js` and
`packages/html/recipes/*.html`. After any kit change run `node tools/build-go.mjs`; the pre-commit
hook runs `--check`. When the React markup of a typed component changes, update its builder here
too: `go test ./...` fails on renamed classes.
