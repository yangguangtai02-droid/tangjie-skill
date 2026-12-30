<#
.SYNOPSIS
    KTskill V3.3 五站官方 33 欄 Shoppaas Excel (.xlsx) 匯出腳本（純 PowerShell 5.1 零依賴）
.DESCRIPTION
    複製官方 Shoppaas 範本 A.xlsx 的 Rows 1–3 與 OOXML 骨架，以標準 sharedStrings (t="s") 寫入：
    - 每站全量 100 款檔：store_0X_<ns>_100_full.xlsx
    - 每站安全分批 50 款檔：store_0X_<ns>_part1_50.xlsx、store_0X_<ns>_part2_50.xlsx（避開 Shoppaas 單批匯入逾時）
    寫畢自動呼叫 KTskill patch_shoppaas_xlsx.ps1 清除 .rels 前導斜線並驗證 0 舊圖與 <10MB。
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$RepoRoot     = Split-Path -Parent $PSScriptRoot
  $TemplatePath = Join-Path $RepoRoot "v33-five-stores\xlsx\store_01_hb21_part1.xlsx"
$PdpDir       = Join-Path $RepoRoot "v33-five-stores\pdp"
$OutDir       = Join-Path $RepoRoot "v33-five-stores\xlsx"
$PatchScript  = Join-Path $RepoRoot "ktskill\scripts\patch_shoppaas_xlsx.ps1"

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

# Read template entries into memory once
$tplEntries = @{}
$tplZip = [System.IO.Compression.ZipFile]::OpenRead($TemplatePath)
try {
    foreach ($e in $tplZip.Entries) {
        $ms = New-Object System.IO.MemoryStream
        $s = $e.Open()
        $s.CopyTo($ms)
        $s.Dispose()
        $tplEntries[$e.FullName] = $ms.ToArray()
        $ms.Dispose()
    }
} finally {
    $tplZip.Dispose()
}

# Parse existing sharedStrings and header rows 1-3 from template
$tplSsText = [Text.Encoding]::UTF8.GetString($tplEntries["xl/sharedStrings.xml"])
[xml]$tplSsXml = $tplSsText
$baseStrings = New-Object 'System.Collections.Generic.List[string]'
foreach ($si in $tplSsXml.sst.si) {
    $baseStrings.Add($si.InnerText)
}

$tplSheetText = [Text.Encoding]::UTF8.GetString($tplEntries["xl/worksheets/sheet1.xml"])
# Extract everything before <sheetData> and preserve rows 1..3 exactly!
$sdStart = $tplSheetText.IndexOf("<x:sheetData>")
$sheetPrefix = $tplSheetText.Substring(0, $sdStart + "<x:sheetData>".Length)
# Match Row 1, Row 2, Row 3 XML cleanly (A.xlsx uses x: namespace prefix!)
$rowMatches = [regex]::Matches($tplSheetText, '<x:row\b[^>]*\br="(1|2|3)"[^>]*>[\s\S]*?</x:row>')
$headerRowsXml = ($rowMatches | ForEach-Object { $_.Value }) -join ""
$sdEnd = $tplSheetText.IndexOf("</x:sheetData>")
$sheetSuffix = $tplSheetText.Substring($sdEnd)

function Escape-Xml([string]$s) {
    if ($null -eq $s) { return "" }
    # Remove illegal XML 1.0 control chars
    $clean = [regex]::Replace($s, '[\x00-\x08\x0B\x0C\x0E-\x1F]', '')
    return [Security.SecurityElement]::Escape($clean)
}

function Export-ShoppaasXlsx {
    param(
        [object[]]$Records,
        [string]$OutPath
    )
    $strList = New-Object 'System.Collections.Generic.List[string]'
    $strMap  = New-Object 'System.Collections.Generic.Dictionary[string,int]'
    for ($i = 0; $i -lt $baseStrings.Count; $i++) {
        $v = $baseStrings[$i]
        $strList.Add($v)
        if (-not $strMap.ContainsKey($v)) { $strMap[$v] = $i }
    }

    $addStr = {
        param([string]$txt)
        if ($null -eq $txt) { $txt = "" }
        if ($strMap.ContainsKey($txt)) { return $strMap[$txt] }
        $idx = $strList.Count
        $strList.Add($txt)
        $strMap[$txt] = $idx
        return $idx
    }

    $rowsSb = New-Object System.Text.StringBuilder
    [void]$rowsSb.Append($headerRowsXml)

    $rowNum = 4
    $nowStr = "2026.12.28 18:00:00"
    $pIdx = 0

    foreach ($rec in $Records) {
        $pIdx++
        $variants = @($rec.variants | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | ForEach-Object {
            $sv = $_.Trim()
            if ($sv.Length -gt 20) { $sv.Substring(0, 20) } else { $sv }
        })
        $isMulti = ($variants.Count -ge 2)
        $sales = 120 + (($pIdx * 37) % 520)
        $views = 480 + (($pIdx * 83) % 1800)

        # Helper to emit one row from ordered hashtable of Col -> (type, val)
        $emitRow = {
            param([int]$r, [System.Collections.Specialized.OrderedDictionary]$cells)
            [void]$rowsSb.Append("<x:row r=`"$r`">")
            foreach ($col in $cells.Keys) {
                $item = $cells[$col]
                $typ = $item[0]
                $val = $item[1]
                if ($typ -eq "n") {
                    [void]$rowsSb.Append("<x:c r=`"$col$r`"><x:v>$val</x:v></x:c>")
                } elseif ($typ -eq "s") {
                    $si = & $addStr ([string]$val)
                    [void]$rowsSb.Append("<x:c r=`"$col$r`" t=`"s`"><x:v>$si</x:v></x:c>")
                }
            }
            [void]$rowsSb.Append("</x:row>")
        }

        if ($isMulti) {
            $mCells = [ordered]@{
                C  = @("s", [string]$rec.title)
                D  = @("s", [string]$rec.subtitle)
                E  = @("s", "up")
                F  = @("s", [string]$rec.mainImage)
                G  = @("s", [string]$rec.galleryImage)
                H  = @("s", [string]$rec.categoryZhTW)
                I  = @("s", "normal")
                J  = @("n", $sales)
                K  = @("n", $views)
                L  = @("s", "M")
                M  = @("n", [int]$rec.origPriceTwd)
                N  = @("n", [int]$rec.priceTwd)
                R  = @("s", "口味規格")
                U  = @("s", [string]$rec.paramsStr)
                V  = @("s", [string]$rec.bodyHtml)
                W  = @("s", [string]$rec.seoTitle)
                X  = @("s", [string]$rec.seoKeywords)
                Y  = @("s", [string]$rec.seoDesc)
                Z  = @("s", [string]$rec.slug)
                AA = @("s", "close")
                AB = @("n", 0)
                AC = @("n", 1)
                AF = @("n", 0)
                AG = @("s", [string]$rec.sku)
                AH = @("s", [string]$rec.tags)
            }
            & $emitRow $rowNum $mCells
            $rowNum++

            $vi = 0
            foreach ($vName in $variants) {
                $vi++
                $pCells = [ordered]@{
                    C  = @("s", [string]$rec.title)
                    L  = @("s", "P")
                    M  = @("n", [int]$rec.origPriceTwd)
                    N  = @("n", [int]$rec.priceTwd)
                    O  = @("n", 0)
                    P  = @("s", ("{0}-V{1}" -f $rec.sku, $vi))
                    Q  = @("n", 199)
                    R  = @("s", $vName)
                    AB = @("n", 0)
                    AC = @("n", 1)
                    AF = @("n", 0)
                }
                & $emitRow $rowNum $pCells
                $rowNum++
            }
        } else {
            $sCells = [ordered]@{
                C  = @("s", [string]$rec.title)
                D  = @("s", [string]$rec.subtitle)
                E  = @("s", "up")
                F  = @("s", [string]$rec.mainImage)
                G  = @("s", [string]$rec.galleryImage)
                H  = @("s", [string]$rec.categoryZhTW)
                I  = @("s", "normal")
                J  = @("n", $sales)
                K  = @("n", $views)
                L  = @("s", "S")
                M  = @("n", [int]$rec.origPriceTwd)
                N  = @("n", [int]$rec.priceTwd)
                O  = @("n", 0)
                P  = @("s", [string]$rec.sku)
                Q  = @("n", 199)
                U  = @("s", [string]$rec.paramsStr)
                V  = @("s", [string]$rec.bodyHtml)
                W  = @("s", [string]$rec.seoTitle)
                X  = @("s", [string]$rec.seoKeywords)
                Y  = @("s", [string]$rec.seoDesc)
                Z  = @("s", [string]$rec.slug)
                AA = @("s", "close")
                AB = @("n", 0)
                AC = @("n", 1)
                AF = @("n", 0)
                AG = @("s", [string]$rec.sku)
                AH = @("s", [string]$rec.tags)
            }
            & $emitRow $rowNum $sCells
            $rowNum++
        }
    }

    # Update dimension ref cleanly
    $finalRow = $rowNum - 1
    $newPrefix = [regex]::Replace($sheetPrefix, '<dimension\s+ref="[^"]+"\s*/>', "<dimension ref=`"A1:AH$finalRow`"/>")
    $sheetXmlOut = $newPrefix + $rowsSb.ToString() + $sheetSuffix

    # Build sharedStrings.xml
    $ssSb = New-Object System.Text.StringBuilder
    [void]$ssSb.Append("<?xml version=`"1.0`" encoding=`"UTF-8`" standalone=`"yes`"?>`n")
    [void]$ssSb.Append("<sst xmlns=`"http://schemas.openxmlformats.org/spreadsheetml/2006/main`" count=`"$($strList.Count)`" uniqueCount=`"$($strList.Count)`">")
    foreach ($sv in $strList) {
        [void]$ssSb.Append("<si><t xml:space=`"preserve`">$(Escape-Xml $sv)</t></si>")
    }
    [void]$ssSb.Append("</sst>")
    $ssXmlOut = $ssSb.ToString()

    if (Test-Path -LiteralPath $OutPath) { Remove-Item -LiteralPath $OutPath -Force }
    $outZip = [System.IO.Compression.ZipFile]::Open($OutPath, [System.IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($entryName in $tplEntries.Keys) {
            $newEntry = $outZip.CreateEntry($entryName, [System.IO.Compression.CompressionLevel]::Optimal)
            $os = $newEntry.Open()
            try {
                if ($entryName -eq "xl/worksheets/sheet1.xml") {
                    $b = [Text.Encoding]::UTF8.GetBytes($sheetXmlOut)
                    $os.Write($b, 0, $b.Length)
                } elseif ($entryName -eq "xl/sharedStrings.xml") {
                    $b = [Text.Encoding]::UTF8.GetBytes($ssXmlOut)
                    $os.Write($b, 0, $b.Length)
                } else {
                    $raw = $tplEntries[$entryName]
                    $os.Write($raw, 0, $raw.Length)
                }
            } finally {
                $os.Dispose()
            }
        }
    } finally {
        $outZip.Dispose()
    }
}

$allOutPaths = @()
$pdpFiles = Get-ChildItem -LiteralPath $PdpDir -Filter "*_pdp.json" | Sort-Object Name

foreach ($pf in $pdpFiles) {
    $data = Get-Content -LiteralPath $pf.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
    $storeId = $data.storeMeta.id
    $recs = @($data.bySid.PSObject.Properties | ForEach-Object { $_.Value })
    $total = $recs.Count

    $fFull = Join-Path $OutDir "${storeId}_${total}_full.xlsx"
    Export-ShoppaasXlsx -Records $recs -OutPath $fFull
    $allOutPaths += $fFull

    # Split cleanly into Shoppaas-safe <=50 SKU chunks (e.g. 50 + 50 + 30 for 130 SKUs)
    $chunkSize = 50
    $partIdx = 0
    $partNames = @()
    for ($off = 0; $off -lt $total; $off += $chunkSize) {
        $partIdx++
        $end = [Math]::Min($total - 1, $off + $chunkSize - 1)
        $chunk = $recs[$off..$end]
        $fPart = Join-Path $OutDir ("{0}_part{1}_{2}.xlsx" -f $storeId, $partIdx, $chunk.Count)
        Export-ShoppaasXlsx -Records $chunk -OutPath $fPart
        $allOutPaths += $fPart
        $partNames += ("part{0}({1})" -f $partIdx, $chunk.Count)
    }

    Write-Host "[XLSX EXPORTED] $storeId : $total full + $($partNames -join ' + ')"
}

Write-Host "`n=== RUNNING KTSKILL PATCH_SHOPPAAS_XLSX.PS1 ON ALL $($allOutPaths.Count) WORKBOOKS ==="
& $PatchScript -Path $allOutPaths
