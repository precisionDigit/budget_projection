# Budget Projection (Quarkus Java 11) - Intégral V2 (avec consolidation globale)

## Ce qui est nouveau
- Endpoint "centrale" qui regroupe toutes les projections de toutes les régies pour un cadrage :
  GET /api/projection/consolidation-globale?cadrageId=...

Cette API renvoie :
- totaux globaux (toutes régies)
- détails (liste de toutes les hypothèses par régie/rubrique/année)

## APIs
### Admin
- POST/GET /api/admin/exercices
- POST/GET /api/admin/cadrages
- POST/GET /api/admin/regies
- POST/GET /api/admin/types-rubriques

### Régie (Paramétrage)
- POST/GET /api/regie/param/rubriques
- POST/GET /api/regie/param/facteurs

### Régie (Chargement données)
- POST/GET /api/regie/data/recettes
- POST/GET /api/regie/data/facteurs/valeurs

### Projection
- POST /api/projection/generer
- PUT  /api/projection/saisie
- GET  /api/projection/hypotheses?rubriqueId=...
- GET  /api/projection/consolidation-globale?cadrageId=...

## Prérequis
- Java 11 + Maven
- MySQL (serveur existant) + base budget_projection
- Tables principales (ton script MPD)
- Option: exécuter src/main/resources/schema-extra.sql pour RECETTE_HISTORIQUE et FACTEUR_VALEUR

## Lancer l'app
pour la premiere uitisation :
	- cd /scripts/
	- lancer le fichier budget_projection.sql puis data_local.sql dans ton executeur de code sql de mysql
	
Ensuite
	lancer quarkus :
	- mvn clean compile quarkus:dev
	- verifier dans un navigateur le swagger : http://localhost:8080/q/swagger-ui