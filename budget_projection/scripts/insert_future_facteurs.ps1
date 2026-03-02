# Script PowerShell - Insertion des valeurs futures de facteurs 2026-2035
# Côte d'Ivoire - Données projetées réalistes

$baseUrl = "http://localhost:8082/api"
$total = 0
$errors = 0

Write-Host "=========================================="
Write-Host "INSERTION VALEURS FUTURES FACTEURS CI (2026-2035)"
Write-Host "=========================================="

# Récupérer les facteurs
Write-Host "`nRécupération des facteurs..."
try {
    $facteurs = (Invoke-WebRequest -Uri "$baseUrl/projection/facteurs-disponibles" -UseBasicParsing).Content | ConvertFrom-Json
    $facteurMap = @{}
    foreach ($f in $facteurs) { $facteurMap[$f.code] = $f.id }
    Write-Host "Facteurs disponibles: $($facteurMap.Keys.Count)"
    foreach ($k in $facteurMap.Keys) { Write-Host "  $k -> $($facteurMap[$k])" }
}
catch {
    Write-Host "ERREUR: Impossible de récupérer les facteurs - $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Données projetées réalistes Côte d'Ivoire (2026-2035)
# Basées sur les tendances historiques et les perspectives macroéconomiques
$donnees = @(
    @{
        code    = 'PIB'
        nom     = 'Taux croissance PIB (%)'
        valeurs = @(7.0, 6.8, 6.5, 6.7, 6.9, 6.6, 6.4, 6.3, 6.5, 6.7)
        # Croissance soutenue autour de 6-7%, légère décélération puis stabilisation
    },
    @{
        code    = 'PLUV'
        nom     = 'Pluviométrie (mm)'
        valeurs = @(1250, 1275, 1230, 1260, 1280, 1245, 1270, 1255, 1290, 1265)
        # Variabilité climatique normale, moyenne ~1260mm, fourchette 1230-1290
    },
    @{
        code    = 'PROD'
        nom     = 'Production cacao (kt)'
        valeurs = @(2440, 2480, 2520, 2560, 2600, 2640, 2680, 2720, 2750, 2780)
        # Croissance régulière ~40kt/an, objectif gouvernemental de maintien du leadership
    },
    @{
        code    = 'PRIX'
        nom     = 'Prix cacao (USD/t)'
        valeurs = @(4300, 4100, 3900, 4050, 4200, 4350, 4150, 3950, 4100, 4250)
        # Haute volatilité, correction après le pic 2024-2025, puis oscillation 3900-4350
    },
    @{
        code    = 'COURS'
        nom     = 'Cours or (USD/oz)'
        valeurs = @(2150, 2200, 2280, 2350, 2400, 2450, 2520, 2580, 2630, 2700)
        # Tendance haussière structurelle, demande de valeur refuge, +50-70/an
    },
    @{
        code    = 'BRENT'
        nom     = 'Pétrole Brent (USD/b)'
        valeurs = @(73.0, 71.5, 70.0, 72.0, 74.0, 71.0, 69.5, 68.0, 70.5, 72.5)
        # Transition énergétique modérée, baisse tendancielle avec rebonds, fourchette 68-74
    },
    @{
        code    = 'INFL'
        nom     = 'Inflation (%)'
        valeurs = @(2.8, 2.5, 2.3, 2.1, 2.0, 2.2, 2.4, 2.1, 1.9, 2.0)
        # Convergence vers la cible UEMOA de 2%, stabilisation
    },
    @{
        code    = 'TXCH'
        nom     = 'USD/XOF'
        valeurs = @(608, 605, 600, 598, 595, 600, 603, 598, 594, 590)
        # Légère appréciation du XOF avec la stabilité macroéconomique UEMOA
    },
    @{
        code    = 'POP'
        nom     = 'Population (M)'
        valeurs = @(31.0, 31.7, 32.4, 33.1, 33.9, 34.7, 35.5, 36.3, 37.1, 38.0)
        # Croissance démographique ~2.3%/an, transition démographique progressive
    }
)

$annees = 2026..2035

foreach ($item in $donnees) {
    $code = $item.code
    $nom = $item.nom
    
    if (-not $facteurMap.ContainsKey($code)) {
        Write-Host "`n⚠ Facteur '$code' non trouvé, ignoré" -ForegroundColor Yellow
        continue
    }
    
    $facteurId = $facteurMap[$code]
    Write-Host "`n$nom ($code)"
    Write-Host ("=" * 50)
    
    for ($i = 0; $i -lt $annees.Length; $i++) {
        $annee = $annees[$i]
        $valeur = $item.valeurs[$i]
        
        $dto = @{
            facteurId  = $facteurId
            annee      = $annee
            valeur     = $valeur
            indexAnnee = 0
            rubriqueId = $null
        } | ConvertTo-Json
        
        try {
            Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs/valeurs" `
                -Method POST `
                -Body $dto `
                -ContentType "application/json" `
                -UseBasicParsing | Out-Null
            Write-Host "  $annee : $valeur ✓" -ForegroundColor Green
            $total++
        }
        catch {
            $msg = $_.Exception.Message
            if ($msg -like "*Duplicate*" -or $msg -like "*unique*" -or $msg -like "*409*") {
                Write-Host "  $annee : déjà existant" -ForegroundColor Gray
            }
            else {
                Write-Host "  $annee : ERREUR - $msg" -ForegroundColor Red
                $errors++
            }
        }
        
        Start-Sleep -Milliseconds 50
    }
}

Write-Host "`n=========================================="
Write-Host "RÉSUMÉ"
Write-Host "=========================================="
Write-Host "Valeurs insérées: $total" -ForegroundColor Green
Write-Host "Erreurs: $errors" -ForegroundColor $(if ($errors -gt 0) { 'Red' }else { 'Green' })
Write-Host "=========================================="
