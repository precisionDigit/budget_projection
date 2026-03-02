$mavenVersion = "3.9.6"
$mavenZip = "apache-maven-$mavenVersion-bin.zip"
# Use archive.apache.org for stability
$mavenUrl = "https://archive.apache.org/dist/maven/maven-3/$mavenVersion/binaries/$mavenZip"
$installDir = "C:\Users\hp\tools" # Target install directory
$scriptDir = $PSScriptRoot
$zipPath = "$scriptDir\$mavenZip"

Write-Host "Starting Maven installation..."
Write-Host "Target Directory: $installDir"
Write-Host "Download URL: $mavenUrl"

# Create install directory
if (!(Test-Path -Path $installDir)) {
    New-Item -ItemType Directory -Path $installDir -Force | Out-Null
    Write-Host "Created directory $installDir"
}

# Download Maven
try {
    Write-Host "Downloading Maven..."
    # Use -UseBasicParsing for compatibility
    Invoke-WebRequest -Uri $mavenUrl -OutFile $zipPath -UseBasicParsing
    
    if (!(Test-Path $zipPath) -or (Get-Item $zipPath).Length -lt 1000) {
        throw "Download failed or file too small."
    }
    Write-Host "Download complete."
} catch {
    Write-Error "Failed to download Maven: $_"
    exit 1
}

# Extract Maven
try {
    Write-Host "Extracting Maven..."
    Expand-Archive -Path $zipPath -DestinationPath $installDir -Force
    Write-Host "Extraction complete."
} catch {
    Write-Error "Failed to extract Maven: $_"
    exit 1
}

# Add to User Path (Persistent)
$mavenHome = "$installDir\apache-maven-$mavenVersion"
$mavenBin = "$mavenHome\bin"
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

if ($currentPath -notlike "*$mavenBin*") {
    $newPath = "$currentPath;$mavenBin"
    [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
    Write-Host "Added Maven to User Path: $mavenBin"
} else {
    Write-Host "Maven already in User Path: $mavenBin"
}

# Clean up zip
if (Test-Path $zipPath) {
    Remove-Item $zipPath
}

Write-Host "Maven installed successfully at $mavenHome"
Write-Host "Please restart your terminal to use 'mvn'."
