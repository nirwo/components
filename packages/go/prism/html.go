package prism

import (
	"html/template"
	"strconv"
	"strings"
)

// HTML is markup that is already safe to put on a page. It is html/template's type, so a
// component's output drops into any template as {{ .Something }} without being escaped again.
type HTML = template.HTML

// Component is anything that renders to Prism markup. Every component in this package is one.
type Component interface {
	HTML() HTML
}

// Text escapes s for use as element content.
func Text(s string) HTML { return HTML(template.HTMLEscapeString(s)) }

// Raw marks s as trusted markup. Only use it for markup you wrote yourself.
func Raw(s string) HTML { return HTML(s) }

// Join renders the parts one after another.
func Join(parts ...HTML) HTML {
	var b strings.Builder
	for _, part := range parts {
		b.WriteString(string(part))
	}
	return HTML(b.String())
}

// Render renders each component and joins the results.
func Render(components ...Component) HTML {
	var b strings.Builder
	for _, c := range components {
		if c != nil {
			b.WriteString(string(c.HTML()))
		}
	}
	return HTML(b.String())
}

// Attr is one HTML attribute. A boolean attribute (disabled, hidden, data-current) has IsFlag set
// and no value.
type Attr struct {
	Name   string
	Value  string
	IsFlag bool
}

// A returns a name="value" attribute.
func A(name, value string) Attr { return Attr{Name: name, Value: value} }

func flag(name string) Attr { return Attr{Name: name, IsFlag: true} }

// flagIf adds a boolean attribute only when on is true.
func flagIf(on bool, name string) []Attr {
	if on {
		return []Attr{flag(name)}
	}
	return nil
}

// attrIf adds name="value" only when value is not empty.
func attrIf(name, value string) []Attr {
	if value == "" {
		return nil
	}
	return []Attr{A(name, value)}
}

func attrs(groups ...[]Attr) []Attr {
	var out []Attr
	for _, g := range groups {
		out = append(out, g...)
	}
	return out
}

var voidElements = map[string]bool{"input": true, "img": true, "br": true, "hr": true, "meta": true, "link": true, "stop": true}

func writeOpen(b *strings.Builder, name string, list []Attr) {
	b.WriteByte('<')
	b.WriteString(name)
	for _, a := range list {
		if a.Name == "" {
			continue
		}
		b.WriteByte(' ')
		b.WriteString(a.Name)
		if a.IsFlag {
			// Native boolean attributes stay bare (<button disabled>); data flags get ="" as in the recipes.
			if strings.HasPrefix(a.Name, "data-") {
				b.WriteString(`=""`)
			}
			continue
		}
		b.WriteString(`="`)
		b.WriteString(template.HTMLEscapeString(a.Value))
		b.WriteByte('"')
	}
	b.WriteByte('>')
}

// El renders <name attrs...>children</name>. Children are trusted HTML; wrap plain strings in Text.
func El(name string, list []Attr, children ...HTML) HTML {
	var b strings.Builder
	writeOpen(&b, name, list)
	if voidElements[name] {
		return HTML(b.String())
	}
	for _, c := range children {
		b.WriteString(string(c))
	}
	b.WriteString("</")
	b.WriteString(name)
	b.WriteByte('>')
	return HTML(b.String())
}

// cls is shorthand for a class attribute.
func cls(value string) Attr { return A("class", value) }

// num formats a float the way JavaScript's String(number) does for ordinary values.
func num(v float64) string { return strconv.FormatFloat(v, 'f', -1, 64) }

// fixed formats a float like JavaScript's toFixed(digits).
func fixed(v float64, digits int) string { return strconv.FormatFloat(v, 'f', digits, 64) }

// orDefault returns value, or fallback when value is empty.
func orDefault(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}

// style joins CSS declarations into one style attribute value.
func style(decls ...string) string {
	var kept []string
	for _, d := range decls {
		if d != "" {
			kept = append(kept, d)
		}
	}
	return strings.Join(kept, "; ")
}
