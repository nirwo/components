@{
  RootModule        = 'Prism.psm1'
  ModuleVersion     = '0.2.0'
  GUID              = '5d1c6f0e-8a4b-4f63-9a1d-2e7f3c9b6a41'
  Author            = 'nir wolff'
  Description       = 'Prism for PowerShell: the Prism design kit as a WPF theme, controls and helpers for PowerShell GUIs. One hue sets every colour.'
  PowerShellVersion = '5.1'
  CompatiblePSEditions = @('Desktop', 'Core')
  FunctionsToExport = @(
    'ConvertFrom-PzOklch', 'Get-PzPalette',
    'New-PzWindow', 'ConvertFrom-PzXaml', 'Get-PzElement', 'Set-PzTheme', 'Get-PzTheme',
    'Show-PzToast', 'Show-PzDialog',
    'Set-PzMotion', 'Test-PzMotion', 'Add-PzEntrance',
    'New-PzSparkline', 'New-PzBarChart', 'New-PzProgressRing', 'Set-PzProgressRing', 'New-PzGauge', 'Set-PzGauge'
  )
  CmdletsToExport   = @()
  VariablesToExport = @()
  AliasesToExport   = @()
  FileList          = @('Prism.psm1', 'Prism.psd1', 'Prism.Styles.xaml')
  PrivateData       = @{ PSData = @{ Tags = @('WPF', 'GUI', 'Theme', 'DesignSystem', 'Windows') } }
}
