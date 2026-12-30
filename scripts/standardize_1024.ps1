$RepoRoot = Split-Path -Parent $PSScriptRoot
﻿Add-Type -AssemblyName System.Drawing
$ProgressPreference = 'SilentlyContinue'

$rawDir  = Join-Path $RepoRoot "image-library\raw"
$outDir  = Join-Path $RepoRoot "image-library\standardized_1024"
$csDir   = Join-Path $RepoRoot "image-library\contact_sheets"
$tmpDir  = Join-Path $RepoRoot ".tmp_img_build"
New-Item -ItemType Directory -Force -Path $outDir, $csDir, $tmpDir | Out-Null

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { $chrome = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" }

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]92)

function Test-IsWebP([string]$filePath) {
  $fs = [System.IO.File]::OpenRead($filePath)
  try {
    $buf = New-Object byte[] 12
    $n = $fs.Read($buf, 0, 12)
    if ($n -lt 12) { return $false }
    $riff = [System.Text.Encoding]::ASCII.GetString($buf, 0, 4)
    $webp = [System.Text.Encoding]::ASCII.GetString($buf, 8, 4)
    return ($riff -eq "RIFF" -and $webp -eq "WEBP")
  } finally { $fs.Close() }
}

function Convert-ToSquare1024([System.Drawing.Image]$img, [string]$destJpg) {
  $bmp = New-Object System.Drawing.Bitmap(1024, 1024, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  try {
    $g.Clear([System.Drawing.Color]::White)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $maxBox = 960.0
    $scale = [Math]::Min($maxBox / $img.Width, $maxBox / $img.Height)
    $newW = [int][Math]::Round($img.Width * $scale)
    $newH = [int][Math]::Round($img.Height * $scale)
    $x = [int][Math]::Floor((1024 - $newW) / 2)
    $y = [int][Math]::Floor((1024 - $newH) / 2)
    $g.DrawImage($img, $x, $y, $newW, $newH)
    $bmp.Save($destJpg, $jpegCodec, $encParams)
  } finally {
    $g.Dispose()
    $bmp.Dispose()
  }
}

$files = Get-ChildItem -Path $rawDir -File | Sort-Object BaseName
$report = @()

foreach ($f in $files) {
  $code = $f.BaseName
  $destJpg = Join-Path $outDir ($code + ".jpg")
  $isWebp = Test-IsWebP $f.FullName
  $srcW = 0; $srcH = 0; $mode = "GDI"; $ok = $false; $err = ""

  if (-not $isWebp) {
    try {
      $img = [System.Drawing.Image]::FromFile($f.FullName)
      try {
        $srcW = $img.Width; $srcH = $img.Height
        Convert-ToSquare1024 $img $destJpg
        $ok = $true
      } finally { $img.Dispose() }
    } catch {
      $isWebp = $true
      $err = "GDI_fallback_chrome"
    }
  }

  if (-not $ok -and $isWebp) {
    $mode = "CHROME_WEBP"
    try {
      $htmlPath = Join-Path $tmpDir ($code + ".html")
      $tmpPng = Join-Path $tmpDir ($code + ".png")
      $fileUri = (New-Object System.Uri($f.FullName)).AbsoluteUri
      $html = @"
<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;width:1024px;height:1024px;background:#ffffff;overflow:hidden;display:flex;align-items:center;justify-content:center;}
img{width:960px;height:960px;object-fit:contain;display:block;}
</style></head><body><img src="$fileUri" /></body></html>
"@
      [System.IO.File]::WriteAllText($htmlPath, $html, [System.Text.Encoding]::UTF8)
      $htmlUri = (New-Object System.Uri($htmlPath)).AbsoluteUri
      $p = Start-Process -FilePath $chrome -ArgumentList @(
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1024,1024",
        "--screenshot=$tmpPng",
        $htmlUri
      ) -Wait -PassThru -WindowStyle Hidden
      if (Test-Path $tmpPng) {
        $img = [System.Drawing.Image]::FromFile($tmpPng)
        try {
          $srcW = $img.Width; $srcH = $img.Height
          # Save cleanly as JPEG Q92
          $bmp = New-Object System.Drawing.Bitmap(1024, 1024, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
          $g = [System.Drawing.Graphics]::FromImage($bmp)
          try {
            $g.Clear([System.Drawing.Color]::White)
            $g.DrawImage($img, 0, 0, 1024, 1024)
            $bmp.Save($destJpg, $jpegCodec, $encParams)
            $ok = $true
          } finally { $g.Dispose(); $bmp.Dispose() }
        } finally { $img.Dispose() }
      } else {
        $err = "Chrome screenshot not generated"
      }
    } catch {
      $err = $_.Exception.Message
    }
  }

  $outBytes = if ($ok -and (Test-Path $destJpg)) { (Get-Item $destJpg).Length } else { 0 }
  Write-Host ("{0} | {1,-6} | {2,-11} | src={3}x{4} | out={5,7} B | {6}" -f $(if($ok){"OK "}else{"ERR"}), $code, $mode, $srcW, $srcH, $outBytes, $err)
  $report += [PSCustomObject]@{
    code = $code; ok = $ok; mode = $mode; rawFile = $f.Name; outFile = ($code + ".jpg");
    srcW = $srcW; srcH = $srcH; outBytes = $outBytes; note = $err
  }
}

$repPath = Join-Path $outDir "standardize_report.json"
$report | ConvertTo-Json -Depth 4 | Set-Content -Path $repPath -Encoding UTF8

# Build 4x5 Contact Sheets (20 per sheet) for visual QA
$okItems = $report | Where-Object { $_.ok }
$cols = 4; $rows = 5; $perSheet = $cols * $rows
$cellW = 360; $cellH = 400; $imgBox = 330; $pad = 15
$sheetW = $cols * $cellW; $sheetH = $rows * $cellH
$font = New-Object System.Drawing.Font("Segoe UI", 13, [System.Drawing.FontStyle]::Bold)
$brushBg = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 246, 248))
$brushTxt = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(20, 24, 30))
$penBorder = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(210, 215, 222), 1)

$sheetIdx = 1
for ($i = 0; $i -lt $okItems.Count; $i += $perSheet) {
  $slice = $okItems[$i..([Math]::Min($i + $perSheet - 1, $okItems.Count - 1))]
  $sheetBmp = New-Object System.Drawing.Bitmap($sheetW, $sheetH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($sheetBmp)
  try {
    $g.Clear([System.Drawing.Color]::FromArgb(236, 239, 244))
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    for ($k = 0; $k -lt $slice.Count; $k++) {
      $it = $slice[$k]
      $c = $k % $cols
      $r = [Math]::Floor($k / $cols)
      $cx = $c * $cellW
      $cy = $r * $cellH
      $g.FillRectangle([System.Drawing.Brushes]::White, $cx + 6, $cy + 6, $cellW - 12, $cellH - 12)
      $g.DrawRectangle($penBorder, $cx + 6, $cy + 6, $cellW - 12, $cellH - 12)
      $label = "{0} ({1}x{2})" -f $it.code, $it.srcW, $it.srcH
      $g.DrawString($label, $font, $brushTxt, [float]($cx + 14), [float]($cy + 12))
      $imgPath = Join-Path $outDir $it.outFile
      $im = [System.Drawing.Image]::FromFile($imgPath)
      try {
        $g.DrawImage($im, $cx + $pad, $cy + 44, $imgBox, $imgBox)
      } finally { $im.Dispose() }
    }
    $csOut = Join-Path $csDir ("sheet_{0:D2}.jpg" -f $sheetIdx)
    $sheetBmp.Save($csOut, $jpegCodec, $encParams)
    Write-Host ("CONTACT_SHEET: {0} ({1} items)" -f $csOut, $slice.Count)
  } finally {
    $g.Dispose()
    $sheetBmp.Dispose()
  }
  $sheetIdx++
}

$font.Dispose(); $brushBg.Dispose(); $brushTxt.Dispose(); $penBorder.Dispose()
Write-Host ("STANDARDIZE_DONE: {0}/{1} OK" -f $okItems.Count, $report.Count)
