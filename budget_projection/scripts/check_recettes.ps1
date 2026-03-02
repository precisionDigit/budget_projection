$recettes = Invoke-RestMethod -Uri "http://localhost:8082/api/regie/data/recettes" -Method GET
Write-Host "Total: $($recettes.Count)"
$recettes | Group-Object { $_.rubrique.id } | ForEach-Object {
    $rubId = $_.Name
    $count = $_.Count
    # Fetch rubrique details to see cadrage
    try {
        $rub = Invoke-RestMethod -Uri "http://localhost:8082/api/regie/param/rubriques/$rubId"
        Write-Host "$rubId ($($rub.cadrage.id)): $count"
    }
    catch {
        Write-Host "$rubId (???): $count"
    }
}
