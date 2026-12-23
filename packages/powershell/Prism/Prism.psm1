#requires -Version 5.1
<#
  Prism for PowerShell: the Prism design kit as a WPF theme for PowerShell GUIs.

  One number, the hue, sets every colour. Get-PzPalette turns the kit's OKLCH tokens
  (packages/tokens/tokens.css) into sRGB the same way a browser does, so a PowerShell window and
  a Prism web page with the same hue show the same colours. The control styles live in
  Prism.Styles.xaml and read every colour through DynamicResource, so Set-PzTheme re-themes a
  window, or any part of one, while it is open.

  The palette functions run anywhere PowerShell runs. The WPF functions need Windows, with
  Windows PowerShell 5.1 or PowerShell 7 (both start in STA mode, which WPF requires).
#>

Set-StrictMode -Version 2.0

$script:ModuleRoot = $PSScriptRoot
$script:StylesPath = Join-Path $PSScriptRoot 'Prism.Styles.xaml'
$script:WpfLoaded = $false

# ---------------------------------------------------------------------------------------------
# Tokens. Each entry is the light and dark value of a --pz-* custom property in tokens.css:
# lightness (percent), chroma, and a hue source. 'h' is the scope hue, 's' the spark hue
# (hue + 180), a number is a fixed hue. Keep this table in step with tokens.css.
# ---------------------------------------------------------------------------------------------
$script:Tokens = [ordered]@{
  Sunken    = @{ Light = @(93.8, 0.014, 'h'); Dark = @(13, 0.018, 'h') }
  Ground    = @{ Light = @(97.2, 0.008, 'h'); Dark = @(16, 0.02, 'h') }
  Surface   = @{ Light = @(99.7, 0.002, 'h'); Dark = @(20.5, 0.024, 'h') }
  Raised    = @{ Light = @(100, 0, 'h'); Dark = @(29, 0.032, 'h') }
  Line      = @{ Light = @(90, 0.016, 'h'); Dark = @(30.5, 0.028, 'h') }
  LineStrong = @{ Light = @(64, 0.045, 'h'); Dark = @(54, 0.045, 'h') }
  Ink       = @{ Light = @(21, 0.045, 'h'); Dark = @(96, 0.01, 'h') }
  InkSoft   = @{ Light = @(46, 0.04, 'h'); Dark = @(75, 0.03, 'h') }
  Primary   = @{ Light = @(50, 0.21, 'h'); Dark = @(74, 0.15, 'h') }
  OnPrimary = @{ Light = @(99, 0.01, 'h'); Dark = @(17, 0.05, 'h') }
  Selected  = @{ Light = @(93, 0.045, 'h'); Dark = @(31, 0.08, 'h') }
  OnSelected = @{ Light = @(39, 0.17, 'h'); Dark = @(91, 0.06, 'h') }
  Spark     = @{ Light = @(88, 0.16, 's'); Dark = @(80, 0.14, 's') }
  OnSpark   = @{ Light = @(24, 0.07, 's'); Dark = @(18, 0.06, 's') }
  Knob      = @{ Light = @(100, 0, 'h'); Dark = @(96, 0.01, 'h') }
  Danger    = @{ Light = @(51, 0.2, 25); Dark = @(74, 0.16, 25) }
  OnDanger  = @{ Light = @(99, 0.01, 25); Dark = @(17, 0.05, 25) }
  Ok        = @{ Light = @(54, 0.15, 152); Dark = @(78, 0.16, 152) }
  Warn      = @{ Light = @(63, 0.16, 68); Dark = @(83, 0.15, 80) }
}

# Tints the stylesheet makes with color-mix(in oklab, <token> N%, <base>).
$script:Mixes = [ordered]@{
  PrimarySoft = @('Primary', 0.16, 'Surface')
  DangerSoft  = @('Danger', 0.16, 'Surface')
  OkSoft      = @('Ok', 0.16, 'Surface')
  WarnSoft    = @('Warn', 0.16, 'Surface')
}

$script:Radii = @{ Container = 20; Control = 12; Pill = 999 }

function ConvertFrom-PzOklch {
  <#
  .SYNOPSIS
    Converts an OKLCH colour to an sRGB hex string, clipping out-of-gamut channels as browsers do.
  .PARAMETER Lightness
    Lightness in percent (0 to 100), as written in tokens.css.
  .PARAMETER Chroma
    Chroma, usually 0 to 0.4.
  .PARAMETER Hue
    Hue angle in degrees. Any value; it wraps.
  .PARAMETER Alpha
    Opacity from 0 to 1. Below 1 the result is #AARRGGBB, which WPF reads directly.
  .EXAMPLE
    ConvertFrom-PzOklch 50 0.21 265   # '#2653D8', the default light primary
  #>
  [CmdletBinding()]
  [OutputType([string])]
  param(
    [Parameter(Mandatory, Position = 0)][double]$Lightness,
    [Parameter(Mandatory, Position = 1)][double]$Chroma,
    [Parameter(Mandatory, Position = 2)][double]$Hue,
    [Parameter(Position = 3)][ValidateRange(0, 1)][double]$Alpha = 1
  )
  $rgb = ConvertTo-PzSrgbBytes $Lightness $Chroma $Hue
  if ($Alpha -lt 1) {
    $a = [int][math]::Round($Alpha * 255)
    return ('#{0:X2}{1:X2}{2:X2}{3:X2}' -f $a, $rgb[0], $rgb[1], $rgb[2])
  }
  return ('#{0:X2}{1:X2}{2:X2}' -f $rgb[0], $rgb[1], $rgb[2])
}

function ConvertTo-PzSrgbBytes([double]$L, [double]$C, [double]$H) {
  $L = $L / 100
  $hr = $H * [math]::PI / 180
  $a = $C * [math]::Cos($hr)
  $b = $C * [math]::Sin($hr)
  $l_ = $L + 0.3963377774 * $a + 0.2158037573 * $b
  $m_ = $L - 0.1055613458 * $a - 0.0638541728 * $b
  $s_ = $L - 0.0894841775 * $a - 1.2914855480 * $b
  $l = $l_ * $l_ * $l_
  $m = $m_ * $m_ * $m_
  $s = $s_ * $s_ * $s_
  $lin = @(
    (4.0767416621 * $l - 3.3077115913 * $m + 0.2309699292 * $s),
    (-1.2684380046 * $l + 2.6097574011 * $m - 0.3413193965 * $s),
    (-0.0041960863 * $l - 0.7034186147 * $m + 1.7076147010 * $s)
  )
  foreach ($x in $lin) {
    $x = [math]::Min(1, [math]::Max(0, $x))
    if ($x -le 0.0031308) { $v = 12.92 * $x } else { $v = 1.055 * [math]::Pow($x, 1 / 2.4) - 0.055 }
    [int][math]::Round(255 * $v)
  }
}

function Resolve-PzHue([object]$Source, [double]$Hue) {
  if ($Source -eq 'h') { return $Hue }
  if ($Source -eq 's') { return $Hue + 180 }
  return [double]$Source
}

function Merge-PzOklch([double[]]$A, [double]$Weight, [double[]]$B) {
  # color-mix(in oklab, A Weight, B): a straight line between the two colours, so a tint keeps its
  # hue. Takes and returns lightness, chroma and hue.
  $rad = [math]::PI / 180
  $rest = 1 - $Weight
  $x = $A[1] * [math]::Cos($A[2] * $rad) * $Weight + $B[1] * [math]::Cos($B[2] * $rad) * $rest
  $y = $A[1] * [math]::Sin($A[2] * $rad) * $Weight + $B[1] * [math]::Sin($B[2] * $rad) * $rest
  return @(
    ($A[0] * $Weight + $B[0] * $rest),
    [math]::Sqrt($x * $x + $y * $y),
    ([math]::Atan2($y, $x) / $rad)
  )
}

function Get-PzSystemScheme {
  # Windows: HKCU AppsUseLightTheme is 0 in dark mode. Anywhere else, light.
  try {
    $v = Get-ItemPropertyValue -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize' -Name AppsUseLightTheme -ErrorAction Stop
    if ($v -eq 0) { return 'Dark' }
  } catch { }
  return 'Light'
}

function Get-PzPalette {
  <#
  .SYNOPSIS
    Returns the Prism palette for a hue and scheme as an ordered table of hex colours.
  .DESCRIPTION
    The same tokens as tokens.css, by name without the --pz- prefix: Ground, Surface, Sunken,
    Raised, Line, LineStrong, Ink, InkSoft, Primary, OnPrimary, Selected, OnSelected, Spark,
    OnSpark, Knob, Danger, OnDanger, Ok, Warn, plus the tints the stylesheet mixes (PrimarySoft,
    DangerSoft, OkSoft, WarnSoft) and the
    translucent Highlight, Shadow and ShadowSm colours. Translucent values are #AARRGGBB.
  .PARAMETER Hue
    OKLCH hue, 0 to 360: about 25 red, 55 orange, 90 yellow, 145 green, 195 teal, 250 blue,
    265 indigo (the default), 300 purple, 350 pink.
  .PARAMETER Scheme
    Light, Dark, or System (follows the Windows app theme).
  .EXAMPLE
    (Get-PzPalette -Hue 200 -Scheme Dark).Primary
  #>
  [CmdletBinding()]
  param(
    [ValidateRange(0, 360)][double]$Hue = 265,
    [ValidateSet('Light', 'Dark', 'System')][string]$Scheme = 'Light'
  )
  if ($Scheme -eq 'System') { $Scheme = Get-PzSystemScheme }
  $lch = @{}
  $out = [ordered]@{}
  foreach ($name in $script:Tokens.Keys) {
    $t = $script:Tokens[$name][$Scheme]
    $c = @([double]$t[0], [double]$t[1], (Resolve-PzHue $t[2] $Hue))
    $lch[$name] = $c
    $out[$name] = ConvertFrom-PzOklch $c[0] $c[1] $c[2]
  }
  foreach ($name in $script:Mixes.Keys) {
    $m = $script:Mixes[$name]
    $c = Merge-PzOklch $lch[$m[0]] $m[1] $lch[$m[2]]
    $out[$name] = ConvertFrom-PzOklch $c[0] $c[1] $c[2]
  }
  if ($Scheme -eq 'Light') {
    $out['Highlight'] = ConvertFrom-PzOklch 100 0 0 0.9
    $out['Shadow'] = ConvertFrom-PzOklch 28 0.07 $Hue 0.4
    $out['ShadowSm'] = ConvertFrom-PzOklch 28 0.07 $Hue 0.3
  } else {
    $out['Highlight'] = ConvertFrom-PzOklch 100 0 0 0.06
    $out['Shadow'] = ConvertFrom-PzOklch 0 0 0 0.85
    $out['ShadowSm'] = ConvertFrom-PzOklch 0 0 0 0.7
  }
  $out['Scheme'] = $Scheme
  $out['Hue'] = $Hue
  return $out
}

# ---------------------------------------------------------------------------------------------
# WPF
# ---------------------------------------------------------------------------------------------

function Initialize-PzWpf {
  if ($script:WpfLoaded) { return }
  if ($PSVersionTable.PSEdition -eq 'Core' -and -not $IsWindows) {
    throw 'Prism WPF windows need Windows. Get-PzPalette and ConvertFrom-PzOklch work on any platform.'
  }
  Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase, System.Xaml
  if ([System.Threading.Thread]::CurrentThread.ApartmentState -ne 'STA') {
    throw 'WPF needs a single-threaded apartment. Start PowerShell with -STA (pwsh and powershell.exe do by default).'
  }
  $script:WpfLoaded = $true
}

function ConvertTo-PzColor([string]$Hex) {
  return [System.Windows.Media.ColorConverter]::ConvertFromString($Hex)
}

function New-PzBrush([string]$Hex) {
  $b = New-Object System.Windows.Media.SolidColorBrush (ConvertTo-PzColor $Hex)
  $b.Freeze()
  return $b
}

function Get-PzStyles {
  # A fresh copy per window: a WPF resource dictionary can't be shared across owners safely.
  $xaml = [System.IO.File]::ReadAllText($script:StylesPath)
  return [System.Windows.Markup.XamlReader]::Parse($xaml)
}

function Set-PzTheme {
  <#
  .SYNOPSIS
    Applies a Prism hue and scheme to a window or to any element inside one.
  .DESCRIPTION
    Writes the palette into the element's own Resources as brushes named Pz<Token>Brush
    (PzPrimaryBrush, PzInkSoftBrush, ...), colours named Pz<Token>Color, and the shadow effects
    PzShadow and PzShadowSm. Prism styles read them through DynamicResource, so the change shows
    at once. Theming an inner element gives that part of the window its own hue, the way a nested
    PrismScope does on the web.
  .PARAMETER Transition
    On a window made by New-PzWindow, opens the new theme as a growing circle over the old one,
    as the web showcase does. Skipped when motion is off (see Set-PzMotion).
  .PARAMETER From
    Where the circle starts: the control that was pressed, or a point in the window. Defaults to
    the centre.
  .EXAMPLE
    Set-PzTheme -Target $window -Hue 200 -Scheme Dark
  .EXAMPLE
    $ui.DarkButton.Add_Click({ Set-PzTheme -Target $window -Scheme Dark -Transition -From $ui.DarkButton })
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][System.Windows.FrameworkElement]$Target,
    [ValidateRange(0, 360)][double]$Hue = 265,
    [ValidateSet('Light', 'Dark', 'System')][string]$Scheme = 'System',
    [switch]$Transition,
    [object]$From
  )
  Initialize-PzWpf
  $p = Get-PzPalette -Hue $Hue -Scheme $Scheme
  $iris = $null
  if ($Transition -and $Target -is [System.Windows.Window] -and (Test-PzMotion)) {
    $iris = Start-PzThemeTransition $Target $From
  }
  $r = $Target.Resources
  foreach ($k in @($p.Keys)) {
    if ($k -eq 'Scheme' -or $k -eq 'Hue') { continue }
    $r["Pz${k}Brush"] = New-PzBrush $p[$k]
    $r["Pz${k}Color"] = ConvertTo-PzColor $p[$k]
  }
  # --pz-shadow and --pz-shadow-sm as WPF drop shadows. The shadow colour's alpha becomes Opacity.
  $shadow = New-Object System.Windows.Media.Effects.DropShadowEffect
  $c = ConvertTo-PzColor $p['Shadow']
  $shadow.Color = [System.Windows.Media.Color]::FromRgb($c.R, $c.G, $c.B)
  # CSS draws it with a -30px spread, which WPF lacks; a softer, smaller blur reads the same.
  $shadow.Opacity = 0.55 * $c.A / 255
  $shadow.BlurRadius = 36; $shadow.ShadowDepth = 12; $shadow.Direction = 270
  $shadow.Freeze()
  $r['PzShadow'] = $shadow
  $sm = New-Object System.Windows.Media.Effects.DropShadowEffect
  $c = ConvertTo-PzColor $p['ShadowSm']
  $sm.Color = [System.Windows.Media.Color]::FromRgb($c.R, $c.G, $c.B)
  $sm.Opacity = 0.7 * $c.A / 255
  $sm.BlurRadius = 12; $sm.ShadowDepth = 4; $sm.Direction = 270
  $sm.Freeze()
  $r['PzShadowSm'] = $sm
  $r['PzHue'] = $Hue
  $r['PzScheme'] = $p['Scheme']
  if ($Target -is [System.Windows.Window]) {
    Set-PzTitleBar -Window $Target -Dark:($p['Scheme'] -eq 'Dark')
  }
  Complete-PzThemeTransition $iris
}

function Get-PzTheme {
  <#
  .SYNOPSIS
    Returns the hue and scheme last applied to an element with Set-PzTheme (or inherited from above it).
  #>
  [CmdletBinding()]
  param([Parameter(Mandatory)][System.Windows.FrameworkElement]$Target)
  [pscustomobject]@{ Hue = $Target.TryFindResource('PzHue'); Scheme = $Target.TryFindResource('PzScheme') }
}

function Set-PzTitleBar {
  # Ask Windows 10 1809+ / 11 for a dark title bar (DWMWA_USE_IMMERSIVE_DARK_MODE). Best effort.
  param([System.Windows.Window]$Window, [switch]$Dark)
  if (-not ('PzNative.Dwm' -as [type])) {
    try {
      Add-Type -Namespace PzNative -Name Dwm -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("dwmapi.dll")]
public static extern int DwmSetWindowAttribute(System.IntPtr hwnd, int attr, ref int value, int size);
'@ -ErrorAction Stop
    } catch { return }
  }
  $apply = {
    param($w, $on)
    $hwnd = (New-Object System.Windows.Interop.WindowInteropHelper $w).Handle
    if ($hwnd -eq [IntPtr]::Zero) { return }
    $v = [int]$on
    [void][PzNative.Dwm]::DwmSetWindowAttribute($hwnd, 20, [ref]$v, 4)
    [void][PzNative.Dwm]::DwmSetWindowAttribute($hwnd, 19, [ref]$v, 4)
  }.GetNewClosure()
  $hwnd = (New-Object System.Windows.Interop.WindowInteropHelper $Window).Handle
  if ($hwnd -ne [IntPtr]::Zero) { & $apply $Window ([bool]$Dark) }
  else { $on = [bool]$Dark; $Window.Add_SourceInitialized({ & $apply $Window $on }.GetNewClosure()) }
}

function ConvertFrom-PzXaml {
  <#
  .SYNOPSIS
    Parses a XAML fragment that uses Prism styles and returns the element.
  .DESCRIPTION
    The default WPF namespace and x: are added for you when the root element has no xmlns, so a
    fragment can be written as plain markup.
  #>
  [CmdletBinding()]
  param([Parameter(Mandatory, ValueFromPipeline)][string]$Xaml)
  Initialize-PzWpf
  $x = $Xaml.Trim()
  if ($x -notmatch '^<[^>]*\sxmlns=') {
    $x = $x -replace '^<([\w\.:]+)', '<$1 xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"'
  }
  return [System.Windows.Markup.XamlReader]::Parse($x)
}

function New-PzWindow {
  <#
  .SYNOPSIS
    Creates a Prism-themed WPF window.
  .DESCRIPTION
    Loads the Prism styles, applies the hue and scheme, paints the window with --pz-ground and
    places the content in a host that also carries toasts (Show-PzToast). Content can be a XAML
    string (see ConvertFrom-PzXaml) or a WPF element. Named elements (x:Name) are found with
    $window.FindName('name') or Get-PzElement.
  .EXAMPLE
    $w = New-PzWindow -Title 'Backup' -Hue 200 -Content '<StackPanel Margin="24"><Button Content="Run"/></StackPanel>'
    $w.ShowDialog() | Out-Null
  #>
  [CmdletBinding()]
  param(
    [string]$Title = 'Prism',
    [Parameter(Mandatory)][object]$Content,
    [ValidateRange(0, 360)][double]$Hue = 265,
    [ValidateSet('Light', 'Dark', 'System')][string]$Scheme = 'System',
    [double]$Width = 960,
    [double]$Height = 720,
    [string]$FontFamily
  )
  Initialize-PzWpf
  $w = New-Object System.Windows.Window
  $w.Title = $Title
  $w.Width = $Width
  $w.Height = $Height
  $w.WindowStartupLocation = 'CenterScreen'
  # A window made in code has no namescope; give it one so FindName and RegisterName work.
  [System.Windows.NameScope]::SetNameScope($w, (New-Object System.Windows.NameScope))
  $w.Resources.MergedDictionaries.Add((Get-PzStyles))
  if ($FontFamily) {
    $ff = New-Object System.Windows.Media.FontFamily $FontFamily
    $w.Resources['PzFontBody'] = $ff
    $w.Resources['PzFontDisplay'] = $ff
  }
  Set-PzTheme -Target $w -Hue $Hue -Scheme $Scheme
  $w.SetResourceReference([System.Windows.Controls.Control]::BackgroundProperty, 'PzGroundBrush')
  $w.SetResourceReference([System.Windows.Controls.Control]::ForegroundProperty, 'PzInkBrush')
  $w.SetResourceReference([System.Windows.Controls.Control]::FontFamilyProperty, 'PzFontBody')
  $w.FontSize = 15
  [System.Windows.Media.TextOptions]::SetTextFormattingMode($w, 'Display')

  if ($Content -is [string]) { $Content = ConvertFrom-PzXaml $Content }
  $host_ = New-Object System.Windows.Controls.Grid
  [void]$host_.Children.Add($Content)
  $toasts = New-Object System.Windows.Controls.StackPanel
  $toasts.Name = 'PzToastHost'
  $toasts.VerticalAlignment = 'Bottom'
  $toasts.HorizontalAlignment = 'Right'
  $toasts.Margin = '24'
  [System.Windows.Controls.Panel]::SetZIndex($toasts, 100)
  [void]$host_.Children.Add($toasts)
  $w.Content = $host_
  # Names inside parsed XAML live in its own namescope; register them on the window so
  # FindName works from the window.
  Register-PzNames -Root $Content -Window $w
  $w.RegisterName('PzToastHost', $toasts)
  return $w
}

function Register-PzNames($Root, $Window) {
  $queue = New-Object System.Collections.Queue
  $queue.Enqueue($Root)
  while ($queue.Count) {
    $el = $queue.Dequeue()
    if ($el -is [System.Windows.FrameworkElement] -and $el.Name) {
      if ($null -eq $Window.FindName($el.Name)) { $Window.RegisterName($el.Name, $el) }
    }
    if ($el -is [System.Windows.DependencyObject]) {
      foreach ($child in [System.Windows.LogicalTreeHelper]::GetChildren($el)) { $queue.Enqueue($child) }
    }
  }
}

function Get-PzElement {
  <#
  .SYNOPSIS
    Returns every named element in a Prism window as a hashtable, so handlers read $ui.SaveButton.
  #>
  [CmdletBinding()]
  param([Parameter(Mandatory)][System.Windows.FrameworkElement]$Root)
  $map = @{}
  $queue = New-Object System.Collections.Queue
  $queue.Enqueue($Root)
  while ($queue.Count) {
    $el = $queue.Dequeue()
    if ($el -is [System.Windows.FrameworkElement] -and $el.Name -and -not $map.ContainsKey($el.Name)) { $map[$el.Name] = $el }
    if ($el -is [System.Windows.DependencyObject]) {
      foreach ($child in [System.Windows.LogicalTreeHelper]::GetChildren($el)) { $queue.Enqueue($child) }
    }
  }
  return $map
}

function Show-PzToast {
  <#
  .SYNOPSIS
    Shows a short confirmation in the corner of a Prism window. It leaves by itself.
  .PARAMETER Tone
    neutral, primary, ok, warn or danger: the colour of the dot.
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][System.Windows.Window]$Window,
    [Parameter(Mandatory)][string]$Message,
    [ValidateSet('neutral', 'primary', 'ok', 'warn', 'danger')][string]$Tone = 'primary',
    [double]$Seconds = 4
  )
  $toastHost = $Window.FindName('PzToastHost')
  if (-not $toastHost) { throw 'Show-PzToast needs a window made by New-PzWindow.' }
  $t = New-Object System.Windows.Controls.ContentControl
  $t.Style = $Window.FindResource('PzToast')
  $t.Tag = $Tone
  $t.Content = $Message
  $t.Opacity = 0
  $t.RenderTransform = New-Object System.Windows.Media.TranslateTransform 0, 16
  [void]$toastHost.Children.Add($t)
  $motion = Test-PzMotion
  if (-not $motion) { $t.Opacity = 1; $t.RenderTransform.Y = 0 }
  # In on the spring, out on the ease: the kit's motion rule.
  if ($motion) {
    $spring = New-Object System.Windows.Media.Animation.BackEase
    $spring.Amplitude = 0.4; $spring.EasingMode = 'EaseOut'
    $in = New-Object System.Windows.Media.Animation.DoubleAnimation 16, 0, ([TimeSpan]::FromMilliseconds(450))
    $in.EasingFunction = $spring
    $t.RenderTransform.BeginAnimation([System.Windows.Media.TranslateTransform]::YProperty, $in)
    $t.BeginAnimation([System.Windows.UIElement]::OpacityProperty, (New-Object System.Windows.Media.Animation.DoubleAnimation 0, 1, ([TimeSpan]::FromMilliseconds(150))))
  }
  $timer = New-Object System.Windows.Threading.DispatcherTimer
  $timer.Interval = [TimeSpan]::FromSeconds($Seconds)
  $timer.Add_Tick({
      $timer.Stop()
      if (-not $motion) { $toastHost.Children.Remove($t); return }
      $out = New-Object System.Windows.Media.Animation.DoubleAnimation 1, 0, ([TimeSpan]::FromMilliseconds(150))
      $out.Add_Completed({ $toastHost.Children.Remove($t) }.GetNewClosure())
      $t.BeginAnimation([System.Windows.UIElement]::OpacityProperty, $out)
    }.GetNewClosure())
  $timer.Start()
}

function Show-PzDialog {
  <#
  .SYNOPSIS
    Asks for a decision in a Prism dialog. Returns $true for the confirm button, $false otherwise.
  .PARAMETER Tone
    primary or danger: the confirm button's variant. Use danger for something that can't be undone.
  #>
  [CmdletBinding()]
  param(
    [System.Windows.Window]$Owner,
    [Parameter(Mandatory)][string]$Title,
    [Parameter(Mandatory)][string]$Message,
    [string]$ConfirmText = 'OK',
    [string]$CancelText = 'Cancel',
    [ValidateSet('primary', 'danger')][string]$Tone = 'primary'
  )
  Initialize-PzWpf
  $hue = 265; $scheme = 'System'
  if ($Owner) { $th = Get-PzTheme $Owner; if ($null -ne $th.Hue) { $hue = $th.Hue; $scheme = $th.Scheme } }
  $esc = { param($s) [System.Security.SecurityElement]::Escape($s) }
  $xaml = @"
<ContentControl Style="{DynamicResource PzSurface}" Margin="28,20,28,40" MaxWidth="440">
  <StackPanel>
    <TextBlock Style="{DynamicResource PzH3}" Text="$(& $esc $Title)"/>
    <TextBlock Style="{DynamicResource PzBody}" Margin="0,8,0,24" Text="$(& $esc $Message)"/>
    <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
      <Button x:Name="PzCancel" Tag="quiet" IsCancel="True" Content="$(& $esc $CancelText)" Margin="0,0,10,0"/>
      <Button x:Name="PzConfirm" Tag="$Tone" IsDefault="True" Content="$(& $esc $ConfirmText)"/>
    </StackPanel>
  </StackPanel>
</ContentControl>
"@
  $d = New-PzWindow -Title $Title -Content $xaml -Hue $hue -Scheme $scheme -Width 480 -Height 260
  $d.SizeToContent = 'WidthAndHeight'
  $d.ResizeMode = 'NoResize'
  $d.WindowStyle = 'None'
  $d.AllowsTransparency = $true
  $d.Background = [System.Windows.Media.Brushes]::Transparent
  if ($Owner) { $d.Owner = $Owner; $d.WindowStartupLocation = 'CenterOwner' }
  $d.Add_MouseLeftButtonDown({ try { $d.DragMove() } catch { } }.GetNewClosure())
  $d.FindName('PzConfirm').Add_Click({ $d.DialogResult = $true }.GetNewClosure())
  return [bool]$d.ShowDialog()
}

# ---------------------------------------------------------------------------------------------
# Motion. The web kit's motion-live.css makes charts draw themselves, meters fill and lists
# arrive the first time they are seen, always playing *into* the finished state. These helpers do
# the same in WPF. Motion follows the Windows "Animation effects" setting unless Set-PzMotion
# overrides it, and with motion off every component simply appears finished.
# ---------------------------------------------------------------------------------------------

$script:MotionMode = 'System'

# A closure made with GetNewClosure() runs in a new dynamic module linked to the global scope, so it
# can't see this module's private functions. Closures that need one capture it first, like
# `$anim = ${function:New-PzAnimation}`, and call it with `& $anim`.

function Set-PzMotion {
  <#
  .SYNOPSIS
    Turns Prism's motion on or off for this session, or back to following Windows.
  .DESCRIPTION
    System (the default) follows Settings > Accessibility > Visual effects > Animation effects.
    On and Off override it for the helpers (charts, rings, gauges, entrances, theme changes). The
    control styles' own motion (meter fill, button glint, rows arriving) always follows Windows.
  #>
  [CmdletBinding()]
  param([Parameter(Mandatory)][ValidateSet('System', 'On', 'Off')][string]$Mode)
  $script:MotionMode = $Mode
}

function Test-PzMotion {
  <#
  .SYNOPSIS
    True when Prism animates: Set-PzMotion On, or System with Windows animations turned on.
  #>
  [CmdletBinding()]
  [OutputType([bool])]
  param()
  if ($script:MotionMode -eq 'On') { return $true }
  if ($script:MotionMode -eq 'Off') { return $false }
  try { Initialize-PzWpf; return [bool][System.Windows.SystemParameters]::ClientAreaAnimation } catch { return $false }
}

function New-PzEase([ValidateSet('Out', 'Spring')][string]$Kind = 'Out') {
  if ($Kind -eq 'Spring') {
    $e = New-Object System.Windows.Media.Animation.BackEase
    $e.Amplitude = 0.4
  } else {
    $e = New-Object System.Windows.Media.Animation.QuarticEase
  }
  $e.EasingMode = 'EaseOut'
  $e.Freeze()
  return $e
}

function New-PzAnimation([double]$From = [double]::NaN, [double]$To, [double]$Seconds, [double]$DelaySeconds = 0, [string]$Ease = 'Out') {
  $a = New-Object System.Windows.Media.Animation.DoubleAnimation
  if (-not [double]::IsNaN($From)) { $a.From = $From }
  $a.To = $To
  $a.Duration = New-Object System.Windows.Duration ([TimeSpan]::FromSeconds($Seconds))
  $a.BeginTime = [TimeSpan]::FromSeconds($DelaySeconds)
  $a.EasingFunction = New-PzEase $Ease
  return $a
}

function Register-PzFirstShow([System.Windows.FrameworkElement]$Element, [scriptblock]$Action) {
  # Runs $Action once, the first time the element is loaded into a visible window. Loaded fires
  # again whenever a tab brings it back; the flag keeps the entrance to the first time, as on the web.
  $state = @{ Done = $false }
  $handler = {
    if ($state.Done) { return }
    $state.Done = $true
    & $Action
  }.GetNewClosure()
  if ($Element.IsLoaded) { & $handler } else { $Element.Add_Loaded($handler) }
}

function Add-PzEntrance {
  <#
  .SYNOPSIS
    Makes the children of a panel (or the items of a list) rise into place one after another the
    first time they are shown. The WPF counterpart of the kit's list arrivals.
  .PARAMETER Element
    A Panel (StackPanel, WrapPanel, UniformGrid, Grid) or an ItemsControl (ListBox, ItemsControl).
  .PARAMETER Stagger
    Milliseconds between one child and the next. 60 matches the web kit.
  .EXAMPLE
    Add-PzEntrance $ui.ServiceList
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory, Position = 0)][System.Windows.FrameworkElement]$Element,
    [int]$Stagger = 60,
    [double]$Distance = 14
  )
  Initialize-PzWpf
  if (-not (Test-PzMotion)) { return }
  # Hide the children now, so they don't flash finished before the entrance starts.
  $children = { param($e)
    if ($e -is [System.Windows.Controls.Panel]) { return @($e.Children) }
    if ($e -is [System.Windows.Controls.ItemsControl]) {
      $out = @()
      for ($i = 0; $i -lt $e.Items.Count; $i++) {
        $c = $e.ItemContainerGenerator.ContainerFromIndex($i)
        if ($c) { $out += $c }
      }
      return $out
    }
    return @()
  }
  $Element.Opacity = 0
  $anim = ${function:New-PzAnimation}
  $play = {
    $Element.Opacity = 1
    $i = 0
    foreach ($child in (& $children $Element)) {
      if ($child -isnot [System.Windows.UIElement]) { continue }
      $move = New-Object System.Windows.Media.TranslateTransform 0, $Distance
      if ($child.RenderTransform -eq $null -or $child.RenderTransform.Value.IsIdentity) { $child.RenderTransform = $move } else { $move = $null }
      $delay = [math]::Min($i, 12) * $Stagger / 1000
      $child.Opacity = 0
      $child.BeginAnimation([System.Windows.UIElement]::OpacityProperty, (& $anim -From 0 -To 1 -Seconds 0.6 -DelaySeconds $delay))
      if ($move) { $move.BeginAnimation([System.Windows.Media.TranslateTransform]::YProperty, (& $anim -From $Distance -To 0 -Seconds 0.6 -DelaySeconds $delay)) }
      $i++
    }
  }.GetNewClosure()
  # Items controls make their containers during layout, so wait for that before playing.
  $start = {
    $null = $Element.Dispatcher.BeginInvoke([System.Windows.Threading.DispatcherPriority]::Loaded, [Action]$play)
  }.GetNewClosure()
  Register-PzFirstShow $Element $start
}

function Start-PzThemeTransition([System.Windows.Window]$Window, $From) {
  # Freezes a picture of the window in its old colours, lays it on top, and opens a growing circle
  # in it from $From (an element or a point), so the new theme spreads out from the control that was
  # pressed. The web kit does the same with a view transition (lib/iris.ts).
  $root = $Window.Content
  if ($root -isnot [System.Windows.Controls.Grid] -or $root.ActualWidth -le 0) { return $null }
  $w = $root.ActualWidth; $h = $root.ActualHeight
  $dpiX = 96; $dpiY = 96
  try { $d = [System.Windows.Media.VisualTreeHelper]::GetDpi($root); $dpiX = $d.PixelsPerInchX; $dpiY = $d.PixelsPerInchY } catch { }
  $bmp = New-Object System.Windows.Media.Imaging.RenderTargetBitmap ([int][math]::Ceiling($w * $dpiX / 96)), ([int][math]::Ceiling($h * $dpiY / 96)), $dpiX, $dpiY, ([System.Windows.Media.PixelFormats]::Pbgra32)
  $dv = New-Object System.Windows.Media.DrawingVisual
  $ctx = $dv.RenderOpen()
  $rect = New-Object System.Windows.Rect 0, 0, $w, $h
  $ctx.DrawRectangle($Window.Background, $null, $rect)
  $ctx.DrawRectangle((New-Object System.Windows.Media.VisualBrush $root), $null, $rect)
  $ctx.Close()
  $bmp.Render($dv)
  $bmp.Freeze()

  $center = New-Object System.Windows.Point ($w / 2), ($h / 2)
  if ($From -is [System.Windows.Point]) { $center = $From }
  elseif ($From -is [System.Windows.UIElement] -and $From.IsVisible) {
    $center = $From.TranslatePoint((New-Object System.Windows.Point ($From.RenderSize.Width / 2), ($From.RenderSize.Height / 2)), $root)
  }
  $reach = 0
  foreach ($corner in @(@(0, 0), @($w, 0), @(0, $h), @($w, $h))) {
    $reach = [math]::Max($reach, [math]::Sqrt([math]::Pow($corner[0] - $center.X, 2) + [math]::Pow($corner[1] - $center.Y, 2)))
  }
  $hole = New-Object System.Windows.Media.EllipseGeometry $center, 0, 0
  $clip = New-Object System.Windows.Media.CombinedGeometry ([System.Windows.Media.GeometryCombineMode]::Exclude), (New-Object System.Windows.Media.RectangleGeometry $rect), $hole
  $img = New-Object System.Windows.Controls.Image
  $img.Source = $bmp
  $img.Stretch = 'Fill'
  $img.IsHitTestVisible = $false
  $img.Clip = $clip
  if ($root.RowDefinitions.Count) { [System.Windows.Controls.Grid]::SetRowSpan($img, $root.RowDefinitions.Count) }
  if ($root.ColumnDefinitions.Count) { [System.Windows.Controls.Grid]::SetColumnSpan($img, $root.ColumnDefinitions.Count) }
  [System.Windows.Controls.Panel]::SetZIndex($img, 1000)
  [void]$root.Children.Add($img)
  return @{ Image = $img; Hole = $hole; Reach = $reach; Root = $root }
}

function Complete-PzThemeTransition($t) {
  if (-not $t) { return }
  $grow = New-PzAnimation -From 0 -To $t.Reach -Seconds 0.65
  $grow.Add_Completed({ $t.Root.Children.Remove($t.Image) }.GetNewClosure())
  $t.Hole.BeginAnimation([System.Windows.Media.EllipseGeometry]::RadiusXProperty, $grow)
  $t.Hole.BeginAnimation([System.Windows.Media.EllipseGeometry]::RadiusYProperty, (New-PzAnimation -From 0 -To $t.Reach -Seconds 0.65))
}

# ---------------------------------------------------------------------------------------------
# Drawn components: charts and gauges are built in code so they can take data. Their brushes are
# resource references, so they follow Set-PzTheme like everything else.
# ---------------------------------------------------------------------------------------------

function Set-PzBrushRef($Element, $Property, [string]$Token) {
  $Element.SetResourceReference($Property, "Pz${Token}Brush")
}

function New-PzSparkline {
  <#
  .SYNOPSIS
    A small line chart of recent values, drawn in --pz-primary with a soft fill and a dot on the
    latest value. With motion on, the line draws itself left to right and the dot pops in.
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][double[]]$Values,
    [double]$Width = 160,
    [double]$Height = 40,
    [ValidateSet('Primary', 'Spark', 'Ok', 'Warn', 'Danger')][string]$Tone = 'Primary'
  )
  Initialize-PzWpf
  $min = ($Values | Measure-Object -Minimum).Minimum
  $max = ($Values | Measure-Object -Maximum).Maximum
  $span = [math]::Max($max - $min, 1e-9)
  $pad = 5
  $pts = New-Object System.Windows.Media.PointCollection
  for ($i = 0; $i -lt $Values.Count; $i++) {
    $x = if ($Values.Count -gt 1) { $pad + $i * ($Width - 2 * $pad) / ($Values.Count - 1) } else { $Width / 2 }
    $y = $pad + ($Height - 2 * $pad) * (1 - ($Values[$i] - $min) / $span)
    $pts.Add((New-Object System.Windows.Point $x, $y))
  }
  $c = New-Object System.Windows.Controls.Canvas
  $c.Width = $Width; $c.Height = $Height
  $plot = New-Object System.Windows.Controls.Canvas
  $plot.Width = $Width; $plot.Height = $Height
  $fill = New-Object System.Windows.Shapes.Polygon
  $fp = New-Object System.Windows.Media.PointCollection
  $firstPt = $pts[0]
  $last = $pts[$pts.Count - 1]
  $fp.Add((New-Object System.Windows.Point $firstPt.X, $Height))
  foreach ($p in $pts) { $fp.Add($p) }
  $fp.Add((New-Object System.Windows.Point $last.X, $Height))
  $fill.Points = $fp
  $fill.Opacity = 0.16
  Set-PzBrushRef $fill ([System.Windows.Shapes.Shape]::FillProperty) $Tone
  $line = New-Object System.Windows.Shapes.Polyline
  $line.Points = $pts
  $line.StrokeThickness = 2
  $line.StrokeLineJoin = 'Round'
  $line.StrokeStartLineCap = 'Round'; $line.StrokeEndLineCap = 'Round'
  Set-PzBrushRef $line ([System.Windows.Shapes.Shape]::StrokeProperty) $Tone
  [void]$plot.Children.Add($fill)
  [void]$plot.Children.Add($line)
  [void]$c.Children.Add($plot)

  $dot = New-Object System.Windows.Shapes.Ellipse
  $dot.Width = 9; $dot.Height = 9
  $dot.StrokeThickness = 2
  Set-PzBrushRef $dot ([System.Windows.Shapes.Shape]::FillProperty) $Tone
  Set-PzBrushRef $dot ([System.Windows.Shapes.Shape]::StrokeProperty) 'Surface'
  [System.Windows.Controls.Canvas]::SetLeft($dot, $last.X - 4.5)
  [System.Windows.Controls.Canvas]::SetTop($dot, $last.Y - 4.5)
  $dot.RenderTransformOrigin = '0.5,0.5'
  [void]$c.Children.Add($dot)

  if (Test-PzMotion) {
    # pz-draw-across: a clip opens from the left. The margins leave room for the stroke and caps.
    $reveal = New-Object System.Windows.Media.RectangleGeometry (New-Object System.Windows.Rect -4, -4, 0, ($Height + 8))
    $plot.Clip = $reveal
    $pop = New-Object System.Windows.Media.ScaleTransform 0, 0
    $dot.RenderTransform = $pop
    $anim = ${function:New-PzAnimation}
    $ease = ${function:New-PzEase}
    Register-PzFirstShow $c {
      $open = New-Object System.Windows.Media.Animation.RectAnimation
      $open.From = New-Object System.Windows.Rect -4, -4, 0, ($Height + 8)
      $open.To = New-Object System.Windows.Rect -4, -4, ($Width + 8), ($Height + 8)
      $open.Duration = New-Object System.Windows.Duration ([TimeSpan]::FromSeconds(1.3))
      $open.EasingFunction = & $ease Out
      $open.Add_Completed({ $plot.Clip = $null }.GetNewClosure())
      $reveal.BeginAnimation([System.Windows.Media.RectangleGeometry]::RectProperty, $open)
      # pz-pop-in: the latest value lands as the line reaches it.
      $pop.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleXProperty, (& $anim -From 0 -To 1 -Seconds 0.5 -DelaySeconds 0.9 -Ease Spring))
      $pop.BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleYProperty, (& $anim -From 0 -To 1 -Seconds 0.5 -DelaySeconds 0.9 -Ease Spring))
    }.GetNewClosure()
  }
  return $c
}

function New-PzBarChart {
  <#
  .SYNOPSIS
    A vertical bar chart with labels. The highlighted bar (one at most) takes the spark colour.
    With motion on, the bars grow up from the baseline one after another.
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][double[]]$Values,
    [string[]]$Labels,
    [int]$Highlight = -1,
    [double]$Height = 160
  )
  Initialize-PzWpf
  $max = [math]::Max(($Values | Measure-Object -Maximum).Maximum, 1e-9)
  $g = New-Object System.Windows.Controls.Grid
  $g.Height = $Height
  $r0 = New-Object System.Windows.Controls.RowDefinition
  $r0.Height = New-Object System.Windows.GridLength 1, ([System.Windows.GridUnitType]::Star)
  $r1 = New-Object System.Windows.Controls.RowDefinition
  $r1.Height = [System.Windows.GridLength]::Auto
  $g.RowDefinitions.Add($r0)
  $g.RowDefinitions.Add($r1)
  $motion = Test-PzMotion
  $grows = @()
  for ($i = 0; $i -lt $Values.Count; $i++) {
    $g.ColumnDefinitions.Add((New-Object System.Windows.Controls.ColumnDefinition))
    $bar = New-Object System.Windows.Controls.Border
    $bar.CornerRadius = '8,8,4,4'
    $bar.Margin = '4,0'
    $bar.VerticalAlignment = 'Bottom'
    $bar.Height = [math]::Max(4, ($Height - 28) * $Values[$i] / $max)
    $bar.ToolTip = if ($Labels) { "$($Labels[$i]): $($Values[$i])" } else { "$($Values[$i])" }
    if ($i -eq $Highlight) { Set-PzBrushRef $bar ([System.Windows.Controls.Border]::BackgroundProperty) 'Spark' }
    else { Set-PzBrushRef $bar ([System.Windows.Controls.Border]::BackgroundProperty) 'Primary' }
    if ($motion) {
      $bar.RenderTransformOrigin = '0.5,1'
      $grow = New-Object System.Windows.Media.ScaleTransform 1, 0
      $bar.RenderTransform = $grow
      $grows += $grow
    }
    [System.Windows.Controls.Grid]::SetColumn($bar, $i)
    [void]$g.Children.Add($bar)
    if ($Labels) {
      $t = New-Object System.Windows.Controls.TextBlock
      $t.Text = $Labels[$i]
      $t.HorizontalAlignment = 'Center'
      $t.Margin = '0,8,0,0'
      $t.FontSize = 12
      Set-PzBrushRef $t ([System.Windows.Controls.TextBlock]::ForegroundProperty) 'InkSoft'
      [System.Windows.Controls.Grid]::SetColumn($t, $i)
      [System.Windows.Controls.Grid]::SetRow($t, 1)
      [void]$g.Children.Add($t)
    }
  }
  if ($motion) {
    # pz-grow-up on the spring, 60 ms apart and never more than 360 ms behind the first.
    $anim = ${function:New-PzAnimation}
    Register-PzFirstShow $g {
      for ($i = 0; $i -lt $grows.Count; $i++) {
        $grows[$i].BeginAnimation([System.Windows.Media.ScaleTransform]::ScaleYProperty, (& $anim -From 0 -To 1 -Seconds 0.8 -DelaySeconds ([math]::Min($i, 6) * 0.06) -Ease Spring))
      }
    }.GetNewClosure()
  }
  return $g
}

function New-PzArcGeometry([double]$Size, [double]$Thickness, [double]$StartDeg, [double]$SweepDeg) {
  $r = ($Size - $Thickness) / 2
  $cx = $Size / 2; $cy = $Size / 2
  $SweepDeg = [math]::Min($SweepDeg, 359.99)
  $a0 = ($StartDeg - 90) * [math]::PI / 180
  $a1 = ($StartDeg + $SweepDeg - 90) * [math]::PI / 180
  $p0 = New-Object System.Windows.Point ($cx + $r * [math]::Cos($a0)), ($cy + $r * [math]::Sin($a0))
  $p1 = New-Object System.Windows.Point ($cx + $r * [math]::Cos($a1)), ($cy + $r * [math]::Sin($a1))
  $fig = New-Object System.Windows.Media.PathFigure
  $fig.StartPoint = $p0
  $seg = New-Object System.Windows.Media.ArcSegment $p1, (New-Object System.Windows.Size $r, $r), 0, ($SweepDeg -gt 180), 'Clockwise', $true
  $fig.Segments.Add($seg)
  $geo = New-Object System.Windows.Media.PathGeometry
  $geo.Figures.Add($fig)
  return $geo
}

function New-PzSweepArc([double]$Size, [double]$Thickness, [double]$StartDeg, [double]$SweepDeg) {
  # An arc drawn the whole way round its track, shown only up to the value by its dash pattern:
  # one dash as long as the arc, then a longer gap. StrokeDashOffset slides the dash back, so one
  # animatable number sweeps the arc, the way the web kit animates stroke-dasharray (pz-sweep).
  # WPF measures dashes in stroke widths.
  $arc = New-Object System.Windows.Shapes.Path
  $arc.Data = New-PzArcGeometry $Size $Thickness $StartDeg $SweepDeg
  $arc.StrokeThickness = $Thickness
  $arc.StrokeStartLineCap = 'Round'; $arc.StrokeEndLineCap = 'Round'; $arc.StrokeDashCap = 'Round'
  $len = (($Size - $Thickness) / 2) * [math]::Min($SweepDeg, 359.99) * [math]::PI / 180 / $Thickness
  $dashes = New-Object System.Windows.Media.DoubleCollection
  $dashes.Add($len); $dashes.Add($len * 2 + 1)
  $arc.StrokeDashArray = $dashes
  $arc.StrokeDashOffset = $len
  $arc.Visibility = 'Hidden'
  return @{ Arc = $arc; Len = $len }
}

function Set-PzSweep($s, [double]$Fraction, [double]$Shown, [string]$Format) {
  # Moves an arc made by New-PzSweepArc to $Fraction (0 to 1) and its label to $Shown. The first
  # time, with motion on, it sweeps in from empty over 1.2 s; after that a change glides in 0.6 s.
  # The label counts along with the arc.
  $f = [math]::Min(1, [math]::Max(0, $Fraction))
  $to = $s.Len * (1 - $f)
  $arc = $s.Arc
  $prop = [System.Windows.Shapes.Shape]::StrokeDashOffsetProperty
  $now = [double]$arc.GetValue($prop)
  # Start the label from the number on screen, not the last target, so a change made mid-sweep
  # carries on smoothly from where the arc actually is.
  $s.ShownFrom = Get-PzSweepShown $s $now
  $s.From = $now; $s.To = $to; $s.ShownTo = $Shown; $s.Shown = $Shown
  $s.Label.Text = $Format -f $Shown
  if ($f -gt 0) { $arc.Visibility = 'Visible' }
  if (-not (Test-PzMotion)) {
    $arc.BeginAnimation($prop, $null)
    $arc.StrokeDashOffset = $to
    if ($f -le 0) { $arc.Visibility = 'Hidden' }
    return
  }
  $first = -not $s.Started
  $s.Started = $true
  if ($first) { $s.From = $s.Len; $s.ShownFrom = 0 }
  $anim = ${function:New-PzAnimation}
  $sweep = { param($seconds)
    $a = & $anim -From $s.From -To $s.To -Seconds $seconds
    $a.Add_Completed({ if ($s.To -ge $s.Len - 1e-6) { $s.Arc.Visibility = 'Hidden' } }.GetNewClosure())
    $s.Arc.BeginAnimation([System.Windows.Shapes.Shape]::StrokeDashOffsetProperty, $a)
  }.GetNewClosure()
  if ($first) {
    $arc.StrokeDashOffset = $s.Len
    $s.Label.Text = $Format -f 0
    Register-PzFirstShow $s.Host { & $sweep 1.2 }.GetNewClosure()
  } else {
    & $sweep 0.6
  }
}

function Get-PzSweepShown($s, [double]$Offset) {
  # The number that belongs on screen when the arc's dash offset is $Offset: interpolated between
  # the old and new values by how far the offset has travelled.
  if ([math]::Abs($s.To - $s.From) -lt 1e-9) { return [double]$s.ShownTo }
  $p = [math]::Min(1, [math]::Max(0, ($s.From - $Offset) / ($s.From - $s.To)))
  return $s.ShownFrom + ($s.ShownTo - $s.ShownFrom) * $p
}

function Watch-PzSweepLabel($s, [string]$Format) {
  # Keeps the label in step with the arc while it moves. A property descriptor holds what it
  # watches strongly, so the watch is attached only while the control is loaded; a closed window
  # can then be collected.
  $desc = [System.ComponentModel.DependencyPropertyDescriptor]::FromProperty([System.Windows.Shapes.Shape]::StrokeDashOffsetProperty, [System.Windows.Shapes.Path])
  $shown = ${function:Get-PzSweepShown}
  $onChange = [System.EventHandler]{
    $s.Label.Text = $Format -f (& $shown $s ([double]$s.Arc.StrokeDashOffset))
  }.GetNewClosure()
  $s.Host.Add_Loaded({ $desc.AddValueChanged($s.Arc, $onChange) }.GetNewClosure())
  $s.Host.Add_Unloaded({ $desc.RemoveValueChanged($s.Arc, $onChange) }.GetNewClosure())
}

function New-PzProgressRing {
  <#
  .SYNOPSIS
    A ring showing known progress (0 to 100) with the percentage in the middle. With motion on it
    sweeps in from empty the first time it is shown, and later values glide to their place.
  .OUTPUTS
    A Grid. Call Set-PzProgressRing on it to change the value.
  #>
  [CmdletBinding()]
  param(
    [ValidateRange(0, 100)][double]$Value = 0,
    [double]$Size = 96,
    [double]$Thickness = 10,
    [ValidateSet('Primary', 'Spark', 'Ok', 'Warn', 'Danger')][string]$Tone = 'Primary'
  )
  Initialize-PzWpf
  $g = New-Object System.Windows.Controls.Grid
  $g.Width = $Size; $g.Height = $Size
  $track = New-Object System.Windows.Shapes.Ellipse
  $track.Margin = New-Object System.Windows.Thickness ($Thickness / 2)
  $track.StrokeThickness = $Thickness
  Set-PzBrushRef $track ([System.Windows.Shapes.Shape]::StrokeProperty) 'Sunken'
  $s = New-PzSweepArc $Size $Thickness 0 360
  Set-PzBrushRef $s.Arc ([System.Windows.Shapes.Shape]::StrokeProperty) $Tone
  $label = New-Object System.Windows.Controls.TextBlock
  $label.HorizontalAlignment = 'Center'; $label.VerticalAlignment = 'Center'
  $label.FontWeight = 'Bold'; $label.FontSize = [math]::Round($Size / 4.5)
  $label.SetResourceReference([System.Windows.Controls.TextBlock]::FontFamilyProperty, 'PzFontDisplay')
  [void]$g.Children.Add($track); [void]$g.Children.Add($s.Arc); [void]$g.Children.Add($label)
  $s.Label = $label; $s.Host = $g; $s.Shown = 0; $s.Started = $false; $s.From = $s.Len; $s.To = $s.Len; $s.ShownFrom = 0; $s.ShownTo = 0
  Watch-PzSweepLabel $s '{0:0}%'
  $g.Tag = $s
  Set-PzProgressRing -Ring $g -Value $Value
  return $g
}

function Set-PzProgressRing {
  [CmdletBinding()]
  param([Parameter(Mandatory)]$Ring, [ValidateRange(0, 100)][double]$Value)
  Set-PzSweep $Ring.Tag ($Value / 100) $Value '{0:0}%'
  [System.Windows.Automation.AutomationProperties]::SetName($Ring, ('{0:0} percent' -f $Value))
}

function New-PzGauge {
  <#
  .SYNOPSIS
    A 240-degree dial for a live metric (CPU, latency). Warn and critical thresholds recolour it.
    With motion on it sweeps in the first time it is shown, and new readings glide to their place
    with the number counting along.
  #>
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)][string]$Label,
    [double]$Value = 0,
    [double]$Max = 100,
    [double]$Warn = 70,
    [double]$Critical = 90,
    [string]$Unit = '%',
    [double]$Size = 150
  )
  Initialize-PzWpf
  $t = 12
  $g = New-Object System.Windows.Controls.Grid
  $g.Width = $Size; $g.Height = $Size
  $track = New-Object System.Windows.Shapes.Path
  $track.Data = New-PzArcGeometry $Size $t -120 240
  $track.StrokeThickness = $t; $track.StrokeStartLineCap = 'Round'; $track.StrokeEndLineCap = 'Round'
  Set-PzBrushRef $track ([System.Windows.Shapes.Shape]::StrokeProperty) 'Sunken'
  $s = New-PzSweepArc $Size $t -120 240
  $stack = New-Object System.Windows.Controls.StackPanel
  $stack.HorizontalAlignment = 'Center'; $stack.VerticalAlignment = 'Center'
  $num = New-Object System.Windows.Controls.TextBlock
  $num.FontWeight = 'Bold'; $num.FontSize = [math]::Round($Size / 5.5); $num.HorizontalAlignment = 'Center'
  $num.SetResourceReference([System.Windows.Controls.TextBlock]::FontFamilyProperty, 'PzFontDisplay')
  $cap = New-Object System.Windows.Controls.TextBlock
  $cap.Text = $Label; $cap.FontSize = 12; $cap.FontWeight = 'SemiBold'; $cap.HorizontalAlignment = 'Center'
  Set-PzBrushRef $cap ([System.Windows.Controls.TextBlock]::ForegroundProperty) 'InkSoft'
  [void]$stack.Children.Add($num); [void]$stack.Children.Add($cap)
  [void]$g.Children.Add($track); [void]$g.Children.Add($s.Arc); [void]$g.Children.Add($stack)
  $format = '{0:0}' + $Unit.Replace('{', '{{').Replace('}', '}}')
  $s.Label = $num; $s.Num = $num; $s.Host = $g; $s.Shown = 0; $s.Started = $false; $s.From = $s.Len; $s.To = $s.Len; $s.ShownFrom = 0; $s.ShownTo = 0
  $s.Max = $Max; $s.Warn = $Warn; $s.Critical = $Critical; $s.Unit = $Unit; $s.Name = $Label; $s.Format = $format
  Watch-PzSweepLabel $s $format
  $g.Tag = $s
  Set-PzGauge -Gauge $g -Value $Value
  return $g
}

function Set-PzGauge {
  [CmdletBinding()]
  param([Parameter(Mandatory)]$Gauge, [Parameter(Mandatory)][double]$Value)
  $s = $Gauge.Tag
  $tone = 'Ok'
  if ($Value -ge $s.Critical) { $tone = 'Danger' } elseif ($Value -ge $s.Warn) { $tone = 'Warn' }
  Set-PzBrushRef $s.Arc ([System.Windows.Shapes.Shape]::StrokeProperty) $tone
  Set-PzSweep $s ($Value / $s.Max) $Value $s.Format
  [System.Windows.Automation.AutomationProperties]::SetName($Gauge, ('{0} {1:0}{2}' -f $s.Name, $Value, $s.Unit))
}

Export-ModuleMember -Function @(
  'ConvertFrom-PzOklch', 'Get-PzPalette',
  'New-PzWindow', 'ConvertFrom-PzXaml', 'Get-PzElement', 'Set-PzTheme', 'Get-PzTheme',
  'Show-PzToast', 'Show-PzDialog',
  'Set-PzMotion', 'Test-PzMotion', 'Add-PzEntrance',
  'New-PzSparkline', 'New-PzBarChart', 'New-PzProgressRing', 'Set-PzProgressRing', 'New-PzGauge', 'Set-PzGauge'
)
