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

Describe 'WPF' -Skip:(-not ($IsWindows -or $PSVersionTable.PSEdition -eq 'Desktop')) {
  It 'builds a window with every control style and re-themes it' {
    $w = New-PzWindow -Title 'test' -Hue 200 -Scheme Dark -Content '<StackPanel><Button x:Name="B" Tag="spark" Content="Go"/><TextBox/><CheckBox/><ComboBox/><Slider/><ProgressBar/><TabControl/><Expander/><DataGrid/></StackPanel>'
    (Get-PzTheme $w).Scheme | Should -Be 'Dark'
    $w.FindName('B') | Should -Not -BeNullOrEmpty
    Set-PzTheme -Target $w -Hue 25 -Scheme Light
    $w.Resources['PzPrimaryBrush'].Color.ToString() | Should -Be ('#FF' + (Get-PzPalette -Hue 25 -Scheme Light).Primary.TrimStart('#'))
    $w.Close()
  }
  It 'draws the chart helpers' {
    New-PzSparkline -Values 1, 3, 2 | Should -BeOfType System.Windows.Controls.Canvas
    New-PzBarChart -Values 1, 2 -Labels a, b | Should -BeOfType System.Windows.Controls.Grid
    $r = New-PzProgressRing -Value 40
    Set-PzProgressRing -Ring $r -Value 80
    $r.Tag.Label.Text | Should -Be '80%'
    $g = New-PzGauge -Label CPU -Value 95
    $g.Tag.Num.Text | Should -Be '95%'
  }
}
