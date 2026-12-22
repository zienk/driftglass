# Builds dist\KhucXa-Setup.exe with the C# compiler that comes with Windows.
#   powershell -File installer/windows/build.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing, System.IO.Compression, System.IO.Compression.FileSystem
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$dist = Join-Path $root 'dist'
$work = Join-Path ([IO.Path]::GetTempPath()) ('kx-build-' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Force $dist, "$work\app\.claude-plugin", "$work\app\plugin\.claude-plugin", "$work\app\plugin\types" | Out-Null

try {
  # What Claude Code needs, and no others: the same list as installer/unix/payload.sh.
  Copy-Item "$root\.claude-plugin\marketplace.json" "$work\app\.claude-plugin\"
  Copy-Item "$root\plugin\.claude-plugin\plugin.json", "$root\plugin\.claude-plugin\icon.png" "$work\app\plugin\.claude-plugin\"
  Copy-Item "$root\plugin\README.md" "$work\app\plugin\"
  Copy-Item "$root\plugin\hooks" "$work\app\plugin\hooks" -Recurse
  Copy-Item "$root\plugin\types\index.d.ts" "$work\app\plugin\types\"

  # Entries are named by hand: this .NET writes them with a backslash, which other systems cannot read.
  $zip = [IO.Compression.ZipFile]::Open("$work\payload.zip", 'Create')
  Get-ChildItem "$work\app" -Recurse -File | ForEach-Object {
    $name = $_.FullName.Substring("$work\app\".Length).Replace('\', '/')
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $name)
  }
  $zip.Dispose()

  # An .ico is a short table of sizes followed by one PNG for each.
  $art = [Drawing.Image]::FromFile("$root\plugin\.claude-plugin\icon.png")
  $pngs = foreach ($size in 16, 32, 48, 256) {
    $small = New-Object Drawing.Bitmap $size, $size
    $pen = [Drawing.Graphics]::FromImage($small)
    $pen.InterpolationMode = 'HighQualityBicubic'
    $pen.DrawImage($art, 0, 0, $size, $size)
    $pen.Dispose()
    $bytes = New-Object IO.MemoryStream
    $small.Save($bytes, [Drawing.Imaging.ImageFormat]::Png)
    $small.Dispose()
    , @{ Size = $size; Bytes = $bytes.ToArray() }
  }
  $art.Dispose()
  $ico = New-Object IO.BinaryWriter ([IO.File]::Create("$work\setup.ico"))
  $ico.Write([uint16]0); $ico.Write([uint16]1); $ico.Write([uint16]$pngs.Count)
  $at = 6 + 16 * $pngs.Count
  foreach ($png in $pngs) {
    $side = [byte]($png.Size % 256)
    $ico.Write($side); $ico.Write($side); $ico.Write([uint16]0)
    $ico.Write([uint16]1); $ico.Write([uint16]32); $ico.Write([uint32]$png.Bytes.Length); $ico.Write([uint32]$at)
    $at += $png.Bytes.Length
  }
  foreach ($png in $pngs) { $ico.Write([byte[]]$png.Bytes) }
  $ico.Dispose()

  $version = (Get-Content "$root\plugin\.claude-plugin\plugin.json" -Raw | ConvertFrom-Json).version
  [IO.File]::WriteAllText("$work\Version.cs", "[assembly: System.Reflection.AssemblyVersion(`"$version.0`")]")

  $csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
  & $csc /nologo /target:winexe /optimize+ /codepage:65001 /warnaserror+ "/out:$dist\KhucXa-Setup.exe" `
    "/win32icon:$work\setup.ico" "/win32manifest:$PSScriptRoot\app.manifest" `
    "/resource:$work\payload.zip,payload.zip" "/resource:$root\assets\covers.png,covers.png" `
    /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll `
    "$PSScriptRoot\Installer.cs" "$work\Version.cs"
  if ($LASTEXITCODE) { throw "csc failed ($LASTEXITCODE)" }
  Get-Item "$dist\KhucXa-Setup.exe" | Select-Object Name, Length
}
finally { Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue }
