package prism

import (
	"sort"
	"strconv"
)

// Tab is one tab and its panel.
type Tab struct {
	Value    string
	Label    string
	Panel    HTML
	Disabled bool
}

// Tabs switches between panels (switching needs the script; the selected panel shows without it).
// ID prefixes the tab and panel ids; Value is the selected tab (the first when it matches none).
type Tabs struct {
	ID    string
	Label string
	Value string
	Tabs  []Tab
}

func (t Tabs) HTML() HTML {
	selected := 0
	for i, tab := range t.Tabs {
		if tab.Value == t.Value {
			selected = i
		}
	}
	var tabs, panels []HTML
	for i, tab := range t.Tabs {
		tabID, panelID := t.ID+"-tab-"+tab.Value, t.ID+"-panel-"+tab.Value
		on := i == selected
		tabindex := "-1"
		if on {
			tabindex = "0"
		}
		tabs = append(tabs, El("button", attrs([]Attr{A("type", "button"), A("role", "tab"), A("id", tabID), cls("pz-tabs__tab"),
			A("aria-selected", strconv.FormatBool(on)), A("aria-controls", panelID), A("tabindex", tabindex), A("data-pz-value", tab.Value)},
			flagIf(tab.Disabled, "disabled")), Text(tab.Label)))
		panels = append(panels, El("div", attrs([]Attr{A("role", "tabpanel"), A("id", panelID), cls("pz-tabs__panel"), A("aria-labelledby", tabID), A("tabindex", "0")},
			flagIf(!on, "hidden")), tab.Panel))
	}
	return El("div", []Attr{cls("pz-tabs")}, append([]HTML{El("div", []Attr{A("role", "tablist"), A("aria-label", t.Label), cls("pz-tabs__list")}, tabs...)}, panels...)...)
}

// Section is one Accordion item.
type Section struct {
	Title string
	Body  HTML
	Open  bool
}

// Accordion is native details/summary. A Name makes opening one section close the others.
type Accordion struct {
	Name     string
	Sections []Section
}

func (a Accordion) HTML() HTML {
	var items []HTML
	for _, s := range a.Sections {
		items = append(items, El("details", attrs([]Attr{cls("pz-accordion__item")}, attrIf("name", a.Name), flagIf(s.Open, "open")),
			El("summary", []Attr{cls("pz-accordion__summary")}, El("span", []Attr{A("dir", "auto")}, Text(s.Title)), El("span", []Attr{cls("pz-accordion__chevron"), A("aria-hidden", "true")})),
			El("div", []Attr{cls("pz-accordion__body")}, s.Body)))
	}
	return El("div", []Attr{cls("pz-accordion")}, items...)
}

// Crumb is one Breadcrumbs step. The last crumb is the current page; a crumb without Href is text.
type Crumb struct {
	Label string
	Href  string
}

// Breadcrumbs shows the trail from the top level down.
type Breadcrumbs struct {
	Label  string
	Crumbs []Crumb
}

func (b Breadcrumbs) HTML() HTML {
	var items []HTML
	for i, c := range b.Crumbs {
		var inner HTML
		switch {
		case i == len(b.Crumbs)-1:
			inner = El("span", []Attr{cls("pz-crumbs__text"), A("aria-current", "page"), A("dir", "auto")}, Text(c.Label))
		case c.Href != "":
			inner = El("a", []Attr{cls("pz-crumbs__link"), A("href", c.Href), A("dir", "auto")}, Text(c.Label))
		default:
			inner = El("span", []Attr{cls("pz-crumbs__text"), A("dir", "auto")}, Text(c.Label))
		}
		items = append(items, El("li", []Attr{cls("pz-crumbs__item")}, inner))
	}
	return El("nav", []Attr{A("aria-label", orDefault(b.Label, "Breadcrumb")), cls("pz-crumbs")}, El("ol", []Attr{cls("pz-crumbs__list")}, items...))
}

// Pagination moves between pages. Page is the current page (from 1), Count the number of pages,
// Siblings how many pages show on each side of the current one (default 1).
type Pagination struct {
	Label    string
	Page     int
	Count    int
	Siblings int
}

// PageEntries returns first, last and the pages around current, with 0 where pages are left out.
// It matches the script, so the server and the browser draw the same list.
func PageEntries(count, current, siblings int) []int {
	shown := map[int]bool{1: true, count: true}
	for p := current - siblings; p <= current+siblings; p++ {
		if p >= 1 && p <= count {
			shown[p] = true
		}
	}
	pages := make([]int, 0, len(shown))
	for p := range shown {
		pages = append(pages, p)
	}
	sort.Ints(pages)
	var entries []int
	previous := 0
	for _, p := range pages {
		switch hole := p - previous; {
		case hole == 2:
			entries = append(entries, previous+1)
		case hole > 2:
			entries = append(entries, 0)
		}
		entries = append(entries, p)
		previous = p
	}
	return entries
}

func (p Pagination) HTML() HTML {
	count := max(p.Count, 1)
	current := min(max(p.Page, 1), count)
	siblings := p.Siblings
	if siblings == 0 {
		siblings = 1
	}
	var items []HTML
	for _, page := range PageEntries(count, current, siblings) {
		if page == 0 {
			items = append(items, El("li", nil, El("span", []Attr{cls("pz-pagination__gap")}, El("span", []Attr{A("aria-hidden", "true")}, Text("…")), El("span", []Attr{cls("pz-sr")}, Text("More pages")))))
			continue
		}
		n := strconv.Itoa(page)
		items = append(items, El("li", nil, El("button", attrs([]Attr{A("type", "button"), cls("pz-pagination__page"), A("aria-label", "Page "+n)},
			map[bool][]Attr{true: {A("aria-current", "page")}}[page == current]), Text(n))))
	}
	step := func(label string, disabled bool) HTML {
		return Button{Label: label, Variant: VariantQuiet, Size: SizeSM, Attrs: []Attr{A("aria-disabled", strconv.FormatBool(disabled))}}.HTML()
	}
	return El("nav", attrs([]Attr{A("aria-label", orDefault(p.Label, "Pages")), cls("pz-pagination")},
		map[bool][]Attr{true: {A("data-pz-siblings", strconv.Itoa(siblings))}}[p.Siblings != 0]),
		step("Previous", current == 1), El("ol", []Attr{cls("pz-pagination__list")}, items...), step("Next", current == count))
}
