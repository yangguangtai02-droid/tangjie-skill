<#
.SYNOPSIS
    KTskill V2.0 Shoppaas 官方 .xlsx 匯入檔自動修補與預檢工具（零依賴 PowerShell 5.1）。
.DESCRIPTION
    移植並原生化「台灣算法2」patch_shoppaas_xlsx 排雷邏輯，不依賴 Python/openpyxl：
    1. 修補 .xlsx 壓縮包內所有 *.rels 的前導斜線（Target="/xl/..." -> Target="..."），
       根治 Shoppaas 後台 PHP open_basedir 匯入報錯。
    2. 檢查工作表 XML 是否誤含已棄用舊圖庫標記（cdn.shoppaas.com/uploads/c158e9eac1c26149/ 或 02_unique_originals/）。
    3. 驗證檔案體積不超過 Shoppaas 10 MB 單檔上傳上限。
.EXAMPLE
    .\patch_shoppaas_xlsx.ps1 -Path ".\import_store_a.xlsx"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string[]]$Path
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$bannedMarkers = @(
    "cdn.shoppaas.com/uploads/c158e9eac1c26149/",
    "02_unique_originals/"
)

foreach ($fp in $Path) {
    if (-not (Test-Path -LiteralPath $fp)) {
        throw "找不到檔案：$fp"
    }
    $fullPath = (Resolve-Path -LiteralPath $fp).Path
    $tmpPath = "$fullPath.patched.tmp"
    if (Test-Path -LiteralPath $tmpPath) { Remove-Item -LiteralPath $tmpPath -Force }

    $patchedRels = 0
    $bannedHits = @()

    $inZip = [System.IO.Compression.ZipFile]::OpenRead($fullPath)
    $outZip = [System.IO.Compression.ZipFile]::Open($tmpPath, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($entry in $inZip.Entries) {
            $newEntry = $outZip.CreateEntry($entry.FullName, [System.IO.Compression.CompressionLevel]::Optimal)
            $inStream = $entry.Open()
            $outStream = $newEntry.Open()
            try {
                if ($entry.FullName.EndsWith(".rels", [StringComparison]::OrdinalIgnoreCase)) {
                    $reader = New-Object System.IO.StreamReader($inStream, [Text.Encoding]::UTF8)
                    $txt = $reader.ReadToEnd()
                    $reader.Dispose()
                    if ($txt.Contains('Target="/')) {
                        $txt = $txt.Replace('Target="/xl/', 'Target="').Replace('Target="/', 'Target="')
                        $patchedRels++
                    }
                    $bytes = [Text.Encoding]::UTF8.GetBytes($txt)
                    $outStream.Write($bytes, 0, $bytes.Length)
                } else {
                    $ms = New-Object System.IO.MemoryStream
                    $inStream.CopyTo($ms)
                    $rawBytes = $ms.ToArray()
                    $ms.Dispose()
                    if ($entry.FullName.EndsWith(".xml", [StringComparison]::OrdinalIgnoreCase)) {
                        $xmlTxt = [Text.Encoding]::UTF8.GetString($rawBytes)
                        foreach ($m in $bannedMarkers) {
                            if ($xmlTxt.Contains($m)) {
                                $bannedHits += "$($entry.FullName):$m"
                            }
                        }
                    }
                    $outStream.Write($rawBytes, 0, $rawBytes.Length)
                }
            } finally {
                $outStream.Dispose()
                $inStream.Dispose()
            }
        }
    } finally {
        $outZip.Dispose()
        $inZip.Dispose()
    }

    Move-Item -LiteralPath $tmpPath -Destination $fullPath -Force

    # 覆驗：確認所有 .rels 已無 Target="/
    $verifyZip = [System.IO.Compression.ZipFile]::OpenRead($fullPath)
    try {
        foreach ($e in $verifyZip.Entries) {
            if ($e.FullName.EndsWith(".rels", [StringComparison]::OrdinalIgnoreCase)) {
                $r = New-Object System.IO.StreamReader($e.Open(), [Text.Encoding]::UTF8)
                $t = $r.ReadToEnd()
                $r.Dispose()
                if ($t.Contains('Target="/')) {
                    throw "修補覆驗失敗：$($e.FullName) 仍殘留前導斜線 Target='/"
                }
            }
        }
    } finally {
        $verifyZip.Dispose()
    }

    $sizeKB = [Math]::Round(((Get-Item -LiteralPath $fullPath).Length / 1024.0), 1)
    Write-Output ("PASS: {0} ({1} KB) | patchedRels={2}" -f (Split-Path -Leaf $fullPath), $sizeKB, $patchedRels)
    if ($bannedHits.Count -gt 0) {
        throw ("偵測到已棄用舊圖庫網址，請全面改用 03_recomposed_gallery 或 short_cdn_map_74.json：{0}" -f ($bannedHits -join ", "))
    }
    if ($sizeKB -gt 10240) {
        throw "檔案體積 ${sizeKB} KB 超過 Shoppaas 10 MB 單檔匯入上限！"
    }
}
