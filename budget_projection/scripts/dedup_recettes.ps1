####################################################################
# Script de déduplication et restauration correcte
# - Supprime TOUTES les recettes
# - Insère UNE SEULE recette par code+année  
#   (sur la rubrique "stable" de CAD-2026-2030)
####################################################################

$baseUrl = "http://localhost:8082/api"

function Invoke-Api($method, $path, $body) {
    $url = "$baseUrl$path"
    try {
        if ($body) {
            $json = $body | ConvertTo-Json -Compress
            $resp = Invoke-WebRequest -Uri $url -Method $method -Body $json -ContentType "application/json" -UseBasicParsing
        }
        else {
            $resp = Invoke-WebRequest -Uri $url -Method $method -UseBasicParsing
        }
        return $resp.Content | ConvertFrom-Json
    }
    catch {
        return $null
    }
}

Write-Host "=== DEDUPLICATION RECETTES ===" -ForegroundColor Cyan

# 1) Supprimer TOUTES les recettes
Write-Host "`n1. Suppression complete..."
$all = Invoke-Api "GET" "/regie/data/recettes"
Write-Host "   $($all.Count) recettes a supprimer"
foreach ($r in $all) {
    try { Invoke-WebRequest -Uri "$baseUrl/regie/data/recettes/$($r.id)" -Method DELETE -UseBasicParsing | Out-Null } catch {}
}
Write-Host "   Fait." -ForegroundColor Green

# 2) Charger les rubriques et trouver la "stable" (CAD-2026-2030) pour chaque code
$rubriques = Invoke-Api "GET" "/regie/param/rubriques"
$stableRub = @{}
foreach ($r in $rubriques) {
    # Priorite: cadrage CAD-2026-2030, sinon CAD-2016
    if (-not $stableRub.ContainsKey($r.code)) {
        $stableRub[$r.code] = $r
    }
    if ($r.cadrage.id -eq "CAD-2026-2030") {
        $stableRub[$r.code] = $r  # priorite absolue
    }
}
Write-Host "`n2. Rubriques stables identifiees: $($stableRub.Count)"

# 3) Donnees initiales exactes (une seule fois par code+annee)
$recettes = @{
    "IS"    = @(
        @{a = 2016; m = 320000000000 }, @{a = 2017; m = 335000000000 }, @{a = 2018; m = 350000000000 },
        @{a = 2019; m = 365000000000 }, @{a = 2020; m = 340000000000 }, @{a = 2021; m = 370000000000 },
        @{a = 2022; m = 395000000000 }, @{a = 2023; m = 420000000000 }, @{a = 2024; m = 445000000000 },
        @{a = 2025; m = 470000000000 }
    )
    "IR"    = @(
        @{a = 2016; m = 180000000000 }, @{a = 2017; m = 188000000000 }, @{a = 2018; m = 195000000000 },
        @{a = 2019; m = 205000000000 }, @{a = 2020; m = 198000000000 }, @{a = 2021; m = 210000000000 },
        @{a = 2022; m = 222000000000 }, @{a = 2023; m = 235000000000 }, @{a = 2024; m = 248000000000 },
        @{a = 2025; m = 262000000000 }
    )
    "TVA"   = @(
        @{a = 2016; m = 420000000000 }, @{a = 2017; m = 438000000000 }, @{a = 2018; m = 455000000000 },
        @{a = 2019; m = 475000000000 }, @{a = 2020; m = 450000000000 }, @{a = 2021; m = 490000000000 },
        @{a = 2022; m = 520000000000 }, @{a = 2023; m = 550000000000 }, @{a = 2024; m = 585000000000 },
        @{a = 2025; m = 620000000000 }
    )
    "DD"    = @(
        @{a = 2016; m = 210000000000 }, @{a = 2017; m = 220000000000 }, @{a = 2018; m = 230000000000 },
        @{a = 2019; m = 242000000000 }, @{a = 2020; m = 225000000000 }, @{a = 2021; m = 250000000000 },
        @{a = 2022; m = 265000000000 }, @{a = 2023; m = 280000000000 }, @{a = 2024; m = 295000000000 },
        @{a = 2025; m = 312000000000 }
    )
    "TC"    = @(
        @{a = 2016; m = 150000000000 }, @{a = 2017; m = 158000000000 }, @{a = 2018; m = 165000000000 },
        @{a = 2019; m = 172000000000 }, @{a = 2020; m = 160000000000 }, @{a = 2021; m = 178000000000 },
        @{a = 2022; m = 188000000000 }, @{a = 2023; m = 198000000000 }, @{a = 2024; m = 209000000000 },
        @{a = 2025; m = 221000000000 }
    )
    "DOM"   = @(
        @{a = 2016; m = 45000000000 }, @{a = 2017; m = 47000000000 }, @{a = 2018; m = 49000000000 },
        @{a = 2019; m = 51500000000 }, @{a = 2020; m = 48000000000 }, @{a = 2021; m = 53000000000 },
        @{a = 2022; m = 56000000000 }, @{a = 2023; m = 59000000000 }, @{a = 2024; m = 62500000000 },
        @{a = 2025; m = 66000000000 }
    )
    "ACC"   = @(
        @{a = 2016; m = 28000000000 }, @{a = 2017; m = 29500000000 }, @{a = 2018; m = 31000000000 },
        @{a = 2019; m = 32500000000 }, @{a = 2020; m = 30000000000 }, @{a = 2021; m = 33500000000 },
        @{a = 2022; m = 35500000000 }, @{a = 2023; m = 37500000000 }, @{a = 2024; m = 39800000000 },
        @{a = 2025; m = 42000000000 }
    )
    "AM"    = @(
        @{a = 2016; m = 22000000000 }, @{a = 2017; m = 23500000000 }, @{a = 2018; m = 24500000000 },
        @{a = 2019; m = 25500000000 }, @{a = 2020; m = 23000000000 }, @{a = 2021; m = 26500000000 },
        @{a = 2022; m = 28000000000 }, @{a = 2023; m = 29500000000 }, @{a = 2024; m = 31000000000 },
        @{a = 2025; m = 33000000000 }
    )
    "PROD"  = @(
        @{a = 2016; m = 16000000000 }, @{a = 2017; m = 16800000000 }, @{a = 2018; m = 17500000000 },
        @{a = 2019; m = 18200000000 }, @{a = 2020; m = 17000000000 }, @{a = 2021; m = 19000000000 },
        @{a = 2022; m = 20000000000 }, @{a = 2023; m = 21000000000 }, @{a = 2024; m = 22200000000 },
        @{a = 2025; m = 23500000000 }
    )
    "CACAO" = @(
        @{a = 2016; m = 160000000000 }, @{a = 2017; m = 170000000000 }, @{a = 2018; m = 175000000000 },
        @{a = 2019; m = 190000000000 }, @{a = 2020; m = 178000000000 }, @{a = 2021; m = 200000000000 },
        @{a = 2022; m = 215000000000 }, @{a = 2023; m = 228000000000 }, @{a = 2024; m = 240000000000 },
        @{a = 2025; m = 255000000000 }
    )
    "CAFE"  = @(
        @{a = 2016; m = 42000000000 }, @{a = 2017; m = 44000000000 }, @{a = 2018; m = 45500000000 },
        @{a = 2019; m = 47000000000 }, @{a = 2020; m = 45000000000 }, @{a = 2021; m = 48500000000 },
        @{a = 2022; m = 50500000000 }, @{a = 2023; m = 52000000000 }, @{a = 2024; m = 54500000000 },
        @{a = 2025; m = 57000000000 }
    )
    "BAN"   = @(
        @{a = 2019; m = 18000000000 }, @{a = 2020; m = 16500000000 }, @{a = 2021; m = 19000000000 },
        @{a = 2022; m = 20500000000 }, @{a = 2023; m = 21500000000 }, @{a = 2024; m = 23000000000 },
        @{a = 2025; m = 24500000000 }
    )
    "PET"   = @(
        @{a = 2018; m = 60000000000 }, @{a = 2019; m = 65000000000 }, @{a = 2020; m = 42000000000 },
        @{a = 2021; m = 70000000000 }, @{a = 2022; m = 82000000000 }, @{a = 2023; m = 78000000000 },
        @{a = 2024; m = 83000000000 }, @{a = 2025; m = 88000000000 }
    )
    "OR"    = @(
        @{a = 2017; m = 25000000000 }, @{a = 2018; m = 27000000000 }, @{a = 2019; m = 29000000000 },
        @{a = 2020; m = 31000000000 }, @{a = 2021; m = 33000000000 }, @{a = 2022; m = 36000000000 },
        @{a = 2023; m = 34000000000 }, @{a = 2024; m = 38000000000 }, @{a = 2025; m = 41000000000 }
    )
}

# 4) Inserer UNE recette par code+annee sur la rubrique stable
Write-Host "`n3. Insertion (1 recette par code+annee)..."
$inserted = 0
foreach ($code in $recettes.Keys) {
    $rub = $stableRub[$code]
    if (-not $rub) {
        Write-Host "  ! $code: pas de rubrique" -ForegroundColor Yellow
        continue
    }
    Write-Host "  $code -> $($rub.id) (cadrage=$($rub.cadrage.id))"
    foreach ($entry in $recettes[$code]) {
        $result = Invoke-Api "POST" "/regie/data/recettes" @{
            rubriqueId = $rub.id
            annee      = $entry.a
            montant    = $entry.m
        }
        if ($result) { $inserted++ }
    }
}

Write-Host "`n=== RESULTAT ===" -ForegroundColor Cyan
Write-Host "Recettes inserees: $inserted" -ForegroundColor Green

# Verification: 0 doublons
$final = Invoke-Api "GET" "/regie/data/recettes"
$dups = ($final | Group-Object { "$($_.rubrique.code)|$($_.annee)" } | Where-Object { $_.Count -gt 1 }).Count
Write-Host "Total recettes: $($final.Count)"
Write-Host "Doublons restants: $dups" -ForegroundColor $(if ($dups -eq 0) { 'Green' }else { 'Red' })
