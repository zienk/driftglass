# Runs KhucXa-Setup.exe against a real Claude Code, inside a throwaway folder.
#   powershell -File installer/tests/windows.test.ps1 -Setup dist/KhucXa-Setup.exe -Claude C:\path\claude.exe
param([Parameter(Mandatory)][string]$Setup, [Parameter(Mandatory)][string]$Claude)
$Setup = (Resolve-Path $Setup).Path
$work = Join-Path ([IO.Path]::GetTempPath()) ('kx-test-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
$script:bad = 0

function Test-That([string]$Name, [bool]$IsTrue) {
  if ($IsTrue) { "ok   $Name" } else { "FAIL $Name"; $script:bad++ }
}
function Invoke-Setup([string]$Arg) {
  $p = Start-Process -FilePath $Setup -ArgumentList $Arg, '--quiet' -PassThru -Wait
  $p.ExitCode
}
function Set-Home([string]$Name) {
  $script:dir = Join-Path $work "$Name th$([char]0x01B0) m$([char]0x1EE5)c"
  New-Item -ItemType Directory -Force (Join-Path $script:dir 'cfg') | Out-Null
  $env:CLAUDE_CONFIG_DIR = Join-Path $script:dir 'cfg'
  $env:KHUC_XA_HOME = Join-Path $script:dir 'home'
  $env:KHUC_XA_CLAUDE = $Claude
}
function Get-Plugins { (& $Claude plugin list --json) -join "`n" }
function New-Source([string]$Name) {
  $at = Join-Path $work $Name
  New-Item -ItemType Directory -Force "$at\.claude-plugin", "$at\skills\hello" | Out-Null
  [IO.File]::WriteAllText("$at\.claude-plugin\plugin.json", "{`"name`":`"$Name`",`"version`":`"9.0.0`",`"description`":`"x`"}")
  [IO.File]::WriteAllText("$at\.claude-plugin\marketplace.json", "{`"name`":`"$Name`",`"owner`":{`"name`":`"x`"},`"plugins`":[{`"name`":`"$Name`",`"source`":`"./`"}]}")
  [IO.File]::WriteAllText("$at\skills\hello\SKILL.md", "---`nname: hello`ndescription: x`n---`nx`n")
  & $Claude plugin install $Name --marketplace $at -y --json | Out-Null
}

try {
  Set-Home first
  New-Source neighbour
  $app = Join-Path $env:KHUC_XA_HOME 'app'
  Test-That 'status says not installed' ((Invoke-Setup '--status') -eq 1)
  Test-That 'installs' ((Invoke-Setup '--install') -eq 0)
  Test-That 'Claude Code lists the mod' ((Get-Plugins) -match '"khuc-xa@khuc-xa"')
  Test-That 'its files are in place, tests left out' ((Test-Path "$app\plugin\hooks\register.tsx") -and -not (Test-Path "$app\plugin\tests"))
  Test-That 'status says installed' ((Invoke-Setup '--status') -eq 0)
  New-Item "$app\plugin\hooks\left-over.ts" -ItemType File | Out-Null
  Test-That 'installs over itself' ((Invoke-Setup '--install') -eq 0)
  Test-That 'nothing of the older one stays' (-not (Test-Path "$app\plugin\hooks\left-over.ts"))
  $count = (Get-ChildItem $app -Recurse -File).Count

  $held = [IO.File]::Open("$app\plugin\hooks\register.tsx", 'Open', 'Read', 'None')
  Test-That 'a file in use stops the install' ((Invoke-Setup '--install') -eq 1)
  Test-That 'and the mod stays whole' ((Get-ChildItem $app -Recurse -File).Count -eq $count)
  $held.Close()
  Test-That 'and the next install works' ((Invoke-Setup '--install') -eq 0)
  Move-Item $app "$app.old"
  Test-That 'installs after a run that was cut off' ((Invoke-Setup '--install') -eq 0)
  Test-That 'and clears what was left' (-not (Test-Path "$app.old") -and -not (Test-Path "$app.new"))

  $held = [IO.File]::Open("$app\plugin\hooks\register.tsx", 'Open', 'Read', 'None')
  Test-That 'a file in use stops the uninstall' ((Invoke-Setup '--uninstall') -eq 1)
  $held.Close()
  Test-That 'uninstalls' ((Invoke-Setup '--uninstall') -eq 0)
  $list = Get-Plugins
  Test-That 'Claude Code no longer lists it' ($list -notmatch '"khuc-xa@khuc-xa"')
  Test-That 'its files are gone' (-not (Test-Path $app))
  Test-That 'the neighbour is still there' ($list -match '"neighbour@neighbour"')
  Test-That 'uninstalling again is no error' ((Invoke-Setup '--uninstall') -eq 0)

  Set-Home second
  New-Source khuc-xa
  Test-That 'takes over from an install by another road' ((Invoke-Setup '--install') -eq 0)
  Test-That 'and it is this one that loads' ((Get-Plugins) -match 'home\\\\app\\\\plugin')

  Set-Home third
  $env:KHUC_XA_CLAUDE = Join-Path $work 'nowhere\claude.exe'
  Test-That 'no Claude Code is an error of its own' ((Invoke-Setup '--install') -eq 2)
  Test-That 'and nothing is left behind' (-not (Test-Path (Join-Path $env:KHUC_XA_HOME 'app')))

  Set-Home fourth
  $app = Join-Path $env:KHUC_XA_HOME 'app'
  New-Item -ItemType Directory -Force $app | Out-Null
  [IO.File]::WriteAllText("$app\notes.txt", 'mine')
  Test-That 'a folder that is not ours is refused' ((Invoke-Setup '--install') -eq 1)
  Test-That 'and its files stay' (Test-Path "$app\notes.txt")
}
finally {
  Remove-Item Env:KHUC_XA_CLAUDE, Env:KHUC_XA_HOME, Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue
  Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
}
if ($script:bad) { "`n$($script:bad) failed"; exit 1 }
"`nall good"
