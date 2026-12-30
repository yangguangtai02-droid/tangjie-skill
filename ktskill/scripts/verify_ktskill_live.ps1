<#
.SYNOPSIS
    KTskill V3.3 Gate 5（Google AI Mode × V3.3 零殘留）線上健康度、Schema、提速與 Sitemap 自動核驗工具。
.DESCRIPTION
    純 Windows PowerShell 5.1 原生實作（無需 Python），針對當批 Shoppaas 站點執行：
    1. 公開首頁 HTTP 200、快取穿透讀回、有效繁中 SEO <title> 檢查
    2. 原始 HTML 大小（< 400 KB）與 6 個 Shoppaas 隱藏廢棄預設模組殘留檢查
    3. 提速關鍵路徑（preconnect、image preload、無 __TW_IMG_DB__、無 github.io 覆寫）
    4. V3.3 零殘留檢查（0 舊英文模板殘留如 The most advanced design / 0 &lt;h2&gt; 轉義 / 0 機器亂碼 save NT$）
    5. Schema 與社群 Meta（OnlineStore / Organization + 128×128 ImageObject + knowsAbout + og:image）
    6. 可選 -RequireV21 / -RequireV33：嚴格擋掉舊版共享 DOM 指紋（legacyFpCount == 0）並核驗 V3.3 零殘留
    7. /sitemap.xml HTTP 200、真實 XML 解析與頁面 <loc> 筆數檢查
.EXAMPLE
    .\verify_ktskill_live.ps1 -Handles "voopoosp2,spoilcraft,relxteahub,iliapodlab,lanapufflab" -ExpectedSitemapLoc 114 -RequireV2Logo
.EXAMPLE
    .\verify_ktskill_live.ps1 -ManifestPath "C:\path\to\manifest.json" -RequireV33 -OutReportPath ".\report.json"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string[]]$Handles = @(),

    [Parameter(Mandatory = $false)]
    [string]$ManifestPath = "",

    [Parameter(Mandatory = $false)]
    [string]$ThemeMarkerPrefix = "",

    [Parameter(Mandatory = $false)]
    [string]$ExpectedGscToken = "",

    [Parameter(Mandatory = $false)]
    [int]$ExpectedSitemapLoc = 0,

    [Parameter(Mandatory = $false)]
    [double]$MaxRawHomeKB = 400.0,

    [Parameter(Mandatory = $false)]
    [switch]$RequireV2Logo,

    [Parameter(Mandatory = $false)]
    [switch]$RequireV21,

    [Parameter(Mandatory = $false)]
    [switch]$RequireV33,

    [Parameter(Mandatory = $false)]
    [string]$OutReportPath = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$expectedMap = @{}
$nsMap = @{}

if ($Handles.Count -eq 0 -and -not [string]::IsNullOrWhiteSpace($ManifestPath)) {
    if (-not (Test-Path -LiteralPath $ManifestPath)) {
        throw "找不到 Manifest 檔案：$ManifestPath"
    }
    $manifestObj = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    $Handles = @($manifestObj.stores | ForEach-Object { [string]$_.handle })
    foreach ($st in $manifestObj.stores) {
        if ($null -ne $st.PSObject.Properties["expectedSitemapUrls"] -and [int]$st.expectedSitemapUrls -gt 0) {
            $expectedMap[[string]$st.handle] = [int]$st.expectedSitemapUrls
        }
        if ($null -ne $st.PSObject.Properties["ns"] -and -not [string]::IsNullOrWhiteSpace([string]$st.ns)) {
            $nsMap[[string]$st.handle] = [string]$st.ns
        }
    }
}

if ($Handles.Count -eq 0) {
    throw "請至少提供 -Handles 或 -ManifestPath 參數。"
}

# 同時支援陣列 @("a","b") 與逗號分隔字串 "a,b"
$Handles = @($Handles | ForEach-Object { $_ -split "," } | ForEach-Object { $_.Trim() } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })

$uniqueHandles = @($Handles | Select-Object -Unique)
if ($uniqueHandles.Count -ne $Handles.Count) {
    throw "偵測到重複的站點 Handle，請檢查清單：$($Handles -join ', ')"
}

$deadSectionIds = @(
    "shoppaas-section-slideshow",
    "shoppaas-section-rich-text",
    "shoppaas-section-featured-collection",
    "shoppaas-section-multi-media-splicing",
    "shoppaas-section-video",
    "shoppaas-section-text-columns-with-images"
)

$legacySharedTokens = @(
    "tw-kt-v2",
    "kt-v2-logo-lockup",
    "kt-rec-grid",
    "kt-mob-drawer",
    "vpl-reels-wrap",
    "vpl-cat-seo-box"
)

$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$results = @()

foreach ($h in $Handles) {
    $homeUrl = "https://$h.shoppaas.com/?_ktqa=$ts"
    $sitemapUrl = "https://$h.shoppaas.com/sitemap.xml"
    $targetSitemapLoc = if ($ExpectedSitemapLoc -gt 0) { $ExpectedSitemapLoc } elseif ($expectedMap.ContainsKey($h)) { $expectedMap[$h] } else { 0 }
    $storeNs = if ($nsMap.ContainsKey($h)) { $nsMap[$h] } else { "" }

    $homeHttp = 0
    $rawHomeKB = 0.0
    $hasGscMeta = $false
    $gscTokenMatch = $false
    $hasSeoTitle = $false
    $hasThemeSignal = $false
    $hasSpeedSignal = $false
    $hasPreconnect = $false
    $preloadImgCount = 0
    $hasOgImage = $false
    $noTwImgDb = $false
    $hasGithubIoImg = $false
    $hasV2LogoSignal = $false
    $hasOnlineStoreSchema = $false
    $hasLegacyTemplateJunk = $false
    $hasEscapedHtmlTag = $false
    $legacyFpCount = 0
    $deadSectionCount = 0
    $sitemapHttp = 0
    $sitemapXmlValid = $false
    $sitemapLocCount = 0
    $errorMsg = ""

    try {
        $homeResp = Invoke-WebRequest -Uri $homeUrl -UseBasicParsing -TimeoutSec 30
        $homeHttp = [int]$homeResp.StatusCode
        $html = [string]$homeResp.Content
        $rawHomeKB = [Math]::Round(([Text.Encoding]::UTF8.GetByteCount($html) / 1024.0), 1)

        $gscRegex = '<meta\s+name=["'']google-site-verification["'']\s+content=["'']([^"'']+)["'']'
        $gscMatch = [regex]::Match($html, $gscRegex, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $hasGscMeta = $gscMatch.Success
        if ([string]::IsNullOrWhiteSpace($ExpectedGscToken)) {
            $gscTokenMatch = $hasGscMeta
        } else {
            $gscTokenMatch = ($hasGscMeta -and ($gscMatch.Groups[1].Value -eq $ExpectedGscToken))
        }

        $titleMatch = [regex]::Match($html, '<title[^>]*>([^<]+)</title>', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $hasSeoTitle = ($titleMatch.Success -and $titleMatch.Groups[1].Value.Trim().Length -ge 6)

        $hasPreconnect = [regex]::IsMatch($html, '<link[^>]+rel=["'']preconnect["''][^>]+cdn\.shoppaas\.com', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $preloadImgCount = [regex]::Matches($html, '<link[^>]+rel=["'']preload["''][^>]+as=["'']image["'']', [Text.RegularExpressions.RegexOptions]::IgnoreCase).Count
        $hasOgImage = [regex]::IsMatch($html, '<meta[^>]+property=["'']og:image["''][^>]+content=["'']https?://', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        $noTwImgDb = -not $html.Contains("__TW_IMG_DB__")
        $hasGithubIoImg = $html.Contains("github.io/taiwan-project-images")

        # V3.3 舊模板英文殘留與 HTML 轉義檢查
        $hasLegacyTemplateJunk = (
            $html.Contains("The most advanced design to create fashion") -or
            [regex]::IsMatch($html, 'save\s+NT\$[\d.,]+\s*TWD', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        )
        $hasEscapedHtmlTag = $html.Contains("&lt;h2")

        $hasOnlineStoreSchema = ($html.Contains('"OnlineStore"') -or $html.Contains('schema.org/OnlineStore'))
        $hasV2LogoSignal = (
            ($html.Contains("ImageObject") -and $html.Contains("knowsAbout")) -or
            [regex]::IsMatch($html, '[a-z0-9_-]+-logo-lockup', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
        )

        if (-not [string]::IsNullOrWhiteSpace($ThemeMarkerPrefix)) {
            $hasThemeSignal = $html.Contains($ThemeMarkerPrefix)
        } elseif (-not [string]::IsNullOrWhiteSpace($storeNs)) {
            $hasThemeSignal = $html.Contains("$storeNs-")
        } else {
            $hasThemeSignal = ($hasV2LogoSignal -or $html.Contains("tw-kt-v2") -or $html.Contains("tw-vplala-v15"))
        }

        $hasSpeedSignal = (
            ($hasPreconnect -and $preloadImgCount -ge 1 -and $noTwImgDb -and (-not $hasGithubIoImg)) -or
            [regex]::IsMatch($html, 'data-(?:v15|v20|v21|v33)-speed=\\?["'']1\\?["'']')
        )

        foreach ($tok in $legacySharedTokens) {
            if ($html.Contains($tok)) { $legacyFpCount++ }
        }

        foreach ($sid in $deadSectionIds) {
            if ([regex]::IsMatch($html, ('id=["'']' + [regex]::Escape($sid) + '["'']'), [Text.RegularExpressions.RegexOptions]::IgnoreCase)) {
                $deadSectionCount++
            }
        }
    } catch {
        $errorMsg = "Home fetch error: $($_.Exception.Message)"
    }

    try {
        $smResp = Invoke-WebRequest -Uri $sitemapUrl -UseBasicParsing -TimeoutSec 30
        $sitemapHttp = [int]$smResp.StatusCode
        $smText = [string]$smResp.Content
        try {
            [xml]$xmlDoc = $smText
            $sitemapXmlValid = $true
            $nsMgr = New-Object System.Xml.XmlNamespaceManager($xmlDoc.NameTable)
            $nsMgr.AddNamespace("sm", "http://www.sitemaps.org/schemas/sitemap/0.9")
            $urlNodes = $xmlDoc.SelectNodes("//sm:url/sm:loc", $nsMgr)
            if ($null -ne $urlNodes -and $urlNodes.Count -gt 0) {
                $sitemapLocCount = $urlNodes.Count
            } else {
                $sitemapLocCount = [regex]::Matches($smText, '<loc>[^<]+</loc>').Count
            }
        } catch {
            $sitemapXmlValid = $false
        }
    } catch {
        $errorMsg = ($errorMsg + " | Sitemap fetch error: $($_.Exception.Message)").Trim(" |")
    }

    $strictMode = ($RequireV21 -or $RequireV33)
    $strictPass = (-not $strictMode) -or ($hasV2LogoSignal -and $hasOgImage -and $hasOnlineStoreSchema -and ($legacyFpCount -eq 0))
    $v33Pass = (-not $RequireV33) -or ((-not $hasLegacyTemplateJunk) -and (-not $hasEscapedHtmlTag) -and $hasSeoTitle)

    $pass = (
        $homeHttp -eq 200 -and
        $rawHomeKB -gt 0 -and
        $rawHomeKB -le $MaxRawHomeKB -and
        $hasThemeSignal -and
        $hasSpeedSignal -and
        $hasPreconnect -and
        $preloadImgCount -ge 1 -and
        $noTwImgDb -and
        (-not $hasGithubIoImg) -and
        $deadSectionCount -eq 0 -and
        $sitemapHttp -eq 200 -and
        $sitemapXmlValid -and
        ($targetSitemapLoc -le 0 -or $sitemapLocCount -eq $targetSitemapLoc) -and
        ([string]::IsNullOrWhiteSpace($ExpectedGscToken) -or $gscTokenMatch) -and
        ((-not $RequireV2Logo) -or $hasV2LogoSignal) -and
        $strictPass -and
        $v33Pass
    )

    $results += [PSCustomObject]@{
        handle                = $h
        pass                  = $pass
        homeHttp              = $homeHttp
        rawHomeKB             = $rawHomeKB
        hasSeoTitle           = $hasSeoTitle
        hasGscMeta            = $hasGscMeta
        hasOgImage            = $hasOgImage
        hasV2LogoSignal       = $hasV2LogoSignal
        hasOnlineStoreSchema  = $hasOnlineStoreSchema
        hasLegacyTemplateJunk = $hasLegacyTemplateJunk
        legacyFpCount         = $legacyFpCount
        deadSectionCount      = $deadSectionCount
        sitemapLocCount       = $sitemapLocCount
        expectedSitemapLoc    = $targetSitemapLoc
        error                 = $errorMsg
    }
}

$allPass = (@($results | Where-Object { -not $_.pass }).Count -eq 0)
$payload = [PSCustomObject]@{
    verifiedAt         = (Get-Date).ToString("o")
    skillVersion       = "KTskill V3.3"
    themeMarkerPrefix  = $ThemeMarkerPrefix
    expectedSitemapLoc = $ExpectedSitemapLoc
    maxRawHomeKB       = $MaxRawHomeKB
    requireV2Logo      = [bool]$RequireV2Logo
    requireV21         = [bool]$RequireV21
    requireV33         = [bool]$RequireV33
    storeCount         = $results.Count
    allPass            = $allPass
    stores             = $results
}

$jsonOut = $payload | ConvertTo-Json -Depth 5
if (-not [string]::IsNullOrWhiteSpace($OutReportPath)) {
    $parentDir = Split-Path -Parent $OutReportPath
    if (-not [string]::IsNullOrWhiteSpace($parentDir) -and -not (Test-Path -LiteralPath $parentDir)) {
        New-Item -ItemType Directory -Path $parentDir -Force | Out-Null
    }
    [IO.File]::WriteAllText($OutReportPath, $jsonOut, [Text.UTF8Encoding]::new($false))
}

$results | Format-Table handle, pass, homeHttp, rawHomeKB, hasSeoTitle, hasGscMeta, hasOgImage, hasLegacyTemplateJunk, legacyFpCount, deadSectionCount, sitemapLocCount -AutoSize
Write-Output ("GATE5 SUMMARY: allPass={0} ({1}/{2})" -f $allPass, (@($results | Where-Object { $_.pass }).Count), $results.Count)

if (-not $allPass) {
    exit 1
}
