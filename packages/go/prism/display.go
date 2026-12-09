package prism

import (
	"math"
	"strconv"
)

// SortDirection is a DataTable column's sort state.
type SortDirection string

const (
	SortNone       SortDirection = "none"
	SortAscending  SortDirection = "ascending"
	SortDescending SortDirection = "descending"
)

// Column is one DataTable column. A Sortable column gets a sort button; Sort is its starting
// state (write the rows already in that order). Numeric right-aligns the column.
type Column struct {
	ID       string
	Label    string
	Numeric  bool
	Sortable bool
	Sort     SortDirection
}

// Cell is one DataTable cell. SortValue is what the script sorts by when Text is formatted
// ("9,340" sorts by "9340"). Content, when set, replaces Text as markup.
type Cell struct {
	Text      string
	Content   HTML
	SortValue string
}

// C is shorthand for a plain text cell.
func C(text string) Cell { return Cell{Text: text} }

// DataTable is a table with optional sortable columns (sorting needs the script). The first
// column is the row header when RowHeader is its index + 1 (so 0 means none). HideCaption keeps
// the caption for screen readers only. Empty is shown when there are no rows.
type DataTable struct {
	ID          string
	Caption     string
	HideCaption bool
	Columns     []Column
	Rows        [][]Cell
	RowHeader   int
	Empty       string
}

var sortArrows = [2]string{"M5 1 9 6H1Z", "M5 15 1 10h8Z"}

func (t DataTable) HTML() HTML {
	captionID := t.ID + "-caption"
	captionClass := "pz-table__caption"
	if t.HideCaption {
		captionClass = "pz-sr"
	}
	var heads []HTML
	for i, c := range t.Columns {
		a := attrs([]Attr{A("scope", "col"), cls("pz-table__head")}, flagIf(c.Numeric, "data-numeric"))
		content := Text(c.Label)
		if c.Sortable {
			dir := c.Sort
			if dir == "" {
				dir = SortNone
			}
			a = append(a, A("aria-sort", string(dir)), A("data-pz-column", orDefault(c.ID, strconv.Itoa(i))))
			arrows := []HTML{
				El("path", attrs([]Attr{cls("pz-table__arrow")}, flagIf(dir == SortAscending, "data-active"), []Attr{A("d", sortArrows[0])})),
				El("path", attrs([]Attr{cls("pz-table__arrow")}, flagIf(dir == SortDescending, "data-active"), []Attr{A("d", sortArrows[1])})),
			}
			content = El("button", []Attr{A("type", "button"), cls("pz-table__sort")}, content,
				El("svg", []Attr{cls("pz-table__arrows"), A("viewBox", "0 0 10 16"), A("aria-hidden", "true")}, arrows...))
		}
		heads = append(heads, El("th", a, content))
	}
	var rows []HTML
	for _, row := range t.Rows {
		var cells []HTML
		for i, cell := range row {
			numeric := i < len(t.Columns) && t.Columns[i].Numeric
			content := cell.Content
			if content == "" {
				content = Text(cell.Text)
			}
			if i+1 == t.RowHeader {
				cells = append(cells, El("th", attrs([]Attr{A("scope", "row"), cls("pz-table__cell"), flag("data-row-header")}, attrIf("data-pz-sort-value", cell.SortValue)), content))
				continue
			}
			cells = append(cells, El("td", attrs([]Attr{cls("pz-table__cell")}, flagIf(numeric, "data-numeric"), attrIf("data-pz-sort-value", cell.SortValue)), content))
		}
		rows = append(rows, El("tr", []Attr{cls("pz-table__row")}, cells...))
	}
	if len(rows) == 0 {
		rows = append(rows, El("tr", nil, El("td", []Attr{cls("pz-table__empty"), A("colspan", strconv.Itoa(len(t.Columns)))}, Text(orDefault(t.Empty, "Nothing to show yet.")))))
	}
	return El("div", []Attr{cls("pz-table"), A("role", "region"), A("aria-labelledby", captionID), A("tabindex", "0")},
		El("table", []Attr{cls("pz-table__grid")},
			El("caption", []Attr{A("id", captionID), cls(captionClass)}, Text(t.Caption)),
			El("thead", nil, El("tr", nil, heads...)),
			El("tbody", nil, rows...)))
}

// Datum is one labelled number in a chart.
type Datum struct {
	Label string
	Value float64
}

// BarChart draws one bar per datum, with a screen reader table. Current is the index of the period
// in progress (-1 or omitted with HasCurrent false for none), and CurrentNote says what that means.
type BarChart struct {
	Label          string
	Data           []Datum
	Format         func(float64) string
	CategoryHeader string
	ValueHeader    string
	HasCurrent     bool
	Current        int
	CurrentNote    string
	Empty          string
}

func (c BarChart) HTML() HTML {
	format := c.Format
	if format == nil {
		format = Thousands
	}
	if len(c.Data) == 0 {
		return El("figure", []Attr{cls("pz-bars")}, El("figcaption", []Attr{cls("pz-label")}, Text(c.Label)),
			El("p", []Attr{cls("pz-hint")}, Text(orDefault(c.Empty, "No data yet."))))
	}
	largest := 0.0
	for _, d := range c.Data {
		largest = math.Max(largest, d.Value)
	}
	n := "--pz-n:" + strconv.Itoa(len(c.Data))
	var cols, ticks, rows []HTML
	for i, d := range c.Data {
		v := 0.0
		if largest > 0 {
			v = math.Round(math.Max(0, d.Value)/largest*1000) / 1000
		}
		isCurrent := c.HasCurrent && i == c.Current
		cols = append(cols, El("div", []Attr{cls("pz-bars__col")},
			El("span", []Attr{cls("pz-bars__value")}, Text(format(d.Value))),
			El("span", attrs([]Attr{cls("pz-bars__bar")}, flagIf(isCurrent, "data-current"), []Attr{A("style", "--pz-v:"+num(v))}))))
		ticks = append(ticks, El("span", attrs([]Attr{cls("pz-bars__tick")}, flagIf(isCurrent, "data-current")), Text(d.Label)))
		name := d.Label
		if isCurrent && c.CurrentNote != "" {
			name += " (" + c.CurrentNote + ")"
		}
		rows = append(rows, El("tr", nil, El("th", []Attr{A("scope", "row")}, Text(name)), El("td", nil, Text(format(d.Value)))))
	}
	return El("figure", []Attr{cls("pz-bars")},
		El("figcaption", []Attr{cls("pz-label")}, Text(c.Label)),
		El("div", []Attr{cls("pz-bars__plot"), A("style", n), A("aria-hidden", "true")}, cols...),
		El("div", []Attr{cls("pz-bars__axis"), A("style", n), A("aria-hidden", "true")}, ticks...),
		El("div", []Attr{cls("pz-sr")}, El("table", nil,
			El("caption", nil, Text(c.Label)),
			El("thead", nil, El("tr", nil, El("th", []Attr{A("scope", "col")}, Text(orDefault(c.CategoryHeader, "Category"))), El("th", []Attr{A("scope", "col")}, Text(orDefault(c.ValueHeader, "Value"))))),
			El("tbody", nil, rows...))))
}

// DonutChart shows shares of a whole: two to five segments; more are folded into "Other".
type DonutChart struct {
	Label      string
	Segments   []Datum
	TotalLabel string
	Format     func(float64) string
	OtherLabel string
	Empty      string
}

const donutGap = 1.5

func (c DonutChart) HTML() HTML {
	format := c.Format
	if format == nil {
		format = Thousands
	}
	var segs []Datum
	for _, s := range c.Segments {
		if s.Value > 0 {
			segs = append(segs, s)
		}
	}
	if len(segs) > 5 {
		other := Datum{Label: orDefault(c.OtherLabel, "Other")}
		for _, s := range segs[4:] {
			other.Value += s.Value
		}
		segs = append(segs[:4:4], other)
	}
	caption := El("figcaption", []Attr{cls("pz-label")}, Text(c.Label))
	if len(segs) == 0 {
		return El("figure", []Attr{cls("pz-donut")}, caption, El("p", []Attr{cls("pz-hint")}, Text(orDefault(c.Empty, "No data yet."))))
	}
	total := 0.0
	for _, s := range segs {
		total += s.Value
	}
	gap := donutGap
	if len(segs) == 1 {
		gap = 0
	}
	var arcs, legend []HTML
	start := 0.0
	for i, s := range segs {
		share := s.Value / total * 100
		length := math.Max(0.5, share-gap)
		turn := "--pz-i:" + strconv.Itoa(i)
		arcs = append(arcs, El("circle", []Attr{cls("pz-donut__arc"), A("cx", "50"), A("cy", "50"), A("r", "40"), A("pathLength", "100"),
			A("stroke-dasharray", fixed(length, 3)+" "+fixed(100-length, 3)), A("stroke-dashoffset", fixed(-(start+gap/2), 3)), A("style", turn)}))
		legend = append(legend, El("li", []Attr{cls("pz-donut__item")},
			El("span", []Attr{cls("pz-donut__swatch"), A("style", turn), A("aria-hidden", "true")}),
			El("span", []Attr{cls("pz-donut__name")}, Text(s.Label)),
			El("span", []Attr{cls("pz-donut__value")}, Text(format(s.Value))),
			El("span", []Attr{cls("pz-donut__share")}, Text(strconv.Itoa(int(math.Round(share)))+"%"))))
		start += share
	}
	return El("figure", []Attr{cls("pz-donut")}, caption,
		El("div", []Attr{cls("pz-donut__body")},
			El("div", []Attr{cls("pz-donut__ring")},
				El("svg", []Attr{cls("pz-donut__svg"), A("viewBox", "0 0 100 100"), A("aria-hidden", "true")}, arcs...),
				El("p", []Attr{cls("pz-donut__centre")},
					El("span", []Attr{cls("pz-donut__total")}, Text(format(total))),
					El("span", []Attr{cls("pz-donut__total-label")}, Text(orDefault(c.TotalLabel, "total"))))),
			El("ul", []Attr{cls("pz-donut__legend")}, legend...)))
}

// Direction is which way a StatCard's change went. It is always said in words.
type Direction string

const (
	DirectionUp   Direction = "up"
	DirectionDown Direction = "down"
	DirectionFlat Direction = "flat"
)

var directionArrow = map[Direction]string{DirectionUp: "M8 2.5 14 11H2Z", DirectionDown: "M8 13.5 2 5h12Z", DirectionFlat: "M2 6.5h12v3H2Z"}
var directionWord = map[Direction]string{DirectionUp: "Up", DirectionDown: "Down", DirectionFlat: "No change"}

// StatCard is one headline number with how it changed. Change is the amount ("12%"), Comparison
// what it is compared with ("on last week"). Chart is an optional small chart, such as a Sparkline.
type StatCard struct {
	Label      string
	Value      string
	Direction  Direction
	Change     string
	Comparison string
	Chart      Component
}

func (s StatCard) HTML() HTML {
	parts := []HTML{
		El("p", []Attr{cls("pz-stat__label")}, Text(s.Label)),
		El("p", []Attr{cls("pz-stat__value")}, Text(s.Value)),
	}
	if s.Direction != "" {
		words := directionWord[s.Direction]
		if s.Direction != DirectionFlat && s.Change != "" {
			words += " " + s.Change
		}
		change := []HTML{El("span", []Attr{cls("pz-stat__direction")},
			El("svg", []Attr{cls("pz-stat__arrow"), A("viewBox", "0 0 16 16"), A("aria-hidden", "true")}, El("path", []Attr{A("d", directionArrow[s.Direction])})),
			Text(words))}
		if s.Comparison != "" {
			change = append(change, El("span", nil, Text(s.Comparison)))
		}
		parts = append(parts, El("p", []Attr{cls("pz-stat__change")}, change...))
	}
	if s.Chart != nil {
		parts = append(parts, El("div", []Attr{cls("pz-stat__chart")}, s.Chart.HTML()))
	}
	return El("div", []Attr{cls("pz-surface pz-stat"), A("data-tone", "raised")}, parts...)
}

// Event is one Timeline entry. When is the visible time, DateTime its machine-readable form.
type Event struct {
	When        string
	DateTime    string
	Title       string
	Description string
	IsCurrent   bool
}

// Timeline lists events in reading order. One event may be IsCurrent (shown with a "Now" badge).
type Timeline struct {
	Label  string
	Events []Event
	Empty  string
	Now    string
}

func (t Timeline) HTML() HTML {
	if len(t.Events) == 0 {
		return El("p", []Attr{cls("pz-hint")}, Text(orDefault(t.Empty, "Nothing has happened yet.")))
	}
	var items []HTML
	for _, e := range t.Events {
		when := []HTML{El("time", attrIf("datetime", e.DateTime), Text(e.When))}
		if e.IsCurrent {
			when = append(when, Badge{Label: orDefault(t.Now, "Now"), Tone: ToneSpark}.HTML())
		}
		parts := []HTML{
			El("span", attrs([]Attr{cls("pz-timeline__dot")}, flagIf(e.IsCurrent, "data-current"), []Attr{A("aria-hidden", "true")})),
			El("p", []Attr{cls("pz-timeline__when")}, when...),
			El("p", []Attr{cls("pz-timeline__title"), A("dir", "auto")}, Text(e.Title)),
		}
		if e.Description != "" {
			parts = append(parts, El("div", []Attr{cls("pz-timeline__description")}, Text(e.Description)))
		}
		items = append(items, El("li", attrs([]Attr{cls("pz-timeline__item")}, map[bool][]Attr{true: {A("aria-current", "true")}}[e.IsCurrent]), parts...))
	}
	return El("ol", []Attr{cls("pz-timeline"), A("aria-label", t.Label)}, items...)
}

// Tag is a label chip. Removable adds a remove button (it needs the script to remove the tag).
type Tag struct {
	Label     string
	Dot       bool
	Removable bool
}

func (t Tag) HTML() HTML {
	var parts []HTML
	if t.Dot {
		parts = append(parts, El("span", []Attr{cls("pz-tag__dot"), A("aria-hidden", "true")}))
	}
	parts = append(parts, El("span", []Attr{cls("pz-tag__label"), A("dir", "auto")}, Text(t.Label)))
	if t.Removable {
		parts = append(parts, El("button", []Attr{A("type", "button"), cls("pz-tag__remove"), A("aria-label", "Remove "+t.Label)},
			El("svg", []Attr{cls("pz-tag__cross"), A("viewBox", "0 0 12 12"), A("aria-hidden", "true")}, El("path", []Attr{A("d", "M2.5 2.5l7 7M9.5 2.5l-7 7")}))))
	}
	return El("span", attrs([]Attr{cls("pz-tag")}, flagIf(t.Removable, "data-removable")), parts...)
}

// Pair is one KeyValueList row. Missing marks a value that is not set; Value then says what to show.
type Pair struct {
	Key     string
	Value   string
	Missing bool
}

// KeyValueList is a list of details.
type KeyValueList struct {
	Label string
	Pairs []Pair
}

func (k KeyValueList) HTML() HTML {
	var rows []HTML
	for _, p := range k.Pairs {
		rows = append(rows, El("div", []Attr{cls("pz-kv__row")},
			El("dt", []Attr{cls("pz-kv__label")}, Text(p.Key)),
			El("dd", attrs([]Attr{cls("pz-kv__value")}, flagIf(p.Missing, "data-missing")), Text(p.Value))))
	}
	return El("div", []Attr{cls("pz-kv")}, El("dl", attrs([]Attr{cls("pz-kv__list")}, attrIf("aria-label", k.Label)), rows...))
}

// CodeBlock shows a snippet with a copy button (copying needs the script). Code is plain text.
type CodeBlock struct {
	Filename  string
	Code      string
	CopyLabel string
}

func (c CodeBlock) HTML() HTML {
	head := []HTML{}
	if c.Filename != "" {
		head = append(head, El("span", []Attr{cls("pz-code__name"), A("dir", "ltr")}, Text(c.Filename)))
	}
	head = append(head,
		El("span", []Attr{cls("pz-code__status"), A("role", "status"), A("data-status", "idle")}),
		Button{Label: orDefault(c.CopyLabel, "Copy code"), Variant: VariantQuiet, Size: SizeSM, Class: "pz-code__copy"}.HTML())
	return El("div", []Attr{cls("pz-code")},
		El("div", []Attr{cls("pz-code__head")}, head...),
		El("pre", []Attr{cls("pz-code__pre"), A("role", "region"), A("aria-label", orDefault(c.Filename, "Code")), A("tabindex", "0"), A("dir", "ltr")},
			El("code", []Attr{cls("pz-code__code")}, Text(c.Code))))
}

// Thousands formats a number with comma thousands separators and no more than two decimals:
// 14720 -> "14,720". It is the default format of the charts.
func Thousands(v float64) string {
	s := strconv.FormatFloat(math.Abs(math.Round(v*100)/100), 'f', -1, 64)
	whole, frac := s, ""
	for i := range s {
		if s[i] == '.' {
			whole, frac = s[:i], s[i:]
			break
		}
	}
	var out []byte
	if v < 0 && s != "0" {
		out = append(out, '-')
	}
	for i := range whole {
		if i > 0 && (len(whole)-i)%3 == 0 {
			out = append(out, ',')
		}
		out = append(out, whole[i])
	}
	return string(out) + frac
}
