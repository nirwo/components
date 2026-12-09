package prism

import "strconv"

// Select is a labelled native select. Placeholder adds a disabled first option that is selected
// while Value is empty. Error, when set, replaces Hint and marks the select invalid.
type Select struct {
	ID          string
	Label       string
	Name        string
	Value       string
	Options     []Option
	Placeholder string
	Hint        string
	Error       string
	Disabled    bool
}

func (s Select) HTML() HTML {
	note := orDefault(s.Error, s.Hint)
	noteID := s.ID + "-note"
	var options []HTML
	if s.Placeholder != "" {
		options = append(options, El("option", attrs([]Attr{A("value", "")}, []Attr{flag("disabled")}, flagIf(s.Value == "", "selected")), Text(s.Placeholder)))
	}
	for _, o := range s.Options {
		options = append(options, El("option", attrs([]Attr{A("value", o.Value)}, flagIf(o.Value == s.Value, "selected"), flagIf(o.Disabled, "disabled")), Text(o.Label)))
	}
	parts := []HTML{
		El("label", []Attr{cls("pz-label"), A("for", s.ID)}, Text(s.Label)),
		El("div", []Attr{cls("pz-select__wrap")}, El("select", attrs(
			[]Attr{A("id", s.ID), cls("pz-select__input")},
			attrIf("name", s.Name),
			attrIf("aria-invalid", map[bool]string{true: "true"}[s.Error != ""]),
			attrIf("aria-describedby", map[bool]string{true: noteID}[note != ""]),
			flagIf(s.Disabled, "disabled"),
		), options...)),
	}
	if note != "" {
		parts = append(parts, El("p", attrs([]Attr{A("id", noteID), cls("pz-hint")}, flagIf(s.Error != "", "data-error")), Text(note)))
	}
	return El("div", []Attr{cls("pz-select")}, parts...)
}

// Textarea is a labelled multi-line input. With MaxLength it shows a "typed / limit" count that the
// script keeps current.
type Textarea struct {
	ID        string
	Label     string
	Name      string
	Value     string
	Rows      int
	MaxLength int
	Hint      string
	Error     string
}

func (t Textarea) HTML() HTML {
	note := orDefault(t.Error, t.Hint)
	noteID := t.ID + "-note"
	rows := t.Rows
	if rows == 0 {
		rows = 4
	}
	input := El("textarea", attrs(
		[]Attr{A("id", t.ID), cls("pz-textarea__input"), A("dir", "auto"), A("rows", strconv.Itoa(rows))},
		attrIf("name", t.Name),
		map[bool][]Attr{true: {A("maxlength", strconv.Itoa(t.MaxLength))}}[t.MaxLength > 0],
		attrIf("aria-invalid", map[bool]string{true: "true"}[t.Error != ""]),
		attrIf("aria-describedby", map[bool]string{true: noteID}[note != ""]),
	), Text(t.Value))
	var foot []HTML
	if note != "" {
		foot = append(foot, El("p", attrs([]Attr{A("id", noteID), cls("pz-hint")}, flagIf(t.Error != "", "data-error")), Text(note)))
	}
	if t.MaxLength > 0 {
		typed := len([]rune(t.Value))
		foot = append(foot, El("p", attrs([]Attr{cls("pz-textarea__count")}, flagIf(typed >= t.MaxLength, "data-full")),
			El("span", []Attr{A("aria-hidden", "true")}, Text(strconv.Itoa(typed)+" / "+strconv.Itoa(t.MaxLength))),
			El("span", []Attr{cls("pz-sr"), A("aria-live", "polite")})))
	}
	parts := []HTML{El("label", []Attr{cls("pz-label"), A("for", t.ID)}, Text(t.Label)), input}
	if len(foot) > 0 {
		parts = append(parts, El("div", []Attr{cls("pz-textarea__foot")}, foot...))
	}
	return El("div", []Attr{cls("pz-textarea")}, parts...)
}

// SearchField is a search input with an icon. Shortcut shows a key hint while it is empty;
// HideLabel keeps the label for screen readers only.
type SearchField struct {
	ID          string
	Label       string
	Name        string
	Value       string
	Placeholder string
	Shortcut    string
	HideLabel   bool
}

func (s SearchField) HTML() HTML {
	labelClass := "pz-label"
	if s.HideLabel {
		labelClass = "pz-sr"
	}
	wrap := []HTML{
		El("svg", []Attr{cls("pz-search__icon"), A("viewBox", "0 0 24 24"), A("aria-hidden", "true")}, El("path", []Attr{A("d", "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zm4.7-1.8L20 20")})),
		El("input", attrs([]Attr{A("id", s.ID), cls("pz-search__input"), A("type", "search"), A("dir", "auto"), A("enterkeyhint", "search")},
			attrIf("name", s.Name), attrIf("placeholder", s.Placeholder), attrIf("value", s.Value))),
	}
	if s.Shortcut != "" {
		wrap = append(wrap, El("kbd", []Attr{cls("pz-search__shortcut")}, Text(s.Shortcut)))
	}
	return El("div", []Attr{cls("pz-search")},
		El("label", []Attr{cls(labelClass), A("for", s.ID)}, Text(s.Label)),
		El("div", attrs([]Attr{cls("pz-search__wrap")}, flagIf(s.HideLabel, "data-bare")), wrap...))
}
