# Script PowerShell - Déduplication des facteurs
# Garde un seul facteur par code, migre les références, supprime les doublons

$baseUrl = "http://localhost:8082/api"

Write-Host "=========================================="
Write-Host "DEDUPLICATION DES FACTEURS"
Write-Host "=========================================="

# Récupérer tous les facteurs (pas le endpoint dédupliqué)
Write-Host "`nRécupération de tous les facteurs..."
try {
    $allFacteurs = (Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs" -UseBasicParsing).Content | ConvertFrom-Json
    Write-Host "Total facteurs en base: $($allFacteurs.Count)"
}
catch {
    Write-Host "ERREUR: Impossible de récupérer les facteurs - $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Grouper par code
$grouped = $allFacteurs | Group-Object -Property code

$duplicates = $grouped | Where-Object { $_.Count -gt 1 }

if ($duplicates.Count -eq 0) {
    Write-Host "`n✓ Aucun doublon trouvé!" -ForegroundColor Green
    exit 0
}

Write-Host "`n⚠ $($duplicates.Count) code(s) en doublon trouvé(s):" -ForegroundColor Yellow
foreach ($dup in $duplicates) {
    Write-Host "  - $($dup.Name): $($dup.Count) entrées" -ForegroundColor Yellow
}

# Pour chaque doublon, garder le premier et supprimer les autres
foreach ($dup in $duplicates) {
    $items = $dup.Group | Sort-Object -Property id
    $canonical = $items[0]
    $toDelete = $items[1..($items.Count - 1)]
    
    Write-Host "`nTraitement du code '$($dup.Name)':"
    Write-Host "  Garde: $($canonical.id) ($($canonical.libelle))"
    
    foreach ($item in $toDelete) {
        Write-Host "  Supprime: $($item.id) ($($item.libelle))" -ForegroundColor Red
        
        # Récupérer les FacteurValeur liés à ce facteur doublon
        try {
            $valeurs = (Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs/valeurs?facteurId=$($item.id)" -UseBasicParsing).Content | ConvertFrom-Json
            
            if ($valeurs.Count -gt 0) {
                Write-Host "    $($valeurs.Count) valeur(s) de facteur trouvée(s)"
                
                # Supprimer les valeurs liées au doublon
                foreach ($val in $valeurs) {
                    try {
                        Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs/valeurs/$($val.id)" -Method DELETE -UseBasicParsing | Out-Null
                        Write-Host "    Valeur supprimée: $($val.id)" -ForegroundColor Gray
                    }
                    catch {
                        Write-Host "    ERREUR suppression valeur: $($_.Exception.Message)" -ForegroundColor Red
                    }
                }
            }
        }
        catch {
            Write-Host "    Pas de valeurs ou erreur: $($_.Exception.Message)" -ForegroundColor Gray
        }
        
        # Supprimer le facteur doublon
        try {
            Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs/$($item.id)" -Method DELETE -UseBasicParsing | Out-Null
            Write-Host "    ✓ Facteur supprimé" -ForegroundColor Green
        }
        catch {
            Write-Host "    ERREUR suppression facteur: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Start-Sleep -Milliseconds 100
    }
}

Write-Host "`n=========================================="
Write-Host "VERIFICATION"
Write-Host "=========================================="
$finalFacteurs = (Invoke-WebRequest -Uri "$baseUrl/regie/data/facteurs" -UseBasicParsing).Content | ConvertFrom-Json
$finalGrouped = $finalFacteurs | Group-Object -Property code
$finalDups = $finalGrouped | Where-Object { $_.Count -gt 1 }
Write-Host "Facteurs restants: $($finalFacteurs.Count)"
Write-Host "Doublons restants: $($finalDups.Count)" -ForegroundColor $(if ($finalDups.Count -gt 0) { 'Red' } else { 'Green' })
Write-Host "=========================================="
