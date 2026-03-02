####################################################################
# Script de restauration des recettes historiques initiales
# Supprime les recettes générées aléatoirement et insère 
# les valeurs exactes de data_local.sql pour chaque rubrique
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
        Write-Host "  ERR $method $path : $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

Write-Host "=== RESTAURATION DES RECETTES INITIALES ===" -ForegroundColor Cyan

# 1) Supprimer TOUTES les recettes existantes
Write-Host "`n1. Suppression des recettes existantes..."
$existingRecettes = Invoke-Api "GET" "/regie/data/recettes"
Write-Host "   Recettes a supprimer: $($existingRecettes.Count)"
$deleted = 0
foreach ($rec in $existingRecettes) {
    try {
        Invoke-WebRequest -Uri "$baseUrl/regie/data/recettes/$($rec.id)" -Method DELETE -UseBasicParsing | Out-Null
        $deleted++
    }
    catch {}
}
Write-Host "   Supprimees: $deleted" -ForegroundColor Green

# 2) Charger les rubriques par code
$rubriques = Invoke-Api "GET" "/regie/param/rubriques"
$rubByCode = @{}
foreach ($r in $rubriques) {
    # On prend la première rubrique trouvée pour chaque code
    if (-not $rubByCode.ContainsKey($r.code)) {
        $rubByCode[$r.code] = $r
    }
}
Write-Host "`n2. Rubriques chargees: $($rubByCode.Count) codes uniques"

# 3) Données initiales exactes de data_local.sql
# Valeurs en FCFA exactes
$recettesInitiales = @(
    # IS (Impôt sur les sociétés) - REG-IMP
    @{code = "IS"; data = @(
            @{annee = 2016; montant = 320000000000 },
            @{annee = 2017; montant = 335000000000 },
            @{annee = 2018; montant = 350000000000 },
            @{annee = 2019; montant = 365000000000 },
            @{annee = 2020; montant = 340000000000 },
            @{annee = 2021; montant = 370000000000 },
            @{annee = 2022; montant = 395000000000 },
            @{annee = 2023; montant = 420000000000 },
            @{annee = 2024; montant = 445000000000 },
            @{annee = 2025; montant = 470000000000 }
        )
    },
    # IR (Impôt sur le revenu) - REG-IMP
    @{code = "IR"; data = @(
            @{annee = 2016; montant = 180000000000 },
            @{annee = 2017; montant = 188000000000 },
            @{annee = 2018; montant = 195000000000 },
            @{annee = 2019; montant = 205000000000 },
            @{annee = 2020; montant = 198000000000 },
            @{annee = 2021; montant = 210000000000 },
            @{annee = 2022; montant = 222000000000 },
            @{annee = 2023; montant = 235000000000 },
            @{annee = 2024; montant = 248000000000 },
            @{annee = 2025; montant = 262000000000 }
        )
    },
    # TVA - REG-IMP
    @{code = "TVA"; data = @(
            @{annee = 2016; montant = 420000000000 },
            @{annee = 2017; montant = 438000000000 },
            @{annee = 2018; montant = 455000000000 },
            @{annee = 2019; montant = 475000000000 },
            @{annee = 2020; montant = 450000000000 },
            @{annee = 2021; montant = 490000000000 },
            @{annee = 2022; montant = 520000000000 },
            @{annee = 2023; montant = 550000000000 },
            @{annee = 2024; montant = 585000000000 },
            @{annee = 2025; montant = 620000000000 }
        )
    },
    # DD (Droits de douane) - REG-DOU
    @{code = "DD"; data = @(
            @{annee = 2016; montant = 210000000000 },
            @{annee = 2017; montant = 220000000000 },
            @{annee = 2018; montant = 230000000000 },
            @{annee = 2019; montant = 242000000000 },
            @{annee = 2020; montant = 225000000000 },
            @{annee = 2021; montant = 250000000000 },
            @{annee = 2022; montant = 265000000000 },
            @{annee = 2023; montant = 280000000000 },
            @{annee = 2024; montant = 295000000000 },
            @{annee = 2025; montant = 312000000000 }
        )
    },
    # TC (Taxes à l'importation) - REG-DOU
    @{code = "TC"; data = @(
            @{annee = 2016; montant = 150000000000 },
            @{annee = 2017; montant = 158000000000 },
            @{annee = 2018; montant = 165000000000 },
            @{annee = 2019; montant = 172000000000 },
            @{annee = 2020; montant = 160000000000 },
            @{annee = 2021; montant = 178000000000 },
            @{annee = 2022; montant = 188000000000 },
            @{annee = 2023; montant = 198000000000 },
            @{annee = 2024; montant = 209000000000 },
            @{annee = 2025; montant = 221000000000 }
        )
    },
    # DOM (Droits de manutention) - REG-PORT
    @{code = "DOM"; data = @(
            @{annee = 2016; montant = 45000000000 },
            @{annee = 2017; montant = 47000000000 },
            @{annee = 2018; montant = 49000000000 },
            @{annee = 2019; montant = 51500000000 },
            @{annee = 2020; montant = 48000000000 },
            @{annee = 2021; montant = 53000000000 },
            @{annee = 2022; montant = 56000000000 },
            @{annee = 2023; montant = 59000000000 },
            @{annee = 2024; montant = 62500000000 },
            @{annee = 2025; montant = 66000000000 }
        )
    },
    # ACC (Accostage et stationnement) - REG-PORT
    @{code = "ACC"; data = @(
            @{annee = 2016; montant = 28000000000 },
            @{annee = 2017; montant = 29500000000 },
            @{annee = 2018; montant = 31000000000 },
            @{annee = 2019; montant = 32500000000 },
            @{annee = 2020; montant = 30000000000 },
            @{annee = 2021; montant = 33500000000 },
            @{annee = 2022; montant = 35500000000 },
            @{annee = 2023; montant = 37500000000 },
            @{annee = 2024; montant = 39800000000 },
            @{annee = 2025; montant = 42000000000 }
        )
    },
    # AM (Amendes et pénalités) - REG-TRES
    @{code = "AM"; data = @(
            @{annee = 2016; montant = 22000000000 },
            @{annee = 2017; montant = 23500000000 },
            @{annee = 2018; montant = 24500000000 },
            @{annee = 2019; montant = 25500000000 },
            @{annee = 2020; montant = 23000000000 },
            @{annee = 2021; montant = 26500000000 },
            @{annee = 2022; montant = 28000000000 },
            @{annee = 2023; montant = 29500000000 },
            @{annee = 2024; montant = 31000000000 },
            @{annee = 2025; montant = 33000000000 }
        )
    },
    # PROD (Produits divers) - REG-TRES
    @{code = "PROD"; data = @(
            @{annee = 2016; montant = 16000000000 },
            @{annee = 2017; montant = 16800000000 },
            @{annee = 2018; montant = 17500000000 },
            @{annee = 2019; montant = 18200000000 },
            @{annee = 2020; montant = 17000000000 },
            @{annee = 2021; montant = 19000000000 },
            @{annee = 2022; montant = 20000000000 },
            @{annee = 2023; montant = 21000000000 },
            @{annee = 2024; montant = 22200000000 },
            @{annee = 2025; montant = 23500000000 }
        )
    },
    # CACAO - REG-AGR
    @{code = "CACAO"; data = @(
            @{annee = 2016; montant = 160000000000 },
            @{annee = 2017; montant = 170000000000 },
            @{annee = 2018; montant = 175000000000 },
            @{annee = 2019; montant = 190000000000 },
            @{annee = 2020; montant = 178000000000 },
            @{annee = 2021; montant = 200000000000 },
            @{annee = 2022; montant = 215000000000 },
            @{annee = 2023; montant = 228000000000 },
            @{annee = 2024; montant = 240000000000 },
            @{annee = 2025; montant = 255000000000 }
        )
    },
    # CAFE - REG-AGR
    @{code = "CAFE"; data = @(
            @{annee = 2016; montant = 42000000000 },
            @{annee = 2017; montant = 44000000000 },
            @{annee = 2018; montant = 45500000000 },
            @{annee = 2019; montant = 47000000000 },
            @{annee = 2020; montant = 45000000000 },
            @{annee = 2021; montant = 48500000000 },
            @{annee = 2022; montant = 50500000000 },
            @{annee = 2023; montant = 52000000000 },
            @{annee = 2024; montant = 54500000000 },
            @{annee = 2025; montant = 57000000000 }
        )
    },
    # BAN (Bananes) - REG-AGR (2019-2025 seulement)
    @{code = "BAN"; data = @(
            @{annee = 2019; montant = 18000000000 },
            @{annee = 2020; montant = 16500000000 },
            @{annee = 2021; montant = 19000000000 },
            @{annee = 2022; montant = 20500000000 },
            @{annee = 2023; montant = 21500000000 },
            @{annee = 2024; montant = 23000000000 },
            @{annee = 2025; montant = 24500000000 }
        )
    },
    # PET (Pétrole) - REG-ENE (2018-2025 seulement)
    @{code = "PET"; data = @(
            @{annee = 2018; montant = 60000000000 },
            @{annee = 2019; montant = 65000000000 },
            @{annee = 2020; montant = 42000000000 },
            @{annee = 2021; montant = 70000000000 },
            @{annee = 2022; montant = 82000000000 },
            @{annee = 2023; montant = 78000000000 },
            @{annee = 2024; montant = 83000000000 },
            @{annee = 2025; montant = 88000000000 }
        )
    },
    # OR - REG-MIN (2017-2025 seulement)
    @{code = "OR"; data = @(
            @{annee = 2017; montant = 25000000000 },
            @{annee = 2018; montant = 27000000000 },
            @{annee = 2019; montant = 29000000000 },
            @{annee = 2020; montant = 31000000000 },
            @{annee = 2021; montant = 33000000000 },
            @{annee = 2022; montant = 36000000000 },
            @{annee = 2023; montant = 34000000000 },
            @{annee = 2024; montant = 38000000000 },
            @{annee = 2025; montant = 41000000000 }
        )
    }
)

# 4) Insérer les recettes initiales
Write-Host "`n3. Insertion des recettes initiales..."
$inserted = 0
$skipped = 0

foreach ($rubRecette in $recettesInitiales) {
    $code = $rubRecette.code
    
    # Trouver TOUTES les rubriques avec ce code (plusieurs cadrages)
    $matchingRubs = $rubriques | Where-Object { $_.code -eq $code }
    
    if ($matchingRubs.Count -eq 0) {
        Write-Host "  ! Code '$code' non trouve" -ForegroundColor Yellow
        $skipped++
        continue
    }
    
    Write-Host "  $code ($($matchingRubs.Count) rubriques)" -ForegroundColor White
    
    foreach ($rec in $rubRecette.data) {
        foreach ($rub in $matchingRubs) {
            $result = Invoke-Api "POST" "/regie/data/recettes" @{
                rubriqueId = $rub.id
                annee      = $rec.annee
                montant    = $rec.montant
            }
            if ($result) { $inserted++ }
        }
    }
}

Write-Host "`n=== RESULTAT ===" -ForegroundColor Cyan
Write-Host "Recettes inserees: $inserted" -ForegroundColor Green
Write-Host "Codes ignores: $skipped" -ForegroundColor Yellow

# Vérification
$finalRecettes = Invoke-Api "GET" "/regie/data/recettes"
Write-Host "`nTotal recettes en base: $($finalRecettes.Count)"
$finalRecettes | Group-Object { $_.rubrique.code } | Sort-Object Name | ForEach-Object {
    $years = ($_.Group | Sort-Object annee | ForEach-Object { $_.annee }) -join ","
    Write-Host "  $($_.Name): $($_.Count) recettes ($years)"
}
