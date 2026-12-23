package prism

import "fmt"

// maxBands is the most bands a Refraction can hold.
const maxBands = 8

// BandTone is the token that colours a Refraction band. Its text colour follows.
type BandTone string

const (
	BandGround     BandTone = "ground"
	BandSurface    BandTone = "surface"
	BandSunken     BandTone = "sunken"
	BandInk        BandTone = "ink"
	BandLineStrong BandTone = "line-strong"
	BandSelected   BandTone = "selected"
	BandPrimary    BandTone = "primary"
	BandSpark      BandTone = "spark"
)

// Band is one thing the light of a Refraction splits into. Detail is a few words under the label.
type Band struct {
	Label  string
	Detail string
	Tone   BandTone
}

// Refraction is an opening picture: a beam goes into a glass prism and leaves as two to eight
// labelled bands (more are left out). Label describes the picture to assistive tech. The script
// draws the light with WebGL; without it a still drawing shows. Style takes the custom properties
// in RecipeNotes("Refraction"), such as "--pz-refraction-height: 360px".
type Refraction struct {
	Label      string
	Bands      []Band
	PauseLabel string // defaults to "Pause light"
	PlayLabel  string // defaults to "Play light"
	Style      string
	Class      string
}

func (r Refraction) HTML() HTML {
	bands := r.Bands[:min(len(r.Bands), maxBands)]
	rows := make([]HTML, 0, len(bands))
	for i, band := range bands {
		content := El("span", nil, Text(band.Label))
		if band.Detail != "" {
			content = Join(content, El("small", nil, Text(band.Detail)))
		}
		rows = append(rows, El("li", []Attr{cls("pz-refraction__band"), A("data-tone", orDefault(string(band.Tone), string(BandSurface))), A("style", fmt.Sprintf("--pz-i: %d", i))}, content))
	}
	class := "pz-refraction"
	if r.Class != "" {
		class += " " + r.Class
	}
	style := fmt.Sprintf("--pz-n: %d", len(bands))
	if r.Style != "" {
		style += "; " + r.Style
	}
	hidden := A("aria-hidden", "true")
	prism := El("svg", []Attr{cls("pz-refraction__prism"), A("viewBox", "0 0 200 180")},
		El("line", []Attr{cls("pz-refraction__ray"), A("x1", "-60"), A("y1", "112"), A("x2", "52"), A("y2", "96")}),
		El("path", []Attr{cls("pz-refraction__body"), A("d", "M100 8 L192 168 H8 Z")}),
		El("path", []Attr{cls("pz-refraction__inside"), A("d", "M52 96 L142 82 L152 100 Z")}),
		El("path", []Attr{cls("pz-refraction__edge"), A("d", "M100 8 L8 168")}))
	pause := Button{Label: orDefault(r.PauseLabel, "Pause light"), Variant: VariantQuiet, Size: SizeSM,
		Attrs: []Attr{A("data-pz-play-label", orDefault(r.PlayLabel, "Play light"))}}
	return El("figure", []Attr{cls(class), A("aria-label", r.Label), A("style", style)},
		El("canvas", []Attr{cls("pz-refraction__light"), hidden}),
		El("div", []Attr{cls("pz-refraction__glass"), hidden}, El("div", []Attr{cls("pz-refraction__mark")}), prism),
		El("ul", []Attr{cls("pz-refraction__bands")}, rows...),
		El("div", []Attr{cls("pz-refraction__pause")}, pause.HTML()))
}

// HueOption is one swatch in a HuePicker. Hue is 0-360, as Scope takes it.
type HueOption struct {
	Label string
	Hue   int
}

// HuePicker recolours the Scope around it, or the element whose id is ScopeID, with one of a few
// named hues (a native radio group). Name must be unique on the page. Value marks a swatch; nil
// lets the script mark the one the scope has. Needs the script, which fires pz:valuechange.
type HuePicker struct {
	Label   string
	Name    string
	Value   *int
	ScopeID string
	Options []HueOption
}

func (h HuePicker) HTML() HTML {
	options := make([]HTML, 0, len(h.Options))
	for _, o := range h.Options {
		isChecked := h.Value != nil && *h.Value == o.Hue
		options = append(options, El("label", []Attr{cls("pz-hues__option"), A("style", fmt.Sprintf("--pz-swatch: %d", o.Hue))},
			El("input", attrs([]Attr{A("type", "radio"), A("name", h.Name), A("value", fmt.Sprint(o.Hue))}, flagIf(isChecked, "checked"))),
			Text(o.Label)))
	}
	return El("fieldset", attrs([]Attr{cls("pz-hues")}, attrIf("data-pz-scope", h.ScopeID)),
		El("legend", []Attr{cls("pz-label")}, Text(h.Label)),
		El("div", []Attr{cls("pz-hues__list")}, options...))
}

// SchemeToggle switches the Scope around it, or the element whose id is ScopeID, between light and
// dark. Label names the button and defaults to "Dark mode". Needs the script, which keeps
// aria-pressed right and fires pz:schemechange; remember the choice there.
type SchemeToggle struct {
	Label   string
	ScopeID string
}

func (s SchemeToggle) HTML() HTML {
	return El("button", attrs([]Attr{A("type", "button"), cls("pz-scheme"), A("aria-label", orDefault(s.Label, "Dark mode")), A("aria-pressed", "false")}, attrIf("data-pz-scope", s.ScopeID)),
		El("svg", []Attr{A("viewBox", "0 0 24 24"), A("aria-hidden", "true")},
			El("g", []Attr{cls("pz-scheme__sun")},
				El("circle", []Attr{A("cx", "12"), A("cy", "12"), A("r", "4")}),
				El("path", []Attr{A("d", "M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6")})),
			El("path", []Attr{cls("pz-scheme__moon"), A("d", "M15.5 14.5A6.2 6.2 0 0 1 9.2 5.2 6.4 6.4 0 1 0 15.5 14.5Z")})))
}
