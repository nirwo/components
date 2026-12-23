#requires -Version 5.1
<#
.SYNOPSIS
  The Prism for PowerShell showcase: every style and helper in one window, with a live hue and
  scheme switcher.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\packages\powershell\demo\Show-PrismDemo.ps1
.EXAMPLE
  pwsh -File ./packages/powershell/demo/Show-PrismDemo.ps1 -Hue 200 -Scheme Dark
#>
param(
  [ValidateRange(0, 360)][double]$Hue = 265,
  [ValidateSet('Light', 'Dark', 'System')][string]$Scheme = 'System',
  # System follows the Windows animation setting; On or Off overrides it for this window.
  [ValidateSet('System', 'On', 'Off')][string]$Motion = 'System'
)

$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot '..\Prism\Prism.psd1') -Force
Set-PzMotion $Motion

$xaml = @'
<DockPanel>
  <!-- Header: title plus the two theme controls -->
  <Border DockPanel.Dock="Top" Padding="32,24,32,8">
    <DockPanel>
      <StackPanel DockPanel.Dock="Right" Orientation="Horizontal" VerticalAlignment="Center">
        <StackPanel Width="220" Margin="0,0,24,0">
          <DockPanel>
            <TextBlock x:Name="HueValue" DockPanel.Dock="Right" Style="{DynamicResource PzMuted}" FontSize="14" FontWeight="SemiBold"/>
            <TextBlock Style="{DynamicResource PzLabel}" Text="Hue"/>
          </DockPanel>
          <Slider x:Name="HueSlider" Minimum="0" Maximum="360" SmallChange="1" LargeChange="15" AutomationProperties.Name="Hue"/>
        </StackPanel>
        <Border Style="{DynamicResource PzSegmentTrack}" VerticalAlignment="Center">
          <UniformGrid Rows="1">
            <RadioButton x:Name="SchemeLight" Style="{DynamicResource PzSegment}" GroupName="Scheme" Content="Light"/>
            <RadioButton x:Name="SchemeDark" Style="{DynamicResource PzSegment}" GroupName="Scheme" Content="Dark"/>
          </UniformGrid>
        </Border>
      </StackPanel>
      <StackPanel>
        <TextBlock Style="{DynamicResource PzEyebrow}" Text="PRISM FOR POWERSHELL"/>
        <TextBlock Style="{DynamicResource PzH1}" Text="One hue, every colour"/>
      </StackPanel>
    </DockPanel>
  </Border>

  <TabControl Margin="32,8,32,0">
    <!-- ============================== Core ============================== -->
    <TabItem Header="Core">
      <ScrollViewer VerticalScrollBarVisibility="Auto">
        <Grid Margin="0,0,0,32">
          <Grid.ColumnDefinitions><ColumnDefinition/><ColumnDefinition Width="24"/><ColumnDefinition/></Grid.ColumnDefinitions>
          <StackPanel>
            <ContentControl Style="{DynamicResource PzSurface}" Margin="0,8,0,24">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Buttons"/>
                <TextBlock Style="{DynamicResource PzMuted}" Margin="0,4,0,16" Text="Spark is the one loudest action in a view. Everything else is primary or quiet."/>
                <WrapPanel>
                  <Button Content="Save changes" Margin="0,0,10,10"/>
                  <Button x:Name="PublishButton" Tag="spark" Content="Publish" Margin="0,0,10,10"/>
                  <Button Tag="quiet" Content="Preview" Margin="0,0,10,10"/>
                  <Button x:Name="DeleteButton" Tag="danger" Content="Delete..." Margin="0,0,10,10"/>
                  <Button Content="Disabled" IsEnabled="False" Margin="0,0,10,10"/>
                  <Button Style="{DynamicResource PzButtonSm}" Tag="quiet" Content="Small" Margin="0,0,10,10" VerticalAlignment="Center"/>
                </WrapPanel>
              </StackPanel>
            </ContentControl>
            <ContentControl Style="{DynamicResource PzSurface}" Margin="0,0,0,24">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Badges and keys" Margin="0,0,0,16"/>
                <WrapPanel>
                  <ContentControl Style="{DynamicResource PzBadge}" Content="Draft" Margin="0,0,8,8"/>
                  <ContentControl Style="{DynamicResource PzBadge}" Tag="primary" Content="In review" Margin="0,0,8,8"/>
                  <ContentControl Style="{DynamicResource PzBadge}" Tag="spark" Content="New" Margin="0,0,8,8"/>
                  <ContentControl Style="{DynamicResource PzBadge}" Tag="ok" Content="Healthy" Margin="0,0,8,8"/>
                  <ContentControl Style="{DynamicResource PzBadge}" Tag="warn" Content="Degraded" Margin="0,0,8,8"/>
                  <ContentControl Style="{DynamicResource PzBadge}" Tag="danger" Content="Failed" Margin="0,0,8,8"/>
                </WrapPanel>
                <StackPanel Orientation="Horizontal" Margin="0,8,0,0">
                  <TextBlock Style="{DynamicResource PzMuted}" Text="Open the command palette with" VerticalAlignment="Center" Margin="0,0,8,0"/>
                  <ContentControl Style="{DynamicResource PzKbd}" Content="Ctrl" Margin="0,0,4,0"/>
                  <ContentControl Style="{DynamicResource PzKbd}" Content="K"/>
                </StackPanel>
              </StackPanel>
            </ContentControl>
            <ContentControl Style="{DynamicResource PzSurface}" Tag="sunken">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Settings"/>
                <ToggleButton Style="{DynamicResource PzSwitch}" Content="Email me when a build fails" IsChecked="True" Margin="0,12,0,0"/>
                <ToggleButton Style="{DynamicResource PzSwitch}" Content="Weekly digest"/>
                <CheckBox Content="I agree to the terms" IsChecked="True"/>
                <CheckBox Content="Subscribe to release notes"/>
                <RadioButton GroupName="Plan" Content="Monthly billing" IsChecked="True"/>
                <RadioButton GroupName="Plan" Content="Yearly billing (2 months free)"/>
              </StackPanel>
            </ContentControl>
          </StackPanel>
          <StackPanel Grid.Column="2">
            <ContentControl Style="{DynamicResource PzSurface}" Margin="0,8,0,24">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Create a workspace" Margin="0,0,0,16"/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Workspace name"/>
                <TextBox x:Name="NameBox" AutomationProperties.Name="Workspace name" AutomationProperties.HelpText="Acme Ops"/>
                <TextBlock x:Name="NameHint" Style="{DynamicResource PzHint}" Text="Shown in the sidebar and in invitations."/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Region" Margin="0,16,0,8"/>
                <ComboBox x:Name="RegionBox" AutomationProperties.Name="Region" SelectedIndex="1">
                  <ComboBoxItem Content="US East (Virginia)"/>
                  <ComboBoxItem Content="EU West (Dublin)"/>
                  <ComboBoxItem Content="Asia Pacific (Tokyo)"/>
                </ComboBox>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Admin password" Margin="0,16,0,8"/>
                <PasswordBox AutomationProperties.Name="Admin password"/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Notes" Margin="0,16,0,8"/>
                <TextBox AcceptsReturn="True" AutomationProperties.Name="Notes" AutomationProperties.HelpText="Anything the team should know"/>
                <DockPanel Margin="0,16,0,0">
                  <TextBlock x:Name="SeatsValue" DockPanel.Dock="Right" Style="{DynamicResource PzMuted}" FontWeight="SemiBold" Text="12 seats"/>
                  <TextBlock Style="{DynamicResource PzLabel}" Text="Seats"/>
                </DockPanel>
                <Slider x:Name="SeatsSlider" Minimum="1" Maximum="50" Value="12" IsSnapToTickEnabled="True" TickFrequency="1" AutomationProperties.Name="Seats"/>
                <StackPanel Orientation="Horizontal" HorizontalAlignment="Right" Margin="0,20,0,0">
                  <Button Tag="quiet" Content="Cancel" Margin="0,0,10,0"/>
                  <Button x:Name="CreateButton" Content="Create workspace"/>
                </StackPanel>
              </StackPanel>
            </ContentControl>
          </StackPanel>
        </Grid>
      </ScrollViewer>
    </TabItem>

    <!-- ============================== Data ============================== -->
    <TabItem Header="Data">
      <ScrollViewer VerticalScrollBarVisibility="Auto">
        <StackPanel Margin="0,8,0,32">
          <UniformGrid x:Name="StatCards" Columns="3" Margin="-12,0,-12,24">
            <ContentControl Style="{DynamicResource PzSurface}" Margin="12,0">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzStatLabel}" Text="Monthly revenue"/>
                <TextBlock Style="{DynamicResource PzStatValue}" Text="$48,210"/>
                <ContentControl Style="{DynamicResource PzBadge}" Tag="ok" Content="+12.4% vs last month" Margin="0,8,0,12"/>
                <ContentControl x:Name="SparkRevenue"/>
              </StackPanel>
            </ContentControl>
            <ContentControl Style="{DynamicResource PzSurface}" Margin="12,0">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzStatLabel}" Text="Active users"/>
                <TextBlock Style="{DynamicResource PzStatValue}" Text="3,904"/>
                <ContentControl Style="{DynamicResource PzBadge}" Tag="primary" Content="+318 this week" Margin="0,8,0,12"/>
                <ContentControl x:Name="SparkUsers"/>
              </StackPanel>
            </ContentControl>
            <ContentControl Style="{DynamicResource PzSurface}" Margin="12,0">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzStatLabel}" Text="Churn"/>
                <TextBlock Style="{DynamicResource PzStatValue}" Text="2.1%"/>
                <ContentControl Style="{DynamicResource PzBadge}" Tag="danger" Content="+0.3 pts" Margin="0,8,0,12"/>
                <ContentControl x:Name="SparkChurn"/>
              </StackPanel>
            </ContentControl>
          </UniformGrid>
          <Grid>
            <Grid.ColumnDefinitions><ColumnDefinition Width="3*"/><ColumnDefinition Width="24"/><ColumnDefinition Width="2*"/></Grid.ColumnDefinitions>
            <ContentControl Style="{DynamicResource PzSurface}">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Recent deploys" Margin="0,0,0,12"/>
                <DataGrid x:Name="Deploys" AutomationProperties.Name="Recent deploys"/>
              </StackPanel>
            </ContentControl>
            <ContentControl Grid.Column="2" Style="{DynamicResource PzSurface}">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Signups by day"/>
                <TextBlock Style="{DynamicResource PzMuted}" Text="Thursday's launch is highlighted." Margin="0,4,0,16"/>
                <ContentControl x:Name="BarsHost"/>
              </StackPanel>
            </ContentControl>
          </Grid>
        </StackPanel>
      </ScrollViewer>
    </TabItem>

    <!-- =========================== Monitoring =========================== -->
    <TabItem Header="Monitoring">
      <ScrollViewer VerticalScrollBarVisibility="Auto">
        <StackPanel Margin="0,8,0,32">
          <HeaderedContentControl x:Name="StatusAlert" Style="{DynamicResource PzAlert}" Tag="warn" Header="Search is degraded" Content="p95 latency is above 800 ms in EU West. Indexing continues; queries may be slow." Margin="0,0,0,24"/>
          <Grid>
            <Grid.ColumnDefinitions><ColumnDefinition/><ColumnDefinition Width="24"/><ColumnDefinition/></Grid.ColumnDefinitions>
            <ContentControl Style="{DynamicResource PzSurface}">
              <StackPanel>
                <DockPanel Margin="0,0,0,16">
                  <Button x:Name="RefreshButton" DockPanel.Dock="Right" Style="{DynamicResource PzButtonSm}" Tag="quiet" Content="Refresh"/>
                  <TextBlock Style="{DynamicResource PzH3}" Text="db-primary-01" VerticalAlignment="Center"/>
                </DockPanel>
                <UniformGrid Columns="3" x:Name="Gauges"/>
              </StackPanel>
            </ContentControl>
            <ContentControl Grid.Column="2" Style="{DynamicResource PzSurface}">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Services" Margin="0,0,0,12"/>
                <StackPanel x:Name="ServiceList">
                <ContentControl Style="{DynamicResource PzStatus}" Tag="ok" Content="API gateway: operational" Margin="0,6"/>
                <ContentControl Style="{DynamicResource PzStatus}" Tag="ok" Content="Auth: operational" Margin="0,6"/>
                <ContentControl Style="{DynamicResource PzStatus}" Tag="warn" Content="Search: degraded" Margin="0,6"/>
                <ContentControl Style="{DynamicResource PzStatus}" Tag="critical" Content="Webhooks: outage" Margin="0,6"/>
                <ContentControl Style="{DynamicResource PzStatus}" Tag="unknown" Content="Billing sync: no data" Margin="0,6"/>
                </StackPanel>
                <Separator/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Disk 71 of 100 GB"/>
                <ProgressBar Value="71" Tag="warn" AutomationProperties.Name="Disk"/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="Memory 9.2 of 16 GB" Margin="0,16,0,8"/>
                <ProgressBar Value="57" Tag="ok" AutomationProperties.Name="Memory"/>
                <TextBlock Style="{DynamicResource PzLabel}" Text="API quota 1,840 of 2,000" Margin="0,16,0,8"/>
                <ProgressBar Value="92" Tag="danger" AutomationProperties.Name="API quota"/>
              </StackPanel>
            </ContentControl>
          </Grid>
        </StackPanel>
      </ScrollViewer>
    </TabItem>

    <!-- ============================ Feedback ============================ -->
    <TabItem Header="Feedback">
      <ScrollViewer VerticalScrollBarVisibility="Auto">
        <Grid Margin="0,8,0,32">
          <Grid.ColumnDefinitions><ColumnDefinition/><ColumnDefinition Width="24"/><ColumnDefinition/></Grid.ColumnDefinitions>
          <StackPanel>
            <ContentControl Style="{DynamicResource PzSurface}" Margin="0,0,0,24">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Toasts and dialogs"/>
                <TextBlock Style="{DynamicResource PzMuted}" Margin="0,4,0,16" Text="A toast confirms something the user just did. A dialog interrupts for a decision."/>
                <WrapPanel>
                  <Button x:Name="ToastButton" Content="Show a toast" Margin="0,0,10,10"/>
                  <Button x:Name="DialogButton" Tag="quiet" Content="Ask with a dialog" Margin="0,0,10,10" ToolTip="Opens a modal Prism dialog"/>
                </WrapPanel>
              </StackPanel>
            </ContentControl>
            <ContentControl Style="{DynamicResource PzSurface}">
              <StackPanel>
                <TextBlock Style="{DynamicResource PzH3}" Text="Upload progress" Margin="0,0,0,16"/>
                <StackPanel Orientation="Horizontal">
                  <ContentControl x:Name="RingHost" Margin="0,0,24,0"/>
                  <StackPanel VerticalAlignment="Center">
                    <TextBlock Style="{DynamicResource PzBody}" FontWeight="SemiBold" Text="quarterly-report.pdf"/>
                    <TextBlock Style="{DynamicResource PzMuted}" Text="4.2 MB" Margin="0,0,0,12"/>
                    <Button x:Name="UploadButton" Style="{DynamicResource PzButtonSm}" Content="Start upload" HorizontalAlignment="Left"/>
                  </StackPanel>
                </StackPanel>
              </StackPanel>
            </ContentControl>
          </StackPanel>
          <StackPanel Grid.Column="2" x:Name="FeedbackColumn">
            <HeaderedContentControl Style="{DynamicResource PzAlert}" Header="Your trial ends in 3 days" Content="Add a payment method to keep your projects and history." Margin="0,0,0,12"/>
            <HeaderedContentControl Style="{DynamicResource PzAlert}" Tag="ok" Header="Backup complete" Content="All 14 databases were copied to cold storage." Margin="0,0,0,12"/>
            <HeaderedContentControl Style="{DynamicResource PzAlert}" Tag="danger" Header="Payment failed" Content="The card ending 4242 was declined. Update it to avoid interruption." Margin="0,0,0,24"/>
            <TextBlock Style="{DynamicResource PzH3}" Text="Questions" Margin="0,0,0,12"/>
            <Expander Header="Can I change plans later?" IsExpanded="True">
              <TextBlock Text="Yes. Upgrades apply at once; downgrades take effect at the end of the billing period."/>
            </Expander>
            <Expander Header="Do you offer a discount for nonprofits?">
              <TextBlock Text="Registered nonprofits get 50% off any plan. Write to us from your organisation's address."/>
            </Expander>
            <Expander Header="Where is my data stored?">
              <TextBlock Text="In the region you pick when you create the workspace. It never leaves that region."/>
            </Expander>
          </StackPanel>
        </Grid>
      </ScrollViewer>
    </TabItem>
  </TabControl>
</DockPanel>
'@

$window = New-PzWindow -Title 'Prism for PowerShell' -Content $xaml -Hue $Hue -Scheme $Scheme -Width 1180 -Height 860
$ui = Get-PzElement $window

# ---- Theme controls -------------------------------------------------------------------------
$theme = Get-PzTheme $window
$ui.HueSlider.Value = $Hue
$ui.HueValue.Text = '{0:0}' -f $Hue
if ($theme.Scheme -eq 'Dark') { $ui.SchemeDark.IsChecked = $true } else { $ui.SchemeLight.IsChecked = $true }

$applyTheme = {
  param($origin)
  $s = if ($ui.SchemeDark.IsChecked) { 'Dark' } else { 'Light' }
  # A scheme change opens as a circle from the button that was pressed; hue moves with the slider.
  if ($origin) { Set-PzTheme -Target $window -Hue ([math]::Round($ui.HueSlider.Value)) -Scheme $s -Transition -From $origin }
  else { Set-PzTheme -Target $window -Hue ([math]::Round($ui.HueSlider.Value)) -Scheme $s }
}
$ui.HueSlider.Add_ValueChanged({
    $ui.HueValue.Text = '{0:0}' -f $ui.HueSlider.Value
    & $applyTheme
  })
$ui.SchemeLight.Add_Checked({ & $applyTheme $ui.SchemeLight })
$ui.SchemeDark.Add_Checked({ & $applyTheme $ui.SchemeDark })

# ---- Core -------------------------------------------------------------------------------------
$ui.SeatsSlider.Add_ValueChanged({ $ui.SeatsValue.Text = '{0:0} seats' -f $ui.SeatsSlider.Value })
$ui.CreateButton.Add_Click({
    if ([string]::IsNullOrWhiteSpace($ui.NameBox.Text)) {
      $ui.NameBox.Tag = 'invalid'
      $ui.NameHint.Tag = 'error'
      $ui.NameHint.Text = 'Give the workspace a name.'
      $ui.NameBox.Focus() | Out-Null
      return
    }
    $ui.NameBox.Tag = $null
    $ui.NameHint.Tag = $null
    $ui.NameHint.Text = 'Shown in the sidebar and in invitations.'
    Show-PzToast -Window $window -Tone ok -Message ("Created {0} in {1}." -f $ui.NameBox.Text, $ui.RegionBox.Text)
  })
$ui.PublishButton.Add_Click({ Show-PzToast -Window $window -Message 'Published. Your changes are live.' })
$ui.DeleteButton.Add_Click({
    $yes = Show-PzDialog -Owner $window -Title 'Delete this project?' -Message 'Its 38 deploys and all of its logs will be removed. This cannot be undone.' -ConfirmText 'Delete project' -CancelText 'Keep it' -Tone danger
    if ($yes) { Show-PzToast -Window $window -Tone danger -Message 'Project deleted.' }
  })

# ---- Data -------------------------------------------------------------------------------------
$ui.SparkRevenue.Content = New-PzSparkline -Values 31, 33, 32, 36, 38, 37, 41, 44, 43, 48 -Width 260 -Height 44
$ui.SparkUsers.Content = New-PzSparkline -Values 3.1, 3.2, 3.3, 3.25, 3.5, 3.6, 3.7, 3.9 -Width 260 -Height 44
$ui.SparkChurn.Content = New-PzSparkline -Values 1.6, 1.7, 1.8, 1.7, 1.9, 2.0, 2.1 -Width 260 -Height 44 -Tone Danger
$ui.BarsHost.Content = New-PzBarChart -Values 42, 58, 51, 96, 63, 38, 30 -Labels Mon, Tue, Wed, Thu, Fri, Sat, Sun -Highlight 3 -Height 200
$ui.Deploys.ItemsSource = @(
  [pscustomobject]@{ Service = 'api'; Version = 'v2.14.0'; Author = 'Dana'; Status = 'Live'; When = '4 min ago' }
  [pscustomobject]@{ Service = 'web'; Version = 'v5.2.1'; Author = 'Omar'; Status = 'Live'; When = '1 h ago' }
  [pscustomobject]@{ Service = 'search'; Version = 'v1.9.3'; Author = 'Lee'; Status = 'Rolled back'; When = '3 h ago' }
  [pscustomobject]@{ Service = 'billing'; Version = 'v0.33.0'; Author = 'Ines'; Status = 'Live'; When = 'Yesterday' }
  [pscustomobject]@{ Service = 'webhooks'; Version = 'v3.0.0'; Author = 'Sam'; Status = 'Failed'; When = 'Yesterday' }
)

# ---- Monitoring -------------------------------------------------------------------------------
$gCpu = New-PzGauge -Label 'CPU' -Value 46
$gMem = New-PzGauge -Label 'Memory' -Value 74
$gLat = New-PzGauge -Label 'p95 latency' -Value 820 -Max 1000 -Warn 500 -Critical 900 -Unit ' ms'
foreach ($g in $gCpu, $gMem, $gLat) { [void]$ui.Gauges.Children.Add($g) }
$ui.RefreshButton.Add_Click({
    Set-PzGauge $gCpu (Get-Random -Minimum 5 -Maximum 99)
    Set-PzGauge $gMem (Get-Random -Minimum 30 -Maximum 99)
    Set-PzGauge $gLat (Get-Random -Minimum 120 -Maximum 990)
  })

# ---- Feedback ---------------------------------------------------------------------------------
$ui.ToastButton.Add_Click({ Show-PzToast -Window $window -Message 'Saved. Your settings apply to new projects.' })
$ui.DialogButton.Add_Click({
    $yes = Show-PzDialog -Owner $window -Title 'Invite 3 people?' -Message 'They will get an email with a link that works for 7 days.' -ConfirmText 'Send invites'
    $msg = if ($yes) { 'Invites sent.' } else { 'Nothing was sent.' }
    Show-PzToast -Window $window -Tone neutral -Message $msg
  })
$ring = New-PzProgressRing -Value 0 -Size 96
$ui.RingHost.Content = $ring
$upload = New-Object System.Windows.Threading.DispatcherTimer
$upload.Interval = [TimeSpan]::FromMilliseconds(60)
$script:progress = 0
$upload.Add_Tick({
    $script:progress = [math]::Min(100, $script:progress + 2)
    Set-PzProgressRing -Ring $ring -Value $script:progress
    if ($script:progress -ge 100) {
      $upload.Stop()
      $ui.UploadButton.IsEnabled = $true
      Show-PzToast -Window $window -Tone ok -Message 'Upload complete.'
    }
  })
$ui.UploadButton.Add_Click({
    $script:progress = 0
    $ui.UploadButton.IsEnabled = $false
    $upload.Start()
  })

# ---- Entrances --------------------------------------------------------------------------------
# Charts, rings, gauges and meters already draw themselves in. These lists arrive one by one the
# first time their tab is opened.
Add-PzEntrance $ui.StatCards -Stagger 90
Add-PzEntrance $ui.ServiceList
Add-PzEntrance $ui.FeedbackColumn

[void]$window.ShowDialog()
