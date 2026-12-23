package main

import (
	"github.com/nirwo/components/packages/go/prism"
)

func gallery() prism.HTML {
	days := func(bad map[int]prism.DayState) []prism.DayState {
		out := make([]prism.DayState, 30)
		for i := range out {
			out[i] = prism.DayOK
			if s, ok := bad[i]; ok {
				out[i] = s
			}
		}
		return out
	}
	return prism.Join(
		section("Buttons and badges", "row",
			prism.Button{Label: "Publish"},
			prism.Button{Label: "Go live", Variant: prism.VariantSpark},
			prism.Button{Label: "Save draft", Variant: prism.VariantQuiet},
			prism.Button{Label: "Open commands", Variant: prism.VariantGlass},
			prism.Button{Label: "Delete episode", Variant: prism.VariantDanger, OpensDialog: "delete-episode"},
			prism.Button{Label: "Publishing", Disabled: true},
			prism.Badge{Label: "Draft"},
			prism.Badge{Label: "Scheduled", Tone: prism.TonePrimary},
			prism.Badge{Label: "Live", Tone: prism.ToneSpark},
			prism.Badge{Label: "Failed", Tone: prism.ToneDanger},
			prism.Spinner{Label: "Syncing stats"},
			prism.Kbd{Keys: []string{"Ctrl", "K"}},
			prism.AvatarStack{Label: "Guests this season", People: []prism.Person{{Name: "Amara Okafor"}, {Name: "Jonas Lindqvist"}, {Name: "Mei Tanaka"}, {Name: "Rafael Souza"}}, More: 2},
		),
		prism.Dialog{ID: "delete-episode", Title: "Delete episode 48?",
			Body:    prism.Text("The audio and its listener stats are removed for everyone. This cannot be undone."),
			Actions: []prism.Button{{Label: "Keep episode", Variant: prism.VariantQuiet, ClosesDialog: true}, {Label: "Delete episode", Variant: prism.VariantDanger, ClosesDialog: true}}}.HTML(),
		section("Stats", "grid",
			prism.StatCard{Label: "Listens this week", Value: "14,720", Direction: prism.DirectionUp, Change: "12%", Comparison: "on last week",
				Chart: prism.Sparkline{ID: "daily-listens", Label: "Daily listens, last 14 days", Values: []float64{820, 910, 880, 1040, 1010, 1190, 1150, 1320, 1280, 1460, 1390, 1580, 1710, 1840}, Format: prism.Thousands}},
			prism.StatCard{Label: "Average time listened", Value: "27 min", Direction: prism.DirectionDown, Change: "2 min", Comparison: "on last week"},
			prism.StatCard{Label: "Paying subscribers", Value: "318", Direction: prism.DirectionFlat, Comparison: "since last week"},
		),
		section("Charts", "grid",
			prism.Surface{Children: prism.BarChart{Label: "Listens this week", CategoryHeader: "Day", ValueHeader: "Listens", HasCurrent: true, Current: 6, CurrentNote: "today, so far",
				Data: []prism.Datum{{Label: "Mon", Value: 1840}, {Label: "Tue", Value: 2310}, {Label: "Wed", Value: 1990}, {Label: "Thu", Value: 3420}, {Label: "Fri", Value: 2760}, {Label: "Sat", Value: 1480}, {Label: "Sun", Value: 920}}}.HTML()},
			prism.Surface{Children: prism.DonutChart{Label: "Listens by app, November", TotalLabel: "listens",
				Segments: []prism.Datum{{Label: "Tideline player", Value: 18400}, {Label: "Phone podcast apps", Value: 14900}, {Label: "Smart speakers", Value: 6200}, {Label: "Web embeds", Value: 3700}}}.HTML()},
			prism.Surface{Children: prism.Join(
				prism.Meter{ID: "storage", Label: "Storage", Value: 462, Max: 500, ValueText: "462 of 500 MB"}.HTML(),
				prism.Meter{ID: "upload", Label: "Upload", Value: 38}.HTML(),
				prism.ProgressRing{Label: "Upload progress for episode 49", Value: 43, Max: 86}.HTML(),
			)},
		),
		section("Monitoring", "grid",
			prism.HealthTile{ID: "checkout", Name: "Checkout", Value: prism.Reading(21.4), Unit: "% errors", Note: "Card payments failing since 14:05",
				History: []float64{0.4, 0.5, 0.4, 0.6, 2.8, 9.7, 15.4, 19.1, 21.4}, Thresholds: &prism.Thresholds{Warn: 2, Critical: 10}},
			prism.HealthTile{ID: "search", Name: "Search", Value: prism.Reading(640), Unit: "ms p95", Note: "Queries per second 2.3k",
				History: []float64{180, 190, 210, 400, 740, 1130, 1330, 1450, 640}, Thresholds: &prism.Thresholds{Warn: 500, Critical: 1500}},
			prism.HealthTile{ID: "auth", Name: "Auth", Value: prism.Reading(42), Unit: "ms p95", Note: "Sign-ins 312 a minute",
				History: []float64{44, 38, 46, 42, 36, 40, 48, 42, 40}, Thresholds: &prism.Thresholds{Warn: 200, Critical: 800}},
			prism.HealthTile{ID: "edge-cache", Name: "Edge cache", Note: "Agent stopped reporting at 14:51"},
			prism.UptimeBars{ID: "status", Title: "Tideline status", Uptime: 99.82, Note: "uptime over the last 30 days", Services: []prism.Service{
				{Name: "Episode player", Days: days(nil)},
				{Name: "Uploads", Days: days(map[int]prism.DayState{12: prism.DayDown, 19: prism.DayDegraded, 20: prism.DayDegraded})},
				{Name: "Guest links", Days: days(map[int]prism.DayState{27: prism.DayDegraded})},
			}},
		),
		section("Forms", "grid",
			prism.Surface{Children: prism.Join(
				prism.Field{ID: "episode-title", Label: "Title", Value: "Why small teams ship faster", Hint: "Shown in podcast apps."}.HTML(),
				prism.Field{ID: "episode-slug", Label: "Web address", Value: "small teams", Error: "Use letters, numbers and dashes only."}.HTML(),
				prism.SearchField{ID: "episode-search", Label: "Search episodes", Placeholder: "Title or number", Shortcut: "/"}.HTML(),
			)},
			prism.Surface{Children: prism.Join(
				prism.Select{ID: "episode-category", Label: "Episode category", Value: "business", Hint: "Used to place the episode in listener apps.",
					Options: []prism.Option{{Value: "business", Label: "Business"}, {Value: "design", Label: "Design"}, {Value: "technology", Label: "Technology"}}}.HTML(),
				prism.Textarea{ID: "show-notes", Label: "Show notes", MaxLength: 280, Hint: "Shown under the player. Plain text only.",
					Value: "Amara explains how she priced her first product by asking ten customers what they would stop paying for."}.HTML(),
			)},
			prism.Surface{Children: prism.Join(
				prism.Segmented{Label: "Who can listen", Name: "episode-visibility", Value: "members", Options: []prism.Option{{Value: "public", Label: "Public"}, {Value: "members", Label: "Members"}, {Value: "private", Label: "Private"}}}.HTML(),
				prism.Slider{ID: "loudness-target", Label: "Loudness target", Min: -24, Max: -12, Value: -16, Format: "{value} LUFS"}.HTML(),
				prism.Switch{Label: "Trim silences", Checked: true}.HTML(),
				prism.Checkbox{Label: "Contains explicit language", Name: "explicit"}.HTML(),
			)},
		),
		section("Navigation", "stack",
			prism.Breadcrumbs{Crumbs: []prism.Crumb{{Label: "Shows", Href: "#shows"}, {Label: "Low Tide Talks", Href: "#low-tide-talks"}, {Label: "Season 3", Href: "#season-3"}, {Label: "Episode 48: Small teams"}}},
			prism.Tabs{ID: "episode", Label: "Episode 48", Value: "notes", Tabs: []prism.Tab{
				{Value: "notes", Label: "Show notes", Panel: prism.Text("Amara explains how a four-person studio ships a weekly show without anyone working weekends.")},
				{Value: "guests", Label: "Guests", Panel: prism.Text("Amara Okafor, producer. Jonas Lindqvist, sound engineer.")},
				{Value: "transcript", Label: "Transcript", Panel: prism.Text("The transcript is ready. 6,412 words, 41 minutes of audio.")},
				{Value: "clips", Label: "Clips", Disabled: true, Panel: prism.Text("Clips unlock on the Studio plan.")},
			}},
			prism.Pagination{Label: "Episode pages", Page: 7, Count: 24},
			prism.Accordion{Name: "plan-questions", Sections: []prism.Section{
				{Title: "How many hours can I upload each month?", Open: true, Body: prism.Text("Starter includes 10 hours. Studio includes 40, and unused hours roll over for one month.")},
				{Title: "Do guests need their own account?", Body: prism.Text("No. Send a guest link and they join the recording from their browser.")},
			}},
		),
		section("Data", "stack",
			prism.DataTable{ID: "recent-episodes", Caption: "Recent episodes of The Long Edit", RowHeader: 2,
				Columns: []prism.Column{{ID: "number", Label: "No.", Numeric: true, Sortable: true}, {ID: "title", Label: "Episode", Sortable: true}, {Label: "Guest"},
					{ID: "listens", Label: "Listens", Numeric: true, Sortable: true, Sort: prism.SortDescending}, {ID: "completion", Label: "Finished", Numeric: true, Sortable: true}},
				Rows: [][]prism.Cell{
					{prism.C("46"), prism.C("Cold opens that earn the next minute"), prism.C("Mei Tanaka"), {Text: "9,340", SortValue: "9340"}, {Text: "78%", SortValue: "78"}},
					{prism.C("44"), prism.C("Listener mail, the long edition"), prism.C("Priya Nair"), {Text: "7,760", SortValue: "7760"}, {Text: "82%", SortValue: "82"}},
					{prism.C("47"), prism.C("What a two-person edit really costs"), prism.C("Jonas Lindqvist"), {Text: "6,890", SortValue: "6890"}, {Text: "64%", SortValue: "64"}},
					{prism.C("48"), prism.C("Pricing a show nobody asked for"), prism.C("Amara Okafor"), {Text: "4,210", SortValue: "4210"}, {Text: "71%", SortValue: "71"}},
				}},
		),
		section("Light", "stack",
			prism.Refraction{Label: "What one recording turns into", Style: "--pz-refraction-height: 360px", Bands: []prism.Band{
				{Label: "Audio", Detail: "WAV and MP3", Tone: prism.BandSunken},
				{Label: "Transcript", Detail: "Searchable text", Tone: prism.BandInk},
				{Label: "Chapters", Detail: "With titles", Tone: prism.BandSelected},
				{Label: "Clips", Detail: "Six, ready to post", Tone: prism.BandPrimary},
				{Label: "Show notes", Detail: "Drafted for you", Tone: prism.BandSpark},
			}},
			prism.HuePicker{Label: "Page colour", Name: "page-hue", Options: []prism.HueOption{{Label: "Cobalt", Hue: 265}, {Label: "Rose", Hue: 5}, {Label: "Fern", Hue: 150}, {Label: "Lagoon", Hue: 215}}},
			prism.SchemeToggle{},
		),
		section("Details", "grid",
			prism.Surface{Children: prism.Timeline{Label: "Episode 48 history", Events: []prism.Event{
				{When: "Today, 09:12", DateTime: "2026-11-27T09:12", Title: "Sent to the guest for review", Description: "Amara has until Monday to ask for changes.", IsCurrent: true},
				{When: "25 November", DateTime: "2026-11-25", Title: "Mastered and levelled"},
				{When: "24 November", DateTime: "2026-11-24", Title: "Edit finished at 41 minutes"},
			}}.HTML()},
			prism.Surface{Children: prism.Join(
				prism.KeyValueList{Label: "Episode 48 details", Pairs: []prism.Pair{{Key: "Guest", Value: "Amara Okafor"}, {Key: "Length", Value: "41 minutes"}, {Key: "Sponsor", Value: "No sponsor yet", Missing: true}}}.HTML(),
				prism.El("div", []prism.Attr{prism.A("class", "row")}, prism.Render(prism.Tag{Label: "Pricing", Dot: true, Removable: true}, prism.Tag{Label: "Small teams", Removable: true}, prism.Tag{Label: "Season 3"})),
			)},
			prism.CodeBlock{Filename: "main.go", Code: "page := prism.Scope{Hue: prism.Hue(150), Children: prism.Render(\n\tprism.Button{Label: \"Publish\"},\n\tprism.Badge{Label: \"Live\", Tone: prism.ToneSpark},\n)}.HTML()"},
		),
		section("Feedback", "stack",
			prism.Alert{Title: "Transcripts take about ten minutes", Body: prism.Text("You can keep editing while we work on this one.")},
			prism.Alert{Tone: prism.TonePrimary, Title: "Guest release form signed", Body: prism.Text("Mei Tanaka approved the final cut, so the episode is clear to publish.")},
			prism.Alert{Tone: prism.ToneDanger, Title: "Audio is clipping on track 2", Body: prism.Text("Peaks reach 0 dB between 14:32 and 15:10."),
				Actions: []prism.Button{{Label: "Lower the gain", Variant: prism.VariantDanger}, {Label: "Listen at 14:32", Variant: prism.VariantQuiet}}},
			prism.Banner{Label: "Tideline announcement", Dismissible: true, Message: prism.Text("Uploads pause for maintenance this Sunday morning. Episodes already scheduled will still go out on time.")},
			prism.Surface{Children: prism.EmptyState{Title: "No episodes yet", Copy: "Record or upload your first episode and it will appear here.", Action: prism.Button{Label: "Record an episode"}}.HTML()},
			prism.Surface{Children: prism.Render(prism.Skeleton{Variant: prism.SkeletonCircle, Width: "52px"}, prism.Skeleton{Lines: 2}, prism.Skeleton{Variant: prism.SkeletonBlock, Height: "72px"})},
		),
	)
}
