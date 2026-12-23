package prism

import (
	"regexp"
	"strings"
	"testing"
)

func gallery() []Component {
	return []Component{
		Scope{Hue: Hue(150), Scheme: SchemeDark, Children: "x"},
		Surface{Spotlight: true, Children: "x"},
		Button{Label: "Go", OpensDialog: "d"},
		Badge{Label: "Live", Tone: ToneSpark},
		Field{ID: "f", Label: "Title", Error: "Too long"},
		Switch{Label: "On", Checked: true},
		Checkbox{Label: "Yes"},
		Segmented{Label: "Who", Name: "who", Value: "b", Options: []Option{{Value: "a", Label: "A"}, {Value: "b", Label: "B"}}},
		Slider{ID: "s", Label: "Hue", Max: 360, Value: 265, Format: "{value}°"},
		Meter{ID: "m", Label: "Storage", Value: 462, Max: 500, ValueText: "462 of 500 MB"},
		Dialog{ID: "d", Title: "Sure?", Body: "x", Actions: []Button{{Label: "No", ClosesDialog: true}}},
		Spinner{Label: "Working"},
		AvatarStack{Label: "Guests", People: []Person{{Name: "Amara Okafor"}}, More: 2},
		Sparkline{ID: "sp", Label: "Listens", Values: []float64{1, 3, 2}},
		DataTable{ID: "t", Caption: "Episodes", RowHeader: 1, Columns: []Column{{Label: "Title"}, {Label: "Listens", Numeric: true, Sortable: true, Sort: SortDescending}}, Rows: [][]Cell{{C("A"), {Text: "9,340", SortValue: "9340"}}}},
		DataTable{ID: "e", Caption: "None", Columns: []Column{{Label: "A"}}},
		BarChart{Label: "Week", Data: []Datum{{"Mon", 1}, {"Tue", 2}}, HasCurrent: true, Current: 1},
		DonutChart{Label: "Apps", Segments: []Datum{{"A", 1}, {"B", 2}}},
		StatCard{Label: "Listens", Value: "14,720", Direction: DirectionUp, Change: "12%", Comparison: "on last week"},
		Timeline{Label: "History", Events: []Event{{When: "Today", Title: "Sent", IsCurrent: true}}},
		Tag{Label: "Pricing", Dot: true, Removable: true},
		KeyValueList{Pairs: []Pair{{Key: "Sponsor", Value: "None", Missing: true}}},
		CodeBlock{Filename: "a.go", Code: "x < y"},
		Select{ID: "sel", Label: "Pick", Placeholder: "Choose", Options: []Option{{Value: "a", Label: "A"}}, Hint: "h"},
		Textarea{ID: "ta", Label: "Notes", MaxLength: 10, Value: "hi"},
		SearchField{ID: "q", Label: "Search", Shortcut: "/"},
		Tabs{ID: "tb", Label: "Ep", Tabs: []Tab{{Value: "a", Label: "A", Panel: "x"}, {Value: "b", Label: "B", Panel: "y"}}},
		Accordion{Name: "faq", Sections: []Section{{Title: "Q", Body: "A", Open: true}}},
		Breadcrumbs{Crumbs: []Crumb{{Label: "Shows", Href: "#"}, {Label: "Here"}}},
		Pagination{Page: 7, Count: 24},
		Alert{Tone: ToneDanger, Title: "Clipping", Actions: []Button{{Label: "Fix", Variant: VariantDanger}}},
		Banner{Message: "Maintenance", Dismissible: true},
		Skeleton{Variant: SkeletonText, Lines: 2},
		ProgressRing{Label: "Upload", Value: 43, Max: 86},
		EmptyState{Title: "Nothing", Action: Button{Label: "Add"}},
		Kbd{Keys: []string{"Ctrl", "K"}},
		StatusGlyph{Status: StatusCritical, ShowLabel: true},
		HealthTile{ID: "h", Name: "Checkout", Value: Reading(21.4), Unit: "% errors", History: []float64{1, 2, 3}, Thresholds: &Thresholds{Warn: 5, Critical: 10}},
		Refraction{Label: "Formats", Bands: []Band{{Label: "Audio", Detail: "WAV", Tone: BandInk}, {Label: "Clips", Tone: BandSpark}}},
		HuePicker{Label: "Colour", Name: "hue", Value: Hue(5), Options: []HueOption{{Label: "Rose", Hue: 5}, {Label: "Fern", Hue: 150}}},
		SchemeToggle{},
		UptimeBars{ID: "u", Title: "Status", Uptime: 99.82, Services: []Service{{Name: "Player", Days: []DayState{DayOK, DayDown}}}},
	}
}

// Every pz- class the builders write must be in the embedded stylesheet or, for the few hook
// classes the kit leaves unstyled, in a recipe. A typo or a class renamed in the kit fails here.
func TestClassesExistInKit(t *testing.T) {
	css := CSS()
	var recipes strings.Builder
	for _, name := range RecipeNames() {
		markup, _ := Recipe(name)
		recipes.WriteString(string(markup))
	}
	recipeClasses := map[string]bool{}
	for _, m := range regexp.MustCompile(`class="([^"]*)"`).FindAllStringSubmatch(recipes.String(), -1) {
		for _, name := range strings.Fields(m[1]) {
			recipeClasses[name] = true
		}
	}
	classAttr := regexp.MustCompile(`class="([^"]*)"`)
	for _, c := range gallery() {
		for _, m := range classAttr.FindAllStringSubmatch(string(c.HTML()), -1) {
			for _, name := range strings.Fields(m[1]) {
				if name == "pz" || !strings.HasPrefix(name, "pz-") {
					continue
				}
				if !strings.Contains(css, "."+name) && !recipeClasses[name] {
					t.Errorf("%T writes class %q, which neither prism.css nor any recipe has", c, name)
				}
			}
		}
	}
}

func TestEscapesText(t *testing.T) {
	got := string(Button{Label: `<script>"x"</script>`}.HTML())
	if strings.Contains(got, "<script>") || !strings.Contains(got, "&lt;script&gt;") {
		t.Fatalf("label not escaped: %s", got)
	}
	got = string(Field{ID: "a", Label: "L", Value: `" onfocus="x`}.HTML())
	if strings.Contains(got, `" onfocus="x"`) {
		t.Fatalf("attribute not escaped: %s", got)
	}
}

// The numbers below come from the HTML recipes, which the React components produce.
func TestDonutMatchesRecipe(t *testing.T) {
	got := string(DonutChart{Label: "Listens by app", Segments: []Datum{
		{"Tideline player", 18400}, {"Phone podcast apps", 14900}, {"Smart speakers", 6200}, {"Web embeds", 3700},
	}}.HTML())
	for _, want := range []string{
		`stroke-dasharray="41.093 58.907" stroke-dashoffset="-0.750"`,
		`stroke-dasharray="32.991 67.009" stroke-dashoffset="-43.343"`,
		`stroke-dasharray="7.065 92.935" stroke-dashoffset="-92.185"`,
		`<span class="pz-donut__total">43,200</span>`,
		`<span class="pz-donut__share">34%</span>`,
	} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s", want)
		}
	}
}

func TestBarHeightsMatchRecipe(t *testing.T) {
	got := string(BarChart{Label: "Listens", Data: []Datum{{"Mon", 1840}, {"Thu", 3420}, {"Sun", 920}}}.HTML())
	for _, want := range []string{`--pz-v:0.538`, `--pz-v:1"`, `--pz-v:0.269`, `>1,840<`} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s in %s", want, got)
		}
	}
}

func TestPageEntries(t *testing.T) {
	got := PageEntries(24, 7, 1)
	want := []int{1, 0, 6, 7, 8, 0, 24}
	if len(got) != len(want) {
		t.Fatalf("got %v, want %v", got, want)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("got %v, want %v", got, want)
		}
	}
	// A hole of one page shows that page instead of a gap.
	if got := PageEntries(5, 2, 1); len(got) != 5 || got[3] != 4 {
		t.Fatalf("PageEntries(5,2,1) = %v", got)
	}
}

func TestSparklinePath(t *testing.T) {
	got := string(Sparkline{ID: "s", Label: "L", Values: []float64{10, 20, 15}}.HTML())
	for _, want := range []string{`d="M0.00 29.00 L50.00 3.00 L100.00 16.00"`, `aria-label="L: latest 15, low 10, high 20"`, `inset-block-start: 50%`} {
		if !strings.Contains(got, want) {
			t.Errorf("missing %s in %s", want, got)
		}
	}
}

func TestStatusFor(t *testing.T) {
	th := &Thresholds{Warn: 5, Critical: 10}
	cases := map[float64]Status{1: StatusOK, 5: StatusWarn, 12: StatusCritical}
	for v, want := range cases {
		if got := StatusFor(Reading(v), th); got != want {
			t.Errorf("StatusFor(%v) = %s, want %s", v, got, want)
		}
	}
	if StatusFor(nil, th) != StatusUnknown {
		t.Error("no reading should be unknown")
	}
	if WorstStatus(StatusOK, StatusUnknown, StatusWarn) != StatusWarn {
		t.Error("WorstStatus")
	}
	if got := (Service{Days: []DayState{DayOK, DayDown, DayDegraded, DayDegraded}}).Summary(); got != "1 down, 2 degraded in 4 days" {
		t.Errorf("Summary = %q", got)
	}
}

func TestThousands(t *testing.T) {
	cases := map[float64]string{0: "0", 920: "920", 14720: "14,720", 1234567.5: "1,234,567.5", -3420: "-3,420", 0.999: "1"}
	for v, want := range cases {
		if got := Thousands(v); got != want {
			t.Errorf("Thousands(%v) = %q, want %q", v, got, want)
		}
	}
}

func TestRecipes(t *testing.T) {
	names := RecipeNames()
	if len(names) < 100 {
		t.Fatalf("only %d recipes embedded", len(names))
	}
	for _, name := range []string{"Button", "Carousel", "PricingTable", "ServiceMap"} {
		markup, ok := Recipe(name)
		if !ok || !strings.Contains(string(markup), "pz-") || RecipeNotes(name) == "" {
			t.Errorf("recipe %s missing or empty", name)
		}
	}
	if _, ok := Recipe("Nope"); ok {
		t.Error("unknown recipe reported ok")
	}
}

func TestScope(t *testing.T) {
	got := string(Scope{Hue: Hue(150), Scheme: SchemeDark, Children: Text("hi")}.HTML())
	want := `<div class="pz" data-scheme="dark" style="--pz-hue: 150">hi</div>`
	if got != want {
		t.Fatalf("got %s\nwant %s", got, want)
	}
}
