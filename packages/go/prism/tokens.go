package prism

import "strconv"

// Token names the CSS custom properties Prism's styles read. They are set on every .pz element
// by the stylesheet; override any of them in a Scope's Style or your own CSS.
type Token string

// The design tokens, as in packages/tokens/tokens.css.
const (
	TokenHue          Token = "--pz-hue"
	TokenSparkHue     Token = "--pz-spark-hue"
	TokenGround       Token = "--pz-ground"
	TokenSurface      Token = "--pz-surface"
	TokenSunken       Token = "--pz-sunken"
	TokenLine         Token = "--pz-line"
	TokenInk          Token = "--pz-ink"
	TokenInkSoft      Token = "--pz-ink-soft"
	TokenPrimary      Token = "--pz-primary"
	TokenOnPrimary    Token = "--pz-on-primary"
	TokenSpark        Token = "--pz-spark"
	TokenOnSpark      Token = "--pz-on-spark"
	TokenDanger       Token = "--pz-danger"
	TokenOnDanger     Token = "--pz-on-danger"
	TokenOK           Token = "--pz-ok"
	TokenWarn         Token = "--pz-warn"
	TokenRadiusBox    Token = "--pz-radius-container"
	TokenRadiusCtl    Token = "--pz-radius-control"
	TokenRadiusPill   Token = "--pz-radius-pill"
	TokenHighlight    Token = "--pz-highlight"
	TokenShadowSm     Token = "--pz-shadow-sm"
	TokenShadow       Token = "--pz-shadow"
	TokenFontDisplay  Token = "--pz-font-display"
	TokenFontBody     Token = "--pz-font-body"
	TokenFontMono     Token = "--pz-font-mono"
	TokenSpring       Token = "--pz-spring"
	TokenEaseOut      Token = "--pz-ease-out"
	TokenDurationFast Token = "--pz-duration-fast"
	TokenDuration     Token = "--pz-duration"
	TokenDurationSlow Token = "--pz-duration-slow"
	TokenStagger      Token = "--pz-stagger"
)

// Var returns var(--pz-...) for use in inline styles.
func (t Token) Var() string { return "var(" + string(t) + ")" }

// DefaultHue is the hue Prism ships with.
const DefaultHue = 265

// Scheme forces light or dark. The zero value follows the page's color-scheme.
type Scheme string

const (
	SchemeAuto  Scheme = ""
	SchemeLight Scheme = "light"
	SchemeDark  Scheme = "dark"
)

// Scope gives everything inside it Prism's tokens (class "pz"). Hue (0-360) recolours the whole
// subtree; nil keeps the default. Tag defaults to "div"; use "body" to scope a whole page.
type Scope struct {
	Hue      *int
	Scheme   Scheme
	Tag      string
	ID       string
	Class    string
	Style    string
	Children HTML
}

// Hue is a helper for Scope.Hue: prism.Scope{Hue: prism.Hue(150)}.
func Hue(h int) *int { return &h }

func (s Scope) HTML() HTML {
	class := "pz"
	if s.Class != "" {
		class += " " + s.Class
	}
	hue := ""
	if s.Hue != nil {
		hue = string(TokenHue) + ": " + strconv.Itoa(*s.Hue)
	}
	return El(orDefault(s.Tag, "div"), attrs(
		attrIf("id", s.ID),
		[]Attr{cls(class)},
		attrIf("data-scheme", string(s.Scheme)),
		attrIf("style", style(hue, s.Style)),
	), s.Children)
}
