# Script de correction des doublons de recettes historiques - Version Simplifiee

$baseUrl = "http://localhost:8082/api"

Write-Host "=== CORRECTION DOUBLONS RECETTES (v3) ===" -ForegroundColor Cyan

# 1. Suppression
Write-Host "1. Suppression..."
try {
    $url = $baseUrl + "/regie/data/recettes"
    $all = Invoke-RestMethod -Uri $url -Method GET -TimeoutSec 30
    $count = $all.Count
    Write-Host ("   Total: " + $count)
    
    $deleted = 0
    foreach ($r in $all) {
        try {
            $url = $baseUrl + "/regie/data/recettes/" + $r.id
            Invoke-RestMethod -Uri $url -Method DELETE -TimeoutSec 5 | Out-Null
            $deleted++
            if ($deleted % 50 -eq 0) { Write-Host ("   Deleted " + $deleted) }
        }
        catch {
            Write-Host ("   Err del " + $r.id) -ForegroundColor Red
        }
    }
    Write-Host "   Suppression terminee." -ForegroundColor Green
}
catch {
    Write-Host ("   Err GET: " + $_) -ForegroundColor Red
}

# 2. Rubriques
Write-Host "2. Rubriques..."
try {
    $url = $baseUrl + "/regie/param/rubriques"
    $rubriques = Invoke-RestMethod -Uri $url -Method GET -TimeoutSec 30
    $targetRubs = @{}

    foreach ($r in $rubriques) {
        $code = $r.code
        if (-not $targetRubs.ContainsKey($code)) {
            $targetRubs[$code] = $r
        }
        if ($r.cadrage.id -eq "CAD-2026-2030") {
            $targetRubs[$code] = $r
        }
    }
    Write-Host ("   Codes uniques: " + $targetRubs.Count)
}
catch {
    Write-Host ("   Err Rubriques: " + $_) -ForegroundColor Red
    exit 1
}

# 3. Data
$data = @{
    "IS"    = @(320, 335, 350, 365, 340, 370, 395, 420, 445, 470)
    "IR"    = @(180, 188, 195, 205, 198, 210, 222, 235, 248, 262)
    "TVA"   = @(420, 438, 455, 475, 450, 490, 520, 550, 585, 620)
    "DD"    = @(210, 220, 230, 242, 225, 250, 265, 280, 295, 312)
    "TC"    = @(150, 158, 165, 172, 160, 178, 188, 198, 209, 221)
    "DOM"   = @(45, 47, 49, 51.5, 48, 53, 56, 59, 62.5, 66)
    "ACC"   = @(28, 29.5, 31, 32.5, 30, 33.5, 35.5, 37.5, 39.8, 42)
    "AM"    = @(22, 23.5, 24.5, 25.5, 23, 26.5, 28, 29.5, 31, 33)
    "PROD"  = @(16, 16.8, 17.5, 18.2, 17, 19, 20, 21, 22.2, 23.5)
    "CACAO" = @(160, 170, 175, 190, 178, 200, 215, 228, 240, 255)
    "CAFE"  = @(42, 44, 45.5, 47, 45, 48.5, 50.5, 52, 54.5, 57)
    "BAN"   = @(0, 0, 0, 18, 16.5, 19, 20.5, 21.5, 23, 24.5)
    "PET"   = @(0, 0, 60, 65, 42, 70, 82, 78, 83, 88)
    "OR"    = @(0, 25, 27, 29, 31, 33, 36, 34, 38, 41)
}

# 4. Insertion
Write-Host "3. Insertion..."
$inserted = 0
foreach ($code in $data.Keys) {
    if (-not $targetRubs.ContainsKey($code)) {
        Write-Host ("   Skip " + $code) -ForegroundColor Yellow
        continue
    }
    try {
        $rub = $targetRubs[$code]
        $vals = $data[$code]
        
        for ($i = 0; $i -lt 10; $i++) {
            $year = 2016 + $i
            $val = $vals[$i]
            
            if ($val -eq 0) { continue }
            
            $montant = $val * 1000000000
            
            $payload = @{
                rubriqueId = $rub.id
                annee      = $year
                montant    = $montant
            } | ConvertTo-Json -Compress
            
            $url = $baseUrl + "/regie/data/recettes"
            Invoke-RestMethod -Uri $url -Method POST -Body $payload -ContentType "application/json" -TimeoutSec 5 | Out-Null
            $inserted++
        }
        Write-Host ("   OK " + $code)
    }
    catch {
        Write-Host ("   Err " + $code + ": " + $_) -ForegroundColor Red
    }
}

Write-Host ("Done: " + $inserted) -ForegroundColor Green
