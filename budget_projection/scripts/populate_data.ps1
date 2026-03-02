####################################################################
# Script de population - Version corrigée
# Ajoute rubriques avec cadrageId + typeRubriqueId requis
# Puis insère les recettes historiques 2016-2025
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

# Mapping régie => typeRubrique
$typeMap = @{
    "REG-AGR"  = "TR-AGR"
    "REG-DOU"  = "TR-DOU"
    "REG-IMP"  = "TR-FISC"
    "REG-MIN"  = "TR-MIN"
    "REG-ENE"  = "TR-NONF"
    "REG-PORT" = "TR-PARA"
    "REG-TRES" = "TR-PARA"
}

# Utiliser CAD-2016 comme cadrage de base
$cadrageId = "CAD-2016"

# Récupérer types existants pour correction
$types = Invoke-Api "GET" "/admin/types-rubriques"
$typeIds = @{}
foreach ($t in $types) { $typeIds[$t.id] = $true }
Write-Host "Types disponibles: $($typeIds.Keys -join ', ')"

# Si un type n'existe pas, utiliser le premier disponible
$fallbackType = $types[0].id

# Rubriques à créer par régie
$rubriquesParRegie = @{
    "REG-AGR"  = @(
        @{code = "CACAO"; libelle = "Droits exportation cacao" },
        @{code = "CAFE"; libelle = "Droits exportation cafe" },
        @{code = "HEVEA"; libelle = "Taxes sur hevea" },
        @{code = "COTON"; libelle = "Recettes filiere coton" },
        @{code = "PALMIER"; libelle = "Taxes huile de palme" },
        @{code = "ANACARDE"; libelle = "Recettes filiere anacarde" },
        @{code = "BANANE"; libelle = "Droits exportations bananes" },
        @{code = "ANANAS"; libelle = "Taxes filiere ananas" },
        @{code = "MANGUE"; libelle = "Recettes exportation mangue" },
        @{code = "RIZ"; libelle = "Taxes sur le riz importe" },
        @{code = "SUCRE"; libelle = "Recettes filiere sucriere" },
        @{code = "TABAC-AGR"; libelle = "Droits accises tabac agricole" }
    )
    "REG-DOU"  = @(
        @{code = "DD"; libelle = "Droits de douane importation" },
        @{code = "TVA-IMP"; libelle = "TVA importation" },
        @{code = "PCS"; libelle = "Prelevement Communautaire Solidarite" },
        @{code = "PC"; libelle = "Prelevement Communautaire" },
        @{code = "RS"; libelle = "Redevance Statistique" },
        @{code = "TAX-EXP"; libelle = "Taxes exportation" },
        @{code = "TAXVER"; libelle = "Taxe de verification" },
        @{code = "DROIT-TIM"; libelle = "Droits de timbre douanier" },
        @{code = "PEN-DOU"; libelle = "Penalites douanieres" },
        @{code = "TRANSIT"; libelle = "Droits de transit" },
        @{code = "ENT-DOU"; libelle = "Droits entrepot" }
    )
    "REG-IMP"  = @(
        @{code = "IS"; libelle = "Impot sur les Societes" },
        @{code = "TVA-INT"; libelle = "TVA interieure" },
        @{code = "IRPP"; libelle = "Impot Revenu Personnes Physiques" },
        @{code = "PAT"; libelle = "Impot sur le patrimoine" },
        @{code = "BIC"; libelle = "Benefices Industriels Commerciaux" },
        @{code = "TSE"; libelle = "Taxe Speciale Equipement" },
        @{code = "IMF"; libelle = "Impot Minimum Forfaitaire" },
        @{code = "ITS"; libelle = "Impot Traitements et Salaires" },
        @{code = "FONCIER"; libelle = "Impot foncier" },
        @{code = "PATENTE"; libelle = "Contribution des patentes" },
        @{code = "TIMBRE"; libelle = "Droits de timbre" }
    )
    "REG-MIN"  = @(
        @{code = "OR"; libelle = "Redevances sur or" },
        @{code = "MANGANESE"; libelle = "Taxes sur le manganese" },
        @{code = "DIAMANT"; libelle = "Redevances sur le diamant" },
        @{code = "NICKEL"; libelle = "Taxes sur le nickel" },
        @{code = "FER"; libelle = "Redevances sur le fer" },
        @{code = "BAUXITE"; libelle = "Taxes sur la bauxite" },
        @{code = "TAX-MIN"; libelle = "Taxe ad valorem miniere" },
        @{code = "PERM-MIN"; libelle = "Droits de permis minier" },
        @{code = "RECH-MIN"; libelle = "Taxes de recherche miniere" },
        @{code = "ENV-MIN"; libelle = "Contributions environnementales minieres" }
    )
    "REG-ENE"  = @(
        @{code = "PETROL"; libelle = "Taxes produits petroliers" },
        @{code = "GAZ"; libelle = "Redevances sur le gaz" },
        @{code = "ELECTR"; libelle = "Taxes sur electricite" },
        @{code = "RENOUV"; libelle = "Contributions energies renouvelables" },
        @{code = "RAF-PET"; libelle = "Droits de raffinage petrolier" },
        @{code = "DIST-CARB"; libelle = "Taxes distribution carburant" },
        @{code = "BONUS-PET"; libelle = "Bonus de signature petrolier" },
        @{code = "TAX-CARB"; libelle = "Taxe carbone" },
        @{code = "PART-PROD"; libelle = "Part de production Etat" },
        @{code = "BIOCARB"; libelle = "Taxes sur les biocarburants" }
    )
    "REG-PORT" = @(
        @{code = "MANUT"; libelle = "Droits de manutention portuaire" },
        @{code = "MOUILL"; libelle = "Droits de mouillage" },
        @{code = "PILOT"; libelle = "Droits de pilotage" },
        @{code = "STAT-PORT"; libelle = "Droits stationnement portuaire" },
        @{code = "AMARR"; libelle = "Droits amarrage" },
        @{code = "MAGASIN"; libelle = "Droits de magasinage" },
        @{code = "PEAGE"; libelle = "Peages portuaires" },
        @{code = "CONCESS"; libelle = "Redevances de concession" },
        @{code = "SURTAX"; libelle = "Surtaxes portuaires" },
        @{code = "SECU-PORT"; libelle = "Taxes securite portuaire" }
    )
    "REG-TRES" = @(
        @{code = "DIV-ETAT"; libelle = "Dividendes de Etat" },
        @{code = "LOYER"; libelle = "Loyers du domaine public" },
        @{code = "AMENDE"; libelle = "Amendes et penalites" },
        @{code = "SUCCES"; libelle = "Droits de succession" },
        @{code = "ENREG"; libelle = "Droits enregistrement" },
        @{code = "DOM-PRIV"; libelle = "Revenus du domaine prive" },
        @{code = "RETOUR"; libelle = "Retours de prets" },
        @{code = "RECEV"; libelle = "Recettes diverses du tresor" },
        @{code = "JEU"; libelle = "Taxes sur les jeux et loteries" },
        @{code = "TRESOR-DIV"; libelle = "Recettes tresor divers" }
    )
}

# Montants de base 2016 (Milliards FCFA)
$montantsBase = @{
    "CACAO" = 650; "CAFE" = 120; "HEVEA" = 85; "COTON" = 45; "PALMIER" = 95;
    "ANACARDE" = 35; "BANANE" = 28; "ANANAS" = 15; "MANGUE" = 12; "RIZ" = 40;
    "SUCRE" = 22; "TABAC-AGR" = 55;
    "DD" = 1250; "TVA-IMP" = 980; "PCS" = 180; "PC" = 120; "RS" = 85;
    "TAX-EXP" = 210; "TAXVER" = 45; "DROIT-TIM" = 65; "PEN-DOU" = 35; "TRANSIT" = 28;
    "ENT-DOU" = 18;
    "IS" = 820; "TVA-INT" = 750; "IRPP" = 380; "PAT" = 95; "BIC" = 440;
    "TSE" = 65; "IMF" = 120; "ITS" = 290; "FONCIER" = 75; "PATENTE" = 145;
    "TIMBRE" = 55;
    "OR" = 180; "MANGANESE" = 95; "DIAMANT" = 45; "NICKEL" = 28; "FER" = 35;
    "BAUXITE" = 22; "TAX-MIN" = 55; "PERM-MIN" = 18; "RECH-MIN" = 12; "ENV-MIN" = 8;
    "PETROL" = 520; "GAZ" = 85; "ELECTR" = 210; "RENOUV" = 15; "RAF-PET" = 95;
    "DIST-CARB" = 180; "BONUS-PET" = 45; "TAX-CARB" = 12; "PART-PROD" = 280; "BIOCARB" = 8;
    "MANUT" = 145; "MOUILL" = 35; "PILOT" = 22; "STAT-PORT" = 55; "AMARR" = 18;
    "MAGASIN" = 42; "PEAGE" = 65; "CONCESS" = 85; "SURTAX" = 28; "SECU-PORT" = 15;
    "DIV-ETAT" = 210; "LOYER" = 55; "AMENDE" = 85; "SUCCES" = 35;
    "ENREG" = 120; "DOM-PRIV" = 42; "RETOUR" = 65; "RECEV" = 95; "JEU" = 28;
    "TRESOR-DIV" = 110;
}

# Taux de croissance annuels
$taux = @{
    "CACAO" = 0.04; "CAFE" = 0.02; "HEVEA" = 0.06; "COTON" = 0.03; "PALMIER" = 0.05;
    "ANACARDE" = 0.08; "BANANE" = 0.03; "ANANAS" = 0.04; "MANGUE" = 0.05; "RIZ" = 0.02;
    "SUCRE" = 0.03; "TABAC-AGR" = -0.01;
    "DD" = 0.06; "TVA-IMP" = 0.07; "PCS" = 0.04; "PC" = 0.03; "RS" = 0.02;
    "TAX-EXP" = 0.05; "TAXVER" = 0.03; "DROIT-TIM" = 0.02; "PEN-DOU" = 0.01; "TRANSIT" = 0.03;
    "ENT-DOU" = 0.02;
    "IS" = 0.08; "TVA-INT" = 0.07; "IRPP" = 0.05; "PAT" = 0.03; "BIC" = 0.06;
    "TSE" = 0.04; "IMF" = 0.02; "ITS" = 0.05; "FONCIER" = 0.04; "PATENTE" = 0.03;
    "TIMBRE" = 0.01;
    "OR" = 0.10; "MANGANESE" = 0.08; "DIAMANT" = -0.02; "NICKEL" = 0.05; "FER" = 0.07;
    "BAUXITE" = 0.06; "TAX-MIN" = 0.04; "PERM-MIN" = 0.03; "RECH-MIN" = 0.05; "ENV-MIN" = 0.08;
    "PETROL" = 0.03; "GAZ" = 0.06; "ELECTR" = 0.05; "RENOUV" = 0.15; "RAF-PET" = 0.02;
    "DIST-CARB" = 0.04; "BONUS-PET" = -0.03; "TAX-CARB" = 0.10; "PART-PROD" = 0.05; "BIOCARB" = 0.12;
    "MANUT" = 0.04; "MOUILL" = 0.03; "PILOT" = 0.02; "STAT-PORT" = 0.05; "AMARR" = 0.03;
    "MAGASIN" = 0.04; "PEAGE" = 0.05; "CONCESS" = 0.06; "SURTAX" = 0.02; "SECU-PORT" = 0.04;
    "DIV-ETAT" = 0.06; "LOYER" = 0.03; "AMENDE" = 0.02; "SUCCES" = 0.03;
    "ENREG" = 0.05; "DOM-PRIV" = 0.03; "RETOUR" = 0.01; "RECEV" = 0.04; "JEU" = 0.07;
    "TRESOR-DIV" = 0.04;
}

# Charger les rubriques existantes
$existingRubs = Invoke-Api "GET" "/regie/param/rubriques"
$existingByCadCode = @{}
foreach ($r in $existingRubs) {
    $key = "$($r.cadrage.id)|$($r.code)"
    $existingByCadCode[$key] = $r
}

# Charger les recettes existantes
$existingRecettes = Invoke-Api "GET" "/regie/data/recettes"
$recKeys = @{}
foreach ($rec in $existingRecettes) {
    $key = "$($rec.rubrique.id)|$($rec.annee)"
    $recKeys[$key] = $true
}

Write-Host "Rubriques existantes: $($existingRubs.Count)"
Write-Host "Recettes existantes: $($existingRecettes.Count)"

$rubsCrees = 0
$rubsExist = 0
$recInserted = 0

foreach ($regieId in $rubriquesParRegie.Keys) {
    Write-Host "`n--- $regieId ---" -ForegroundColor Yellow
    
    $typeId = $typeMap[$regieId]
    if (-not $typeIds.ContainsKey($typeId)) {
        Write-Host "  Type $typeId inconnu, utilise $fallbackType"
        $typeId = $fallbackType
    }
    
    $rubsDef = $rubriquesParRegie[$regieId]
    
    foreach ($rubDef in $rubsDef) {
        $code = $rubDef.code
        $libelle = $rubDef.libelle
        $checkKey = "$cadrageId|$code"
        
        $rubrique = $null
        
        if ($existingByCadCode.ContainsKey($checkKey)) {
            $rubrique = $existingByCadCode[$checkKey]
            $rubsExist++
        }
        else {
            # Créer la rubrique
            $rubrique = Invoke-Api "POST" "/regie/param/rubriques" @{
                code           = $code
                libelle        = $libelle
                cadrageId      = $cadrageId
                typeRubriqueId = $typeId
                regieId        = $regieId
            }
            if ($rubrique) {
                $rubsCrees++
                Write-Host "  + $code" -ForegroundColor Green
                $existingByCadCode[$checkKey] = $rubrique
            }
            else {
                Write-Host "  ! Echec creation $code" -ForegroundColor Red
                continue
            }
        }
        
        if (-not $rubrique -or -not $rubrique.id) { continue }
        
        # Insérer les recettes 2016-2025
        $baseVal = $montantsBase[$code]
        $croissance = $taux[$code]
        if (-not $baseVal) { $baseVal = 100 }
        if (-not $croissance) { $croissance = 0.04 }
        
        for ($year = 2016; $year -le 2025; $year++) {
            $rKey = "$($rubrique.id)|$year"
            if ($recKeys.ContainsKey($rKey)) { continue }
            
            $yearsFromBase = $year - 2016
            $growth = [Math]::Pow(1 + $croissance, $yearsFromBase)
            
            # Variabilite aleatoire +/- 6%
            $rand = (Get-Random -Minimum -6 -Maximum 7) / 100.0
            $var = 1 + $rand
            
            # Impact COVID-19 en 2020
            if ($year -eq 2020) {
                $covid = (Get-Random -Minimum -25 -Maximum -8) / 100.0
                $var = 1 + $covid
            }
            
            $montant = [long][Math]::Round($baseVal * $growth * $var)
            if ($montant -lt 1) { $montant = 1 }
            
            $result = Invoke-Api "POST" "/regie/data/recettes" @{
                rubriqueId = $rubrique.id
                annee      = $year
                montant    = $montant
            }
            if ($result) { $recInserted++ }
        }
    }
}

Write-Host "`n=== RESULTAT ===" -ForegroundColor Cyan
Write-Host "Rubriques creees: $rubsCrees (existantes: $rubsExist)" -ForegroundColor Green
Write-Host "Recettes inserees: $recInserted" -ForegroundColor Green

# Verification finale
$finalRubs = Invoke-Api "GET" "/projection/all-rubriques"
Write-Host "`nTotal rubriques: $($finalRubs.Count)"
$finalRubs | Group-Object { $_.regieLibelle } | ForEach-Object {
    $withHist = ($_.Group | Where-Object { $_.hasHistorique }).Count
    Write-Host "  $($_.Name): $($_.Count) rubriques ($withHist avec historique)"
}
