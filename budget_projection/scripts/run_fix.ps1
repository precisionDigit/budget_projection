Start-Job -ScriptBlock {
    & "c:\Users\hp\OneDrive\Stage DSIB\capfront\budget_projection\scripts\fix_duplicates.ps1" *>&1 | Out-File "c:\Users\hp\OneDrive\Stage DSIB\capfront\budget_projection\scripts\fix_duplicates.log" -Encoding UTF8
} | Receive-Job -Wait
