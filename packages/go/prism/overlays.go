package prism

import (
	"math"
	"strconv"
)

// Icon paths shared by the overlay components (svg.pz-oicon).
const (
	IconInfo    = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.6v.2"
	IconCheck   = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.4l2.8 2.8L16 9.6"
	IconWarning = "M12 4 21.5 20h-19L12 4ZM12 10v4.5M12 17.1v.2"
	IconClose   = "M6 6l12 12M18 6 6 18"
	IconCopy    = "M9 9h10v11H9zM5 15V4h10"
)

func oicon(path string) HTML {
	return El("svg", []Attr{cls("pz-oicon"), A("viewBox", "0 0 24 24"), A("aria-hidden", "true"), A("focusable", "false")}, El("path", []Attr{A("d", path)}))
}

// Alert is an inline message. Tone: neutral (default, info icon), primary (check) or danger
// (warning, announced at once).
type Alert struct {
	Tone    Tone
	Title   string
	Body    HTML
	Actions []Button
}

func (a Alert) HTML() HTML {
	tone := orDefault(string(a.Tone), string(ToneNeutral))
	icon, role := IconInfo, "status"
	switch Tone(tone) {
	case TonePrimary:
		icon = IconCheck
	case ToneDanger:
		icon, role = IconWarning, "alert"
	}
	text := []HTML{El("p", []Attr{cls("pz-alert__title"), A("dir", "auto")}, Text(a.Title))}
	if a.Body != "" {
		text = append(text, El("div", []Attr{cls("pz-alert__body")}, a.Body))
	}
	if len(a.Actions) > 0 {
		var actions []HTML
		for _, b := range a.Actions {
			if b.Size == "" {
				b.Size = SizeSM
			}
			actions = append(actions, b.HTML())
		}
		text = append(text, El("div", []Attr{cls("pz-alert__actions")}, actions...))
	}
	return El("div", []Attr{cls("pz-alert"), A("data-tone", tone), A("role", role)},
		El("span", []Attr{cls("pz-alert__icon"), A("aria-hidden", "true")}, oicon(icon)),
		El("div", []Attr{cls("pz-alert__text")}, text...))
}

// Banner is a page-wide announcement strip. Dismissible adds a close button (needs the script).
type Banner struct {
	Label        string
	Message      HTML
	Action       HTML
	Dismissible  bool
	DismissLabel string
}

func (b Banner) HTML() HTML {
	parts := []HTML{El("div", []Attr{cls("pz-banner__message"), A("dir", "auto")}, b.Message)}
	if b.Action != "" {
		parts = append(parts, El("div", []Attr{cls("pz-banner__action")}, b.Action))
	}
	if b.Dismissible {
		parts = append(parts, El("button", []Attr{A("type", "button"), cls("pz-close pz-banner__close"), A("aria-label", orDefault(b.DismissLabel, "Dismiss announcement"))}, oicon(IconClose)))
	}
	return El("section", []Attr{cls("pz-banner"), A("aria-label", orDefault(b.Label, "Announcement"))}, parts...)
}

// SkeletonVariant is the shape of a loading placeholder.
type SkeletonVariant string

const (
	SkeletonText   SkeletonVariant = "text"
	SkeletonBlock  SkeletonVariant = "block"
	SkeletonCircle SkeletonVariant = "circle"
)

// Skeleton is a loading placeholder. Lines counts text lines; Width and Height are CSS lengths.
type Skeleton struct {
	Variant SkeletonVariant
	Lines   int
	Width   string
	Height  string
}

func (s Skeleton) HTML() HTML {
	variant := orDefault(string(s.Variant), string(SkeletonText))
	bones := 1
	if variant == string(SkeletonText) && s.Lines > 1 {
		bones = s.Lines
	}
	var parts []HTML
	for i := 0; i < bones; i++ {
		parts = append(parts, El("span", []Attr{cls("pz-skel__bone")}))
	}
	var decls []string
	if s.Width != "" {
		decls = append(decls, "--pz-skel-w:"+s.Width)
	}
	if s.Height != "" {
		decls = append(decls, "--pz-skel-h:"+s.Height)
	}
	return El("span", attrs([]Attr{cls("pz-skel"), A("data-variant", variant)}, attrIf("style", style(decls...)), []Attr{A("aria-hidden", "true")}), parts...)
}

// ProgressRing is a circular progress bar. Size is its diameter (default 112px). Format turns
// value and max into the centre text (default: a whole percentage).
type ProgressRing struct {
	Label  string
	Value  float64
	Max    float64
	Size   string
	Format func(value, max float64) string
}

func (p ProgressRing) HTML() HTML {
	max := p.Max
	if max <= 0 {
		max = 100
	}
	value := math.Min(math.Max(p.Value, 0), max)
	percent := value / max * 100
	text := strconv.Itoa(int(math.Round(percent))) + "%"
	if p.Format != nil {
		text = p.Format(value, max)
	}
	return El("div", []Attr{A("role", "progressbar"), A("aria-label", p.Label), A("aria-valuemin", "0"), A("aria-valuemax", num(max)),
		A("aria-valuenow", num(value)), A("aria-valuetext", text), cls("pz-ring"), A("style", "--pz-size:"+orDefault(p.Size, "112px"))},
		El("svg", []Attr{cls("pz-ring__svg"), A("viewBox", "0 0 100 100"), A("aria-hidden", "true"), A("focusable", "false")},
			El("circle", []Attr{cls("pz-ring__track"), A("cx", "50"), A("cy", "50"), A("r", "45"), A("pathLength", "100")}),
			El("circle", []Attr{cls("pz-ring__fill"), A("cx", "50"), A("cy", "50"), A("r", "45"), A("pathLength", "100"), A("stroke-dasharray", num(percent)+" 100")})),
		El("span", []Attr{cls("pz-ring__value"), A("aria-hidden", "true")}, Text(text)))
}

// EmptyState says there is nothing here yet and what to do. Heading defaults to "h3".
type EmptyState struct {
	Art     HTML
	Title   string
	Copy    string
	Action  Component
	Heading string
}

func (e EmptyState) HTML() HTML {
	var parts []HTML
	if e.Art != "" {
		parts = append(parts, El("div", []Attr{cls("pz-empty__art"), A("aria-hidden", "true")}, e.Art))
	}
	parts = append(parts, El(orDefault(e.Heading, "h3"), []Attr{cls("pz-empty__title"), A("dir", "auto")}, Text(e.Title)))
	if e.Copy != "" {
		parts = append(parts, El("p", []Attr{cls("pz-empty__copy")}, Text(e.Copy)))
	}
	if e.Action != nil {
		parts = append(parts, El("div", []Attr{cls("pz-empty__action")}, e.Action.HTML()))
	}
	return El("div", []Attr{cls("pz-empty")}, parts...)
}

// Kbd shows a key or a combination: Kbd{Keys: []string{"Ctrl", "K"}} reads "Ctrl plus K".
type Kbd struct {
	Keys []string
}

func (k Kbd) HTML() HTML {
	if len(k.Keys) == 1 {
		return El("kbd", []Attr{cls("pz-kbd")}, Text(k.Keys[0]))
	}
	var parts []HTML
	for i, key := range k.Keys {
		if i > 0 {
			parts = append(parts, El("span", []Attr{cls("pz-kbd-combo__join"), A("aria-hidden", "true")}, Text("+")), El("span", []Attr{cls("pz-sr")}, Text(" plus ")))
		}
		parts = append(parts, El("kbd", []Attr{cls("pz-kbd")}, Text(key)))
	}
	return El("kbd", []Attr{cls("pz-kbd-combo")}, parts...)
}
