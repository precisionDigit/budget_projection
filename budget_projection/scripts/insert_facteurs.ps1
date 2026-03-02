# Script PowerShell - Insertion des valeurs de facteurs 2016-2025
# Côte d'Ivoire - Données historiques réalistes

$baseUrl = "http://localhost:8082/api"
$total = 0
$errors = 0

Write-Host "=========================================="
Write-Host "INSERTION VALEURS FACTEURS CI (2016-2025)"
Write-Host "=========================================="

# Récupérer les facteurs
Write-Host "`nRécupération des facteurs..."
try {
    $facteurs = (Invoke-WebRequest -Uri "$baseUrl/projection/facteurs-disponibles" -UseBasicParsing).Content | ConvertFrom-Json
    $facteurMap = @{}
    foreach ($f in $facteurs) { $facteurMap[$f.code] = $f.id }
    Write-Host "Facteurs disponibles: $($facteurMap.Keys.Count)"
}
catch {
    Write-Host "ERREUR: Impossible de récupérer les facteurs" -ForegroundColor Red
    exit 1
}

# Données réalistes Côte d'Ivoire (2016-2025)
$donnees = @(
    @{code = 'PIB'; nom = 'Taux croissance PIB (%)'; valeurs = @(8.0, 7.4, 6.9, 6.2, 1.8, 7.0, 6.7, 6.2, 6.5, 6.8) },
    @{code = 'PLUV'; nom = 'Pluviométrie (mm)'; valeurs = @(1210, 1180, 1220, 1050, 1340, 1275, 1160, 1290, 1240, 1265) },
    @{code = 'PROD'; nom = 'Production cacao (kt)'; valeurs = @(1581, 1964, 2156, 2207, 2230, 2209, 2252, 2300, 2350, 2400) },
    @{code = 'PRIX'; nom = 'Prix cacao (USD/t)'; valeurs = @(2860, 2030, 2280, 2350, 2450, 2550, 2410, 3350, 4200, 4500) },
    @{code = 'COURS'; nom = 'Cours or (USD/oz)'; valeurs = @(1251, 1257, 1268, 1393, 1770, 1798, 1800, 1943, 2050, 2100) },
    @{code = 'BRENT'; nom = 'Pétrole Brent (USD/b)'; valeurs = @(43.7, 54.8, 71.3, 64.2, 41.8, 70.7, 101.2, 82.6, 78.5, 75.0) },
    @{code = 'INFL'; nom = 'Inflation (%)'; valeurs = @(0.7, 0.7, 0.4, 0.8, 2.4, 4.2, 5.3, 4.2, 3.5, 3.0) },
    @{code = 'TXCH'; nom = 'USD/XOF'; valeurs = @(593, 580, 555, 585, 574, 554, 623, 606, 615, 610) },
    @{code = 'POP'; nom = 'Population (M)'; valeurs = @(24.3, 24.9, 25.5, 26.1, 26.8, 27.5, 28.2, 28.9, 29.6, 30.3) }
)

$annees = 2016..2025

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
            if ($msg -like "*Duplicate*" -or $msg -like "*unique*") {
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
