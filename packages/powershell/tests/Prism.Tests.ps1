#requires -Modules @{ ModuleName = 'Pester'; ModuleVersion = '5.0' }
<#
  Pester 5 tests for Prism for PowerShell.

    Invoke-Pester ./packages/powershell/tests

  The palette tests run on any OS. They compare Get-PzPalette with palette.fixture.json, the colours
  Chromium paints for the real tokens.css (regenerate it with tools/palette-fixture.mjs after a
  token change). The WPF tests run on Windows only.
#>

BeforeAll {
  Import-Module (Join-Path $PSScriptRoot '../Prism/Prism.psd1') -Force
  $script:Fixture = Get-Content (Join-Path $PSScriptRoot 'palette.fixture.json') -Raw | ConvertFrom-Json

  function Get-Channels([string]$Hex) {
    $h = $Hex.TrimStart('#')
    for ($i = 0; $i -lt $h.Length; $i += 2) { [Convert]::ToInt32($h.Substring($i, 2), 16) }
  }
}

Describe 'ConvertFrom-PzOklch' {
  It 'matches the browser for the default light primary' {
    ConvertFrom-PzOklch 50 0.21 265 | Should -Be '#2653D8'
  }
  It 'clips out-of-gamut colours per channel, as Chromium does' {
    ConvertFrom-PzOklch 88 0.16 200 | Should -Be '#00F6FF'
  }
  It 'writes alpha first, the way WPF reads it' {
    ConvertFrom-PzOklch 100 0 0 0.72 | Should -Be '#B8FFFFFF'
  }
}

Describe 'Get-PzPalette matches tokens.css as rendered by Chromium' {
  $cases = foreach ($p in (Get-Content (Join-Path $PSScriptRoot 'palette.fixture.json') -Raw | ConvertFrom-Json).PSObject.Properties) {
    $scheme, $hue = $p.Name -split '-'
    foreach ($t in $p.Value.PSObject.Properties) {
      @{ Scheme = $scheme; Hue = [double]$hue; Token = $t.Name; Expected = $t.Value }
    }
  }
  It '<Scheme> hue <Hue>: <Token>' -TestCases $cases {
    param($Scheme, $Hue, $Token, $Expected)
    $actual = (Get-PzPalette -Hue $Hue -Scheme $Scheme)[$Token]
    $a = @(Get-Channels $actual)
    $e = @(Get-Channels $Expected)
    $a.Count | Should -Be $e.Count
    for ($i = 0; $i -lt $a.Count; $i++) {
      # One step of rounding: the browser premultiplies alpha and .NET rounds half to even.
      [math]::Abs($a[$i] - $e[$i]) | Should -BeLessOrEqual 1 -Because "$Token is $actual, the browser paints $Expected"
    }
  }
}

Describe 'Styles' {
  It 'is well-formed XML' {
    { [xml](Get-Content (Join-Path $PSScriptRoot '../Prism/Prism.Styles.xaml') -Raw) } | Should -Not -Throw
  }
}

Describe 'Motion switch' {
  AfterAll { Set-PzMotion System }
  It 'turns motion on and off for the session' {
    Set-PzMotion On
    Test-PzMotion | Should -BeTrue
    Set-PzMotion Off
    Test-PzMotion | Should -BeFalse
  }
}

Describe 'WPF' -Skip:(-not ($IsWindows -or $PSVersionTable.PSEdition -eq 'Desktop')) {
  AfterAll { Set-PzMotion System }
  It 'builds a window with every control style and re-themes it' {
    $w = New-PzWindow -Title 'test' -Hue 200 -Scheme Dark -Content '<StackPanel><Button x:Name="B" Tag="spark" Content="Go"/><TextBox/><CheckBox/><ComboBox/><Slider/><ProgressBar/><TabControl/><Expander/><DataGrid/></StackPanel>'
    (Get-PzTheme $w).Scheme | Should -Be 'Dark'
    $w.FindName('B') | Should -Not -BeNullOrEmpty
    Set-PzTheme -Target $w -Hue 25 -Scheme Light
    $w.Resources['PzPrimaryBrush'].Color.ToString() | Should -Be ('#FF' + (Get-PzPalette -Hue 25 -Scheme Light).Primary.TrimStart('#'))
    $w.Close()
  }
  It 'draws the chart helpers' {
    Set-PzMotion Off
    New-PzSparkline -Values 1, 3, 2 | Should -BeOfType System.Windows.Controls.Canvas
    New-PzBarChart -Values 1, 2 -Labels a, b | Should -BeOfType System.Windows.Controls.Grid
    $r = New-PzProgressRing -Value 40
    Set-PzProgressRing -Ring $r -Value 80
    $r.Tag.Label.Text | Should -Be '80%'
    $g = New-PzGauge -Label CPU -Value 95
    $g.Tag.Num.Text | Should -Be '95%'
  }
  It 'shows a ring and a gauge at their value when motion is off' {
    Set-PzMotion Off
    $r = New-PzProgressRing -Value 25
    $s = $r.Tag
    $s.Arc.StrokeDashOffset | Should -BeGreaterThan ($s.Len * 0.75 - 0.001)
    $s.Arc.StrokeDashOffset | Should -BeLessThan ($s.Len * 0.75 + 0.001)
    $s.Arc.Visibility | Should -Be 'Visible'
    Set-PzProgressRing -Ring $r -Value 0
    $s.Arc.Visibility | Should -Be 'Hidden'
    $g = New-PzGauge -Label 'p95' -Value 1200 -Max 1000 -Unit ' ms'
    $g.Tag.Arc.StrokeDashOffset | Should -Be 0
    $g.Tag.Num.Text | Should -Be '1200 ms'
  }
  It 'starts charts empty when motion is on, ready to draw in' {
    Set-PzMotion On
    $bars = New-PzBarChart -Values 3, 5
    ($bars.Children | Where-Object { $_ -is [System.Windows.Controls.Border] } | Select-Object -First 1).RenderTransform.ScaleY | Should -Be 0
    $ring = New-PzProgressRing -Value 60
    $ring.Tag.Arc.StrokeDashOffset | Should -Be $ring.Tag.Len
    $ring.Tag.Label.Text | Should -Be '0%'
  }
  It 'opens a theme change as a circle without throwing' {
    Set-PzMotion On
    $w = New-PzWindow -Title 'iris' -Content '<StackPanel><Button x:Name="B" Content="Go"/></StackPanel>' -Width 300 -Height 200
    $w.Show()
    { Set-PzTheme -Target $w -Hue 145 -Scheme Dark -Transition -From $w.FindName('B') } | Should -Not -Throw
    $w.Close()
  }
}
