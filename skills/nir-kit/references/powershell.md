# Prism for PowerShell (WPF)

Use this when the user wants a desktop GUI from a PowerShell script on Windows: an admin tool, an
installer, a dashboard for a scheduled job. It is a WPF theme, not the web components: stock WPF
controls take Prism's look, a few named styles cover the kit's own shapes (badge, surface, alert,
status glyph, switch, segmented), and functions add toasts, a dialog, charts and gauges. It needs
Windows with Windows PowerShell 5.1 or PowerShell 7. For a web page served from PowerShell, use the
plain HTML build instead.

## Set up

Copy the module folder next to the user's script and import it from there:

```powershell
Copy-Item -Recurse <kit>/packages/powershell/Prism <project>/Prism
```

```powershell
Import-Module (Join-Path $PSScriptRoot 'Prism/Prism.psd1')
```

These create a folder in the project and copy files into it. The module is three files (`Prism.psd1`, `Prism.psm1`,
`Prism.Styles.xaml`) and needs nothing installed. To refresh it after the kit changes, delete the
folder and copy again.

## Build a window

```powershell
$w = New-PzWindow -Title 'Disk cleanup' -Hue 145 -Scheme System -Content @'
<StackPanel Margin="32">
  <TextBlock Style="{DynamicResource PzEyebrow}" Text="MAINTENANCE"/>
  <TextBlock Style="{DynamicResource PzH2}" Text="Free up space"/>
  <TextBlock Style="{DynamicResource PzLabel}" Text="Older than (days)" Margin="0,16,0,8"/>
  <TextBox x:Name="Days" AutomationProperties.Name="Older than (days)" AutomationProperties.HelpText="30"/>
  <TextBlock x:Name="DaysHint" Style="{DynamicResource PzHint}" Text="Files untouched for this long are removed."/>
  <ProgressBar x:Name="Progress" Margin="0,16,0,0"/>
  <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,24,0,0">
    <Button Tag="quiet" Content="Preview" Margin="0,0,10,0"/>
    <Button x:Name="Clean" Tag="danger" Content="Delete files"/>
  </StackPanel>
</StackPanel>
'@
$ui = Get-PzElement $w
$ui.Clean.Add_Click({
  if (Show-PzDialog -Owner $w -Title 'Delete 1,204 files?' -Message 'They go straight past the recycle bin.' -ConfirmText 'Delete files' -Tone danger) {
    Show-PzToast -Window $w -Tone ok -Message 'Freed 3.2 GB.'
  }
})
$w.ShowDialog() | Out-Null
```

- **Hue and scheme** work as on the web: `-Hue` 0 to 360 (265 default), `-Scheme` Light, Dark or
  System. `Set-PzTheme -Target $element -Hue 25` themes one part of a window, like a nested scope.
- **Variants are `Tag`**: `<Button Tag="spark|quiet|danger"/>`, `PzBadge` and `PzAlert` take
  `Tag="ok|warn|danger|primary"`, `PzStatus` takes `Tag="ok|warn|critical|unknown"`, a TextBox
  takes `Tag="invalid"` with a `PzHint` set to `Tag="error"`.
- **Placeholders** go in `AutomationProperties.HelpText`; give every input an
  `AutomationProperties.Name` (or a `PzLabel` it is described by) for screen readers.
- **Colours in custom XAML** are always `{DynamicResource Pz<Token>Brush}` (PzGroundBrush,
  PzSurfaceBrush, PzSunkenBrush, PzRaisedBrush, PzLineBrush, PzLineStrongBrush, PzInkBrush, PzInkSoftBrush, PzPrimaryBrush,
  PzOnPrimaryBrush, PzSparkBrush, PzOnSparkBrush, PzDangerBrush, PzOkBrush, PzWarnBrush and the
  `...SoftBrush` tints). Never literal colours, never `StaticResource`.
- **Spark** is for the one loudest action or something happening now, at most once per view, as on
  the web. Selection uses PzSelectedBrush with PzOnSelectedBrush.
- **Long work** blocks the window if it runs in a click handler. Run it in a runspace or job and
  update controls through `$w.Dispatcher.Invoke`.

## Styles and functions

| Kit component | WPF |
| --- | --- |
| Surface | `<ContentControl Style="{DynamicResource PzSurface}">` (`Tag="sunken"`) |
| Button | `Button` (implicit); `PzButtonSm` for the small size |
| Badge, Kbd, StatusGlyph | `ContentControl` with `PzBadge`, `PzKbd`, `PzStatus` |
| Alert | `<HeaderedContentControl Style="{DynamicResource PzAlert}" Header="..." Content="..."/>` |
| Field, Textarea, PasswordField | `TextBox`, `TextBox AcceptsReturn="True"`, `PasswordBox` (implicit), with `PzLabel` and `PzHint` |
| Checkbox, radio, Select, Slider, Meter, Tabs, Accordion, DataTable, Tooltip | `CheckBox`, `RadioButton`, `ComboBox`, `Slider`, `ProgressBar`, `TabControl`, `Expander`, `DataGrid`, `ToolTip` (all implicit) |
| Switch | `<ToggleButton Style="{DynamicResource PzSwitch}"/>` |
| Segmented | `<Border Style="{DynamicResource PzSegmentTrack}"><UniformGrid Rows="1">` of `<RadioButton Style="{DynamicResource PzSegment}" GroupName="g"/>` |
| StatCard | `PzStatLabel` and `PzStatValue` text in a `PzSurface`, plus `New-PzSparkline` |
| Type | `PzH1`, `PzH2`, `PzH3`, `PzBody`, `PzMuted`, `PzEyebrow`, `PzMono` |
| Toast, Dialog | `Show-PzToast -Window -Message -Tone`, `Show-PzDialog -Owner -Title -Message -ConfirmText -Tone` |
| Sparkline, BarChart, ProgressRing, MetricGauge | `New-PzSparkline`, `New-PzBarChart`, `New-PzProgressRing`/`Set-PzProgressRing`, `New-PzGauge`/`Set-PzGauge` (put them in a `ContentControl`'s `Content` or a panel's `Children`) |

`Get-PzElement $w` returns every `x:Name` as a hashtable. `Get-PzPalette -Hue -Scheme` returns the
colours as hex for anything outside WPF (a report, a console). The full reference and a showcase
are in `<kit>/packages/powershell/README.md` and `<kit>/packages/powershell/demo/Show-PrismDemo.ps1`;
read the demo when the usage of a style is not obvious.

Not available in this build: website sections, motion components, most dashboard widgets and
menus. Say so and build the equivalent from `PzSurface`, the type styles and the chart helpers.
