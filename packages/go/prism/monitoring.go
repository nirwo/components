package prism

import (
	"fmt"
	"strconv"
	"strings"
)

// Status is a monitored thing's health.
type Status string

const (
	StatusOK       Status = "ok"
	StatusWarn     Status = "warn"
	StatusCritical Status = "critical"
	StatusUnknown  Status = "unknown"
)

// StatusLabel is the default word for each status.
var StatusLabel = map[Status]string{StatusOK: "Healthy", StatusWarn: "Degraded", StatusCritical: "Down", StatusUnknown: "No data"}

var statusRank = map[Status]int{StatusOK: 0, StatusUnknown: 1, StatusWarn: 2, StatusCritical: 3}

// WorstStatus returns the most severe status in the list (ok for none).
func WorstStatus(statuses ...Status) Status {
	worst := StatusOK
	for _, s := range statuses {
		if statusRank[s] > statusRank[worst] {
			worst = s
		}
	}
	return worst
}

// Thresholds turn a reading into a status. Below flips the comparison for readings where low is bad.
type Thresholds struct {
	Warn, Critical float64
	Below          bool
}

// StatusFor returns the status of a reading against its limits (ok without limits).
func StatusFor(value *float64, t *Thresholds) Status {
	if value == nil {
		return StatusUnknown
	}
	if t == nil {
		return StatusOK
	}
	breaches := func(limit float64) bool {
		if t.Below {
			return *value <= limit
		}
		return *value >= limit
	}
	switch {
	case breaches(t.Critical):
		return StatusCritical
	case breaches(t.Warn):
		return StatusWarn
	}
	return StatusOK
}

// StatusGlyph shows health as a shape and a colour, so it reads without colour too. The words are
// always in the markup; ShowLabel shows them beside the shape. NoPulse stops a critical glyph's ring.
type StatusGlyph struct {
	Status    Status
	Label     string
	ShowLabel bool
	NoPulse   bool
}

func (g StatusGlyph) HTML() HTML {
	status := Status(orDefault(string(g.Status), string(StatusUnknown)))
	labelClass := "pz-sr"
	if g.ShowLabel {
		labelClass = "pz-glyph__label"
	}
	return El("span", attrs([]Attr{cls("pz-glyph"), A("data-status", string(status))}, flagIf(!g.NoPulse, "data-pulse")),
		El("span", []Attr{cls("pz-glyph__mark"), A("aria-hidden", "true")}),
		El("span", []Attr{cls(labelClass)}, Text(orDefault(g.Label, StatusLabel[status]))))
}

// HealthTile is one service at a glance. Value nil shows "—". Status is derived from Value and
// Thresholds unless set. History draws a trace when it has two or more readings. ID must be unique.
type HealthTile struct {
	ID         string
	Name       string
	Value      *float64
	Unit       string
	Format     func(float64) string
	History    []float64
	Thresholds *Thresholds
	Status     Status
	Note       string
}

// Reading is a helper for HealthTile.Value: prism.Reading(21.4).
func Reading(v float64) *float64 { return &v }

func (h HealthTile) HTML() HTML {
	status := h.Status
	if status == "" {
		status = StatusFor(h.Value, h.Thresholds)
	}
	format := h.Format
	if format == nil {
		format = num
	}
	titleID := h.ID + "-title"
	figure := []HTML{Text("—")}
	if h.Value != nil {
		figure = []HTML{Text(format(*h.Value))}
		if h.Unit != "" {
			figure = append(figure, El("span", []Attr{cls("pz-tile__unit")}, Text(" "+h.Unit)))
		}
	}
	parts := []HTML{
		El("div", []Attr{cls("pz-tile__head")},
			El("h3", []Attr{A("id", titleID), cls("pz-widget__title")}, Text(h.Name)),
			StatusGlyph{Status: status, ShowLabel: true}.HTML()),
		El("p", []Attr{cls("pz-tile__figure")}, figure...),
	}
	if h.Note != "" {
		parts = append(parts, El("p", []Attr{cls("pz-widget__note")}, Text(h.Note)))
	}
	if t := scaleTrace(h.History, 100, 30, 3); len(t.points) > 1 {
		last := t.points[len(t.points)-1]
		line := linePath(t.points)
		area := fmt.Sprintf("%s L%s 30 L%s 30 Z", line, fixed(last.x, 2), fixed(t.points[0].x, 2))
		fillID := h.ID + "-fill"
		parts = append(parts, El("div", []Attr{cls("pz-tile__trace"), A("aria-hidden", "true")},
			El("svg", []Attr{A("viewBox", "0 0 100 30"), A("preserveAspectRatio", "none")},
				El("defs", nil, El("linearGradient", []Attr{A("id", fillID), A("x1", "0"), A("y1", "0"), A("x2", "0"), A("y2", "1")},
					El("stop", []Attr{A("offset", "0"), cls("pz-tile__stop"), A("style", "stop-opacity:0.32")}),
					El("stop", []Attr{A("offset", "1"), cls("pz-tile__stop"), A("style", "stop-opacity:0")}))),
				El("path", []Attr{cls("pz-tile__area"), A("d", area), A("fill", "url(#"+fillID+")")}),
				El("path", []Attr{cls("pz-tile__line"), A("d", line)})),
			El("span", []Attr{cls("pz-tile__dot"), A("style", "inset-inline-start:"+num(last.x)+"%;inset-block-start:"+num(last.y/30*100)+"%")})))
	}
	return El("div", []Attr{A("role", "group"), A("aria-labelledby", titleID), cls("pz-surface pz-tile"), A("data-status", string(status))}, parts...)
}

// DayState is one day of an UptimeBars row.
type DayState string

const (
	DayOK       DayState = "ok"
	DayDegraded DayState = "degraded"
	DayDown     DayState = "down"
)

// Service is one UptimeBars row: one state per day, oldest first.
type Service struct {
	Name string
	Days []DayState
}

// UptimeBars is a status history panel. Uptime is the headline percentage (two decimals).
type UptimeBars struct {
	ID       string
	Title    string
	Uptime   float64
	Note     string
	Services []Service
	Empty    string
}

// Summary says in words what a row's bars show: "No incidents in 30 days" or
// "1 down, 2 degraded in 30 days".
func (s Service) Summary() string {
	down, degraded := 0, 0
	for _, d := range s.Days {
		switch d {
		case DayDown:
			down++
		case DayDegraded:
			degraded++
		}
	}
	span := fmt.Sprintf("in %d days", len(s.Days))
	var counts []string
	if down > 0 {
		counts = append(counts, strconv.Itoa(down)+" down")
	}
	if degraded > 0 {
		counts = append(counts, strconv.Itoa(degraded)+" degraded")
	}
	if len(counts) == 0 {
		return "No incidents " + span
	}
	return strings.Join(counts, ", ") + " " + span
}

func (u UptimeBars) HTML() HTML {
	titleID := u.ID + "-title"
	var rows []HTML
	for _, s := range u.Services {
		var bars []HTML
		for _, d := range s.Days {
			bars = append(bars, El("span", []Attr{cls("pz-uptime__bar"), A("data-state", string(d))}))
		}
		rows = append(rows, El("li", nil,
			El("div", []Attr{cls("pz-uptime__meta")}, El("span", []Attr{cls("pz-uptime__name")}, Text(s.Name)), El("span", []Attr{cls("pz-widget__note")}, Text(s.Summary()))),
			El("div", []Attr{cls("pz-uptime__bars"), A("aria-hidden", "true")}, bars...)))
	}
	parts := []HTML{
		El("h3", []Attr{A("id", titleID), cls("pz-widget__title")}, Text(u.Title)),
		El("div", nil, El("p", []Attr{cls("pz-widget__figure")}, Text(fixed(u.Uptime, 2)+"%")), El("p", []Attr{cls("pz-widget__note")}, Text(orDefault(u.Note, "uptime")))),
	}
	if len(u.Services) == 0 {
		parts = append(parts, El("p", []Attr{cls("pz-widget__empty")}, Text(orDefault(u.Empty, "No services are being monitored yet."))))
	}
	parts = append(parts, El("ul", []Attr{cls("pz-uptime__rows")}, rows...))
	if len(u.Services) > 0 {
		parts = append(parts, uptimeLegend())
	}
	return El("div", []Attr{cls("pz-surface pz-widget"), A("data-tone", "raised"), A("role", "group"), A("aria-labelledby", titleID)}, parts...)
}

func uptimeLegend() HTML {
	item := func(state DayState, word string) HTML {
		return El("li", nil, El("span", []Attr{cls("pz-uptime__bar"), A("data-state", string(state)), A("aria-hidden", "true")}), Text(word))
	}
	return El("ul", []Attr{cls("pz-uptime__legend")}, item(DayOK, "Fine"), item(DayDegraded, "Degraded"), item(DayDown, "Down"))
}
