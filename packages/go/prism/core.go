package prism

import (
	"fmt"
	"math"
	"strconv"
	"strings"
)

// Tone is a colour role shared by Surface, Badge and Alert.
type Tone string

const (
	ToneRaised  Tone = "raised"
	ToneSunken  Tone = "sunken"
	ToneNeutral Tone = "neutral"
	TonePrimary Tone = "primary"
	ToneSpark   Tone = "spark"
	ToneDanger  Tone = "danger"
)

// Surface is a panel. Tone is ToneRaised (default) or ToneSunken. Spotlight adds a soft light that
// follows the pointer (needs the script).
type Surface struct {
	Tone      Tone
	Spotlight bool
	Class     string
	Children  HTML
}

func (s Surface) HTML() HTML {
	class := "pz-surface"
	if s.Spotlight {
		class += " pz-spotlight"
	}
	if s.Class != "" {
		class += " " + s.Class
	}
	return El("div", []Attr{cls(class), A("data-tone", string(orDefault(string(s.Tone), string(ToneRaised))))}, s.Children)
}

// Variant is a Button's look.
type Variant string

const (
	VariantPrimary Variant = "primary"
	VariantSpark   Variant = "spark"
	VariantQuiet   Variant = "quiet"
	VariantGlass   Variant = "glass"
	VariantDanger  Variant = "danger"
)

// Size is a control size.
type Size string

const (
	SizeMD Size = "md"
	SizeSM Size = "sm"
)

// Button is a pz-btn. Label is plain text; use Content for markup (an icon and text). Type defaults
// to "button". OpensDialog / ClosesDialog wire it to a Dialog without any script of your own.
type Button struct {
	Label        string
	Content      HTML
	Variant      Variant
	Size         Size
	Type         string
	Disabled     bool
	OpensDialog  string // the id of a Dialog this button opens
	ClosesDialog bool   // closes the Dialog it sits in
	Class        string
	Attrs        []Attr
}

func (b Button) HTML() HTML {
	class := "pz-btn"
	if b.Class != "" {
		class += " " + b.Class
	}
	content := b.Content
	if content == "" {
		content = Text(b.Label)
	}
	return El("button", attrs(
		[]Attr{A("type", orDefault(b.Type, "button")), cls(class),
			A("data-variant", orDefault(string(b.Variant), string(VariantPrimary))),
			A("data-size", orDefault(string(b.Size), string(SizeMD)))},
		attrIf("data-pz-dialog-open", b.OpensDialog),
		flagIf(b.ClosesDialog, "data-pz-dialog-close"),
		flagIf(b.Disabled, "disabled"),
		b.Attrs,
	), content)
}

// Badge is a short status label. Tone: neutral (default), primary, spark or danger.
type Badge struct {
	Label string
	Tone  Tone
}

func (b Badge) HTML() HTML {
	return El("span", []Attr{cls("pz-badge"), A("data-tone", orDefault(string(b.Tone), string(ToneNeutral)))}, Text(b.Label))
}

// Field is a labelled text input. ID must be unique on the page. Error, when set, replaces Hint
// and marks the input invalid. Type defaults to "text" (left off the markup).
type Field struct {
	ID          string
	Label       string
	Name        string
	Type        string
	Value       string
	Placeholder string
	Hint        string
	Error       string
	Required    bool
	Disabled    bool
	Attrs       []Attr
}

func (f Field) HTML() HTML {
	note := orDefault(f.Error, f.Hint)
	noteID := f.ID + "-note"
	input := El("input", attrs(
		[]Attr{A("id", f.ID), cls("pz-field__input")},
		attrIf("type", f.Type),
		attrIf("name", f.Name),
		attrIf("aria-invalid", map[bool]string{true: "true"}[f.Error != ""]),
		attrIf("aria-describedby", map[bool]string{true: noteID}[note != ""]),
		attrIf("placeholder", f.Placeholder),
		attrIf("value", f.Value),
		flagIf(f.Required, "required"),
		flagIf(f.Disabled, "disabled"),
		f.Attrs,
	))
	children := []HTML{El("label", []Attr{cls("pz-label"), A("for", f.ID)}, Text(f.Label)), input}
	if note != "" {
		children = append(children, El("p", attrs([]Attr{A("id", noteID), cls("pz-hint")}, flagIf(f.Error != "", "data-error")), Text(note)))
	}
	return El("div", []Attr{cls("pz-field")}, children...)
}

// Switch is an on/off setting that applies at once. Checkbox is the same for a form choice.
type Switch struct {
	Label    string
	Name     string
	Checked  bool
	Disabled bool
}

func (s Switch) HTML() HTML { return toggle("pz-switch", true, s.Label, s.Name, s.Checked, s.Disabled) }

// Checkbox is a choice submitted with a form.
type Checkbox struct {
	Label    string
	Name     string
	Value    string
	Checked  bool
	Disabled bool
}

func (c Checkbox) HTML() HTML {
	return toggle("pz-check", false, c.Label, c.Name, c.Checked, c.Disabled, attrIf("value", c.Value)...)
}

func toggle(class string, isSwitch bool, label, name string, checked, disabled bool, extra ...Attr) HTML {
	input := El("input", attrs(
		[]Attr{A("type", "checkbox")},
		map[bool][]Attr{true: {A("role", "switch")}}[isSwitch],
		attrIf("name", name), extra,
		flagIf(checked, "checked"), flagIf(disabled, "disabled"),
	))
	return El("label", []Attr{cls(class)}, input, Text(label))
}

// Option is one choice in a Segmented, Select or RadioCards.
type Option struct {
	Value    string
	Label    string
	Disabled bool
}

// Segmented picks one of a few options (a native radio group). Name must be unique on the page.
// Value is the checked option; the first is used when it matches none.
type Segmented struct {
	Label   string
	Name    string
	Value   string
	Options []Option
}

func (s Segmented) HTML() HTML {
	index := 0
	for i, o := range s.Options {
		if o.Value == s.Value {
			index = i
		}
	}
	parts := []HTML{El("span", []Attr{cls("pz-seg__thumb"), A("aria-hidden", "true")})}
	for i, o := range s.Options {
		parts = append(parts, El("label", []Attr{cls("pz-seg__option")},
			El("input", attrs([]Attr{A("type", "radio"), A("name", s.Name), A("value", o.Value)}, flagIf(i == index, "checked"), flagIf(o.Disabled, "disabled"))),
			Text(o.Label)))
	}
	return El("fieldset", []Attr{cls("pz-seg")},
		El("legend", []Attr{cls("pz-label")}, Text(s.Label)),
		El("div", []Attr{cls("pz-seg__track"), A("style", fmt.Sprintf("--pz-n: %d; --pz-i: %d", len(s.Options), index))}, parts...))
}

// Slider is a labelled range. Format is the reading's template with {value} for the number
// ("{value} LUFS"); empty shows the bare number. Track replaces the filled track with any CSS
// background.
type Slider struct {
	ID                    string
	Label                 string
	Name                  string
	Min, Max, Step, Value float64
	Format                string
	Track                 string
}

func (s Slider) HTML() HTML {
	step := s.Step
	if step == 0 {
		step = 1
	}
	reading := num(s.Value)
	if s.Format != "" {
		reading = strings.ReplaceAll(s.Format, "{value}", reading)
	}
	fill := 0.0
	if s.Max > s.Min {
		fill = (s.Value - s.Min) / (s.Max - s.Min) * 100
	}
	trackStyle := ""
	if s.Track != "" {
		trackStyle = "--pz-track: " + s.Track
	}
	return El("div", attrs([]Attr{cls("pz-slider")}, attrIf("data-pz-format", s.Format)),
		El("div", []Attr{cls("pz-slider__head")},
			El("label", []Attr{cls("pz-label"), A("for", s.ID)}, Text(s.Label)),
			El("output", []Attr{cls("pz-slider__value"), A("for", s.ID)}, Text(reading))),
		El("input", attrs([]Attr{A("id", s.ID), A("type", "range")}, attrIf("name", s.Name), []Attr{
			A("min", num(s.Min)), A("max", num(s.Max)), A("step", num(step)), A("value", num(s.Value)),
			A("aria-valuetext", reading), A("style", style("--pz-fill: "+num(fill)+"%", trackStyle)),
		})))
}

// Meter is a reading against a known limit. ValueText defaults to "N%" of Max. At 90% or more the
// meter turns to its "nearly full" state, said in words too.
type Meter struct {
	ID        string
	Label     string
	Value     float64
	Max       float64
	ValueText string
}

func (m Meter) HTML() HTML {
	max := m.Max
	if max <= 0 {
		max = 100
	}
	ratio := math.Min(math.Max(m.Value/max, 0), 1)
	text := orDefault(m.ValueText, strconv.Itoa(int(math.Round(ratio*100)))+"%")
	state, shown := "ok", text
	if ratio >= 0.9 {
		state, shown = "high", text+", nearly full"
	}
	labelID := m.ID + "-label"
	return El("div", []Attr{cls("pz-meter"), A("data-state", state)},
		El("div", []Attr{cls("pz-meter__head")},
			El("span", []Attr{cls("pz-label"), A("id", labelID)}, Text(m.Label)),
			El("span", []Attr{cls("pz-meter__value")}, Text(shown))),
		El("div", []Attr{cls("pz-meter__bar"), A("role", "meter"), A("aria-labelledby", labelID), A("aria-valuemin", "0"),
			A("aria-valuemax", num(max)), A("aria-valuenow", num(m.Value)), A("aria-valuetext", text)},
			El("div", []Attr{cls("pz-meter__fill"), A("style", "inline-size: "+num(ratio*100)+"%")})))
}

// Dialog is a modal on the native <dialog>. Open it with a Button whose OpensDialog is ID; buttons
// in Actions with ClosesDialog close it.
type Dialog struct {
	ID      string
	Title   string
	Body    HTML
	Actions []Button
}

func (d Dialog) HTML() HTML {
	titleID := d.ID + "-title"
	parts := []HTML{El("h2", []Attr{A("id", titleID), cls("pz-dialog__title")}, Text(d.Title))}
	if d.Body != "" {
		parts = append(parts, El("div", []Attr{cls("pz-dialog__body")}, d.Body))
	}
	if len(d.Actions) > 0 {
		var actions []HTML
		for _, a := range d.Actions {
			actions = append(actions, a.HTML())
		}
		parts = append(parts, El("div", []Attr{cls("pz-dialog__actions")}, actions...))
	}
	return El("dialog", []Attr{A("id", d.ID), cls("pz-dialog"), A("aria-labelledby", titleID)}, parts...)
}

// Spinner says work is in progress. HideLabel keeps the words for screen readers only.
type Spinner struct {
	Label     string
	HideLabel bool
}

func (s Spinner) HTML() HTML {
	label := El("span", nil, Text(s.Label))
	if s.HideLabel {
		label = El("span", []Attr{cls("pz-sr")}, Text(s.Label))
	}
	return El("span", []Attr{A("role", "status"), cls("pz-spinner")},
		El("span", []Attr{cls("pz-spinner__ring"), A("aria-hidden", "true")}), label)
}

// Person is one face in an AvatarStack.
type Person struct {
	Name  string
	Photo string // image URL; initials are shown without one
}

// AvatarStack shows overlapping faces. More counts people left out ("+2").
type AvatarStack struct {
	Label  string
	People []Person
	More   int
}

func (a AvatarStack) HTML() HTML {
	var items []HTML
	for i, p := range a.People {
		face := El("span", []Attr{A("aria-hidden", "true")}, Text(Initials(p.Name)))
		if p.Photo != "" {
			face = El("img", []Attr{A("src", p.Photo), A("alt", "")})
		}
		items = append(items, El("li", []Attr{A("title", p.Name), A("style", "--pz-turn: "+strconv.Itoa(i))},
			face, El("span", []Attr{cls("pz-sr")}, Text(p.Name))))
	}
	if a.More > 0 {
		n := strconv.Itoa(a.More)
		items = append(items, El("li", []Attr{flag("data-more")},
			El("span", []Attr{A("aria-hidden", "true")}, Text("+"+n)),
			El("span", []Attr{cls("pz-sr")}, Text("and "+n+" more"))))
	}
	return El("ul", []Attr{cls("pz-avatars"), A("aria-label", a.Label)}, items...)
}

// Initials returns the first letters of the first two words of a name.
func Initials(name string) string {
	var out []rune
	for _, word := range strings.Fields(name) {
		out = append(out, []rune(strings.ToUpper(word))[0])
		if len(out) == 2 {
			break
		}
	}
	return string(out)
}

// Sparkline is a small trend line with the latest reading called out. ID must be unique on the
// page (it names the fill gradient). Values are oldest first; Format turns a number into text
// (default: the bare number).
type Sparkline struct {
	ID     string
	Label  string
	Values []float64
	Format func(float64) string
}

const (
	sparkWidth   = 100.0
	sparkHeight  = 32.0
	sparkPadding = 3.0
)

func (s Sparkline) HTML() HTML {
	format := s.Format
	if format == nil {
		format = num
	}
	gradientID := s.ID + "-gradient"
	trace := scaleTrace(s.Values, sparkWidth, sparkHeight, sparkPadding)
	line := linePath(trace.points)
	area, ariaLabel, latest, dot := "", s.Label, "", HTML("")
	if len(trace.points) > 0 {
		last := trace.points[len(trace.points)-1]
		area = line + " L100 32 L0 32 Z"
		latest = format(s.Values[len(s.Values)-1])
		ariaLabel = fmt.Sprintf("%s: latest %s, low %s, high %s", s.Label, latest, format(trace.low), format(trace.high))
		dot = El("span", []Attr{cls("pz-spark-chart__dot"), A("style", "inset-inline-start: "+num(last.x)+"%; inset-block-start: "+num(last.y/sparkHeight*100)+"%")})
	} else {
		dot = El("span", []Attr{cls("pz-spark-chart__dot")})
	}
	return El("figure", []Attr{cls("pz-spark-chart"), A("style", "margin: 0")},
		El("figcaption", []Attr{cls("pz-spark-chart__head")},
			El("span", []Attr{cls("pz-label")}, Text(s.Label)),
			El("span", []Attr{cls("pz-spark-chart__latest")}, Text(latest))),
		El("div", []Attr{cls("pz-spark-chart__plot"), A("role", "img"), A("aria-label", ariaLabel)},
			El("svg", []Attr{A("viewBox", "0 0 100 32"), A("preserveAspectRatio", "none"), A("aria-hidden", "true")},
				El("defs", nil, El("linearGradient", []Attr{A("id", gradientID), A("x1", "0"), A("y1", "0"), A("x2", "0"), A("y2", "1")},
					El("stop", []Attr{A("offset", "0"), A("style", "stop-color: var(--pz-primary); stop-opacity: 0.35")}),
					El("stop", []Attr{A("offset", "1"), A("style", "stop-color: var(--pz-primary); stop-opacity: 0")}))),
				El("path", []Attr{A("d", area), A("fill", "url(#"+gradientID+")")}),
				El("path", []Attr{A("d", line), cls("pz-spark-chart__line")})),
			dot))
}

type point struct{ x, y float64 }

type trace struct {
	points    []point
	low, high float64
}

// scaleTrace places readings in a box: x evenly spread, y between low and high inside the padding.
// Non-finite readings are dropped, as the JS behaviours do.
func scaleTrace(values []float64, width, height, padding float64) trace {
	var clean []float64
	for _, v := range values {
		if !math.IsNaN(v) && !math.IsInf(v, 0) {
			clean = append(clean, v)
		}
	}
	if len(clean) == 0 {
		return trace{}
	}
	low, high := clean[0], clean[0]
	for _, v := range clean {
		low, high = math.Min(low, v), math.Max(high, v)
	}
	span := high - low
	if span == 0 {
		span = 1
	}
	step := 0.0
	if len(clean) > 1 {
		step = width / float64(len(clean)-1)
	}
	t := trace{low: low, high: high}
	for i, v := range clean {
		t.points = append(t.points, point{x: float64(i) * step, y: height - padding - (v-low)/span*(height-padding*2)})
	}
	return t
}

func linePath(points []point) string {
	parts := make([]string, len(points))
	for i, p := range points {
		cmd := "L"
		if i == 0 {
			cmd = "M"
		}
		parts[i] = cmd + fixed(p.x, 2) + " " + fixed(p.y, 2)
	}
	return strings.Join(parts, " ")
}
