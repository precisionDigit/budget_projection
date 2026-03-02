$r = (Invoke-RestMethod 'http://localhost:8082/api/regie/data/recettes' | Select-Object -First 1)
if ($r) {
    Write-Host "Deleting $($r.id)..."
    try {
        Invoke-RestMethod -Uri ('http://localhost:8082/api/regie/data/recettes/' + $r.id) -Method DELETE -TimeoutSec 5
        Write-Host "Deleted one."
    }
    catch {
        Write-Host "Failed: $_"
    }
}
else {
    Write-Host "No records found."
}
