# Prism for PowerShell

Prism as a WPF theme for PowerShell GUIs: the kit's tokens, control styles that restyle stock WPF
controls, and helpers for the parts WPF doesn't have (toasts, a dialog, charts, gauges). One number,
the hue, sets every colour, and light and dark follow Windows or can be forced. A window re-themes
live, and part of a window can take its own hue the way a nested `PrismScope` does on the web.

It needs Windows with Windows PowerShell 5.1 or PowerShell 7. Both start in STA mode, which WPF
requires. Nothing is installed: the module is three files.

```powershell
Import-Module ./packages/powershell/Prism/Prism.psd1

$w = New-PzWindow -Title 'Backups' -Hue 200 -Content @'
<StackPanel Margin="32">
  <TextBlock Style="{DynamicResource PzH2}" Text="Nightly backup"/>
  <TextBlock Style="{DynamicResource PzLabel}" Text="Destination" Margin="0,16,0,8"/>
  <TextBox x:Name="Dest" AutomationProperties.HelpText="\\nas\backups"/>
  <ToggleButton Style="{DynamicResource PzSwitch}" Content="Verify after copying" IsChecked="True"/>
  <Button x:Name="Run" Content="Run now" HorizontalAlignment="Left" Margin="0,16,0,0"/>
</StackPanel>
'@
$ui = Get-PzElement $w
$ui.Run.Add_Click({ Show-PzToast -Window $w -Tone ok -Message "Backed up to $($ui.Dest.Text)." })
$w.ShowDialog() | Out-Null
```

Run the showcase, which uses every style and helper with a live hue slider and light/dark switch:

```powershell
powershell -ExecutionPolicy Bypass -File .\packages\powershell\demo\Show-PrismDemo.ps1
pwsh -File ./packages/powershell/demo/Show-PrismDemo.ps1 -Hue 145 -Scheme Dark
```

To use it in a project, copy the `Prism` folder next to your script and import `Prism.psd1` from
there. Nothing else from the kit is needed.

## How it maps to the web build

| Web (React) | PowerShell / WPF |
| --- | --- |
| `<PrismScope hue={200} scheme="dark">` | `New-PzWindow -Hue 200 -Scheme Dark`, or `Set-PzTheme -Target $element` for a nested scope |
| `--pz-primary` and the other tokens | `{DynamicResource PzPrimaryBrush}`, `PzPrimaryColor`; `Get-PzPalette` for hex |
| `data-variant` / `data-tone` | `Tag`: `<Button Tag="spark"/>` |
| `placeholder` | `AutomationProperties.HelpText`, which screen readers also read |
| `aria-invalid` | `Tag="invalid"` on a TextBox or PasswordBox, `Tag="error"` on a `PzHint` |

Colours are computed from the same OKLCH values as `packages/tokens/tokens.css` and converted to sRGB
the way Chromium does, so a window and a web page with the same hue match. The tests check that
against colours read from Chromium.

## Styles

Stock controls get the Prism look with no style attribute. The rest are named styles:
`Style="{DynamicResource Name}"`.

| Kit component | WPF | Variants |
| --- | --- | --- |
| Button | `Button` (implicit), `PzButtonSm` | `Tag`: primary (default), spark, quiet, danger |
| Surface | `ContentControl` + `PzSurface` | `Tag="sunken"` |
| Badge | `ContentControl` + `PzBadge` | `Tag`: neutral, primary, spark, ok, warn, danger |
| Field | `TextBox`, `PasswordBox` (implicit), `PzLabel`, `PzHint` | `Tag="invalid"`; `AcceptsReturn="True"` is the Textarea |
| Checkbox, radio | `CheckBox`, `RadioButton` (implicit) | |
| Switch | `ToggleButton` + `PzSwitch` | |
| Segmented | `Border` + `PzSegmentTrack` around a `UniformGrid Rows="1"` of `RadioButton` + `PzSegment` | |
| Slider | `Slider` (implicit) | |
| Meter | `ProgressBar` (implicit) | `Tag`: ok, warn, danger |
| Select | `ComboBox` (implicit) | |
| Tabs | `TabControl` (implicit) | |
| Accordion | `Expander` (implicit) | |
| DataTable | `DataGrid` (implicit, read-only, sortable) | |
| Tooltip | `ToolTip` (implicit) | |
| Alert | `HeaderedContentControl` + `PzAlert` | `Tag`: primary (default), ok, warn, danger |
| StatusGlyph | `ContentControl` + `PzStatus` | `Tag`: ok, warn, critical, unknown, each with its own shape |
| Kbd | `ContentControl` + `PzKbd` | |
| StatCard | `PzStatLabel` and `PzStatValue` text in a `PzSurface` | |
| Type | `PzH1`, `PzH2`, `PzH3`, `PzBody`, `PzMuted`, `PzEyebrow`, `PzMono` | |

Lists, scroll bars, separators and hyperlinks are styled too.

## Functions

| Function | What it does |
| --- | --- |
| `New-PzWindow -Title -Content -Hue -Scheme -Width -Height -FontFamily` | A themed window. `Content` is a XAML string or an element. |
| `Get-PzElement $root` | Every `x:Name` in the window as a hashtable: `$ui.SaveButton`. |
| `ConvertFrom-PzXaml $xaml` | Parses a fragment; the WPF namespaces are added for you. |
| `Set-PzTheme -Target -Hue -Scheme [-Transition -From]` | Re-themes a window, or one element and what is inside it. `Scheme` is Light, Dark or System. `-Transition` opens the new theme on a window as a growing circle from `-From` (the control pressed). |
| `Get-PzTheme $element` | The hue and scheme in effect. |
| `Get-PzPalette -Hue -Scheme` | The palette as hex, by token name. Works on any OS. |
| `ConvertFrom-PzOklch L C H [alpha]` | One OKLCH colour to hex. Works on any OS. |
| `Show-PzToast -Window -Message -Tone` | A confirmation in the corner that leaves by itself. |
| `Show-PzDialog -Owner -Title -Message -ConfirmText -CancelText -Tone` | A modal decision; returns `$true` for confirm. Use `-Tone danger` for something that can't be undone. |
| `Set-PzMotion System\|On\|Off`, `Test-PzMotion` | Turns motion on or off for the session; System follows Windows. |
| `Add-PzEntrance $panel -Stagger` | The panel's children (or a list's items) rise into place one after another the first time they are shown. |
| `New-PzSparkline -Values -Width -Height -Tone` | A small line chart with a dot on the latest value. |
| `New-PzBarChart -Values -Labels -Highlight -Height` | Bars with labels; the highlighted one takes the spark. |
| `New-PzProgressRing -Value -Size`, `Set-PzProgressRing` | Known progress as a ring. |
| `New-PzGauge -Label -Value -Max -Warn -Critical -Unit`, `Set-PzGauge` | A dial that turns warn and critical colours past its thresholds. |

Charts and gauges reference the theme's brushes, so they follow `Set-PzTheme` like everything else.

## Motion

The kit's motion comes across as far as WPF allows. Like the web build's `motion-live.css`, each
piece plays once, the first time it is shown (for a tab, when the tab is first opened), and only
plays *into* the finished state, so a component with motion off is simply there.

| Component | Motion |
| --- | --- |
| Bar chart | Bars grow up from the baseline on the spring, 60 ms apart |
| Sparkline | The line draws itself left to right, then the latest-value dot pops in |
| Progress ring, gauge | The arc sweeps in from empty and the number counts up with it; later values glide (0.6 s) |
| Meter (`ProgressBar`) | The fill grows across |
| Data table rows | Rows rise and fade into place |
| Filled button | A glint crosses it as the pointer arrives |
| Lists and cards | `Add-PzEntrance` staggers them in |
| Theme | `Set-PzTheme -Transition -From $button` opens the new colours as a circle from the button |
| Switch, checkbox, accordion, toast | Spring on the thumb, tick, chevron and toast entrance |

Motion follows the Windows animation setting (Settings > Accessibility > Visual effects >
Animation effects), which is WPF's counterpart of `prefers-reduced-motion`. `Set-PzMotion On` or
`Off` overrides it for the helpers; the control styles (meter, table rows, button glint) always
follow Windows. The demo takes `-Motion On|Off|System`.

## Rules that keep it looking like Prism

The kit's rules carry over. Spark is for the one loudest action or something happening now, never for
selection, so use `Tag="spark"` on at most one button per view. Use the `Pz*Brush` resources in your own XAML, never
literal colours, or they stop following the hue and break in dark mode. Always reference them with
`DynamicResource`: a `StaticResource` keeps the first colour and ignores `Set-PzTheme`. Fonts
default to Segoe UI Variable; pass `-FontFamily` to `New-PzWindow` to use another.

## Tests

```powershell
Invoke-Pester ./packages/powershell/tests
```

The palette tests run on any OS and compare `Get-PzPalette` with `tests/palette.fixture.json`, the
colours Chromium paints for `tokens.css` at seven hues in both schemes. After a token change, update
the table at the top of `Prism.psm1` and regenerate the fixture with
`node packages/powershell/tools/palette-fixture.mjs` (it needs Playwright). The WPF tests run on
Windows only.

## Known gaps

- Not every kit component has a WPF version. The website sections, the web motion components and most
  dashboard widgets are web patterns with no desktop counterpart here; build those from `PzSurface`,
  the type styles and the chart helpers.
- Menus and context menus keep the Windows look.
- `--pz-shadow` uses a negative spread, which WPF can't draw; the drop shadows are tuned to read
  the same but are not identical.
- The web kit's pricing-card edge and call-to-action drift have no WPF component to move, and
  data table rows arrive together rather than one after another.
- The WPF tests need Windows, so CI does not run them. The palette maths is checked against Chromium.
