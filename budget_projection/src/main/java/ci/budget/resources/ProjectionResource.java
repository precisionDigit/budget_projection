package ci.budget.resources;

import ci.budget.business.FacteurValeurService;
import ci.budget.business.ProjectionService;
import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.ConsolidationGlobaleDto;
import ci.budget.dtos.HypotheseSaisieDto;
import ci.budget.dtos.IaPredictResponseDto;
import ci.budget.dtos.AssignerFacteursDto;
import ci.budget.dtos.ProjectionRequestDto;
import ci.budget.dtos.RubriqueProjectionDto;
import ci.budget.entities.Hypothese;
import ci.budget.entities.Facteur;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.RecetteHistorique;
import ci.budget.entities.Rubrique;

import javax.inject.Inject;
import javax.transaction.Transactional;
import javax.ws.rs.BadRequestException;
import javax.ws.rs.Consumes;
import javax.ws.rs.DELETE;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.MediaType;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import javax.ws.rs.core.Response;

@Path("/api/projection")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class ProjectionResource {

    @Inject
    ProjectionService service;

    @Inject
    FacteurValeurService facteurValeurService;

    @POST
    @Path("/generer")
    public javax.ws.rs.core.Response generer(ProjectionRequestDto dto) {
        IaPredictResponseDto result = service.genererPourRubrique(dto);
        if (result == null) {
            String errMsg = service.getLastError();
            Map<String, String> error = new HashMap<>();
            error.put("message", errMsg != null ? errMsg : "Erreur inconnue lors de la génération");
            return javax.ws.rs.core.Response.status(400).entity(error).build();
        }
        return javax.ws.rs.core.Response.ok(result).build();
    }

    @PUT
    @Path("/saisie")
    public Hypothese saisir(HypotheseSaisieDto dto) {
        return service.saisir(dto);
    }

    @GET
    @Path("/hypotheses")
    public List<Hypothese> listHypotheses(@QueryParam("rubriqueId") String rubriqueId) {
        if (rubriqueId == null || rubriqueId.trim().isEmpty()) {
            return Hypothese.listAll();
        }
        // Chercher par CODE pour trouver les hypothèses dans tous les cadrages
        Rubrique rubrique = Rubrique.findById(rubriqueId);
        if (rubrique == null) {
            return Hypothese.list("rubrique.id=?1 order by indexAnnee asc", rubriqueId);
        }
        List<Rubrique> rubriquesMemCode = Rubrique.list("code=?1", rubrique.code);
        List<Hypothese> result = new java.util.ArrayList<>();
        for (Rubrique rb : rubriquesMemCode) {
            result.addAll(Hypothese.list("rubrique.id=?1 order by indexAnnee asc", rb.id));
        }
        return result;
    }

    // CRUD Hypothese - POST (créer)
    @POST
    @Path("/hypotheses")
    @Transactional
    public Hypothese createHypothese(Hypothese h) {
        if (h.rubrique != null && h.rubrique.id != null) {
            Rubrique r = Rubrique.findById(h.rubrique.id);
            if (r == null) {
                throw ApiErrors.notFound("Rubrique non trouvée: " + h.rubrique.id);
            }
            h.rubrique = r;
        }
        h.persist();
        return h;
    }

    // CRUD Hypothese - PUT (modifier)
    @PUT
    @Path("/hypotheses/{id}")
    @Transactional
    public Hypothese updateHypothese(@PathParam("id") String id, Hypothese h) {
        Hypothese existing = Hypothese.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Hypothese non trouvée: " + id);
        }
        existing.valeurProjetee = h.valeurProjetee;
        existing.valeurProjeteeSaisie = h.valeurProjeteeSaisie;
        existing.valeurRealisee = h.valeurRealisee;
        existing.ecart = h.ecart;
        existing.indexAnnee = h.indexAnnee;
        existing.statut = h.statut;
        if (h.rubrique != null && h.rubrique.id != null) {
            Rubrique r = Rubrique.findById(h.rubrique.id);
            if (r != null)
                existing.rubrique = r;
        }
        return existing;
    }

    // CRUD Hypothese - DELETE (supprimer une hypothèse)
    @DELETE
    @Path("/hypotheses/{id}")
    @Transactional
    public void deleteHypothese(@PathParam("id") String id) {
        Hypothese existing = Hypothese.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Hypothese non trouvée: " + id);
        }
        existing.delete();
    }

    /**
     * Supprimer toutes les projections (hypothèses) d'une rubrique
     * Supprime aussi les valeurs projetées des facteurs (indexAnnee > 0)
     * Cherche par CODE pour supprimer dans tous les cadrages
     */
    @DELETE
    @Path("/hypotheses-rubrique/{rubriqueId}")
    @Transactional
    public Map<String, Object> deleteProjectionsRubrique(@PathParam("rubriqueId") String rubriqueId) {
        Rubrique rubrique = Rubrique.findById(rubriqueId);
        if (rubrique == null) {
            throw ApiErrors.notFound("Rubrique non trouvée: " + rubriqueId);
        }
        // Chercher TOUTES les rubriques ayant le même code (dans tous les cadrages)
        List<Rubrique> rubriquesMemCode = Rubrique.list("code=?1", rubrique.code);
        long count = 0;
        long facteursProjetes = 0;
        for (Rubrique rb : rubriquesMemCode) {
            count += Hypothese.delete("rubrique.id=?1", rb.id);
            facteursProjetes += FacteurValeur.delete("rubrique.id = ?1 and indexAnnee > 0", rb.id);
        }
        System.out.println("[DELETE] Rubrique code=" + rubrique.code + ": " + count + " hypothèses, " + facteursProjetes
                + " facteurs projetés supprimés");
        Map<String, Object> result = new HashMap<>();
        result.put("rubriqueId", rubriqueId);
        result.put("deletedCount", count);
        result.put("deletedFacteurs", facteursProjetes);
        result.put("message", count + " projection(s) et " + facteursProjetes + " facteur(s) projeté(s) supprimé(s)");
        return result;
    }

    /**
     * CONSOLIDATION GLOBALE (CENTRALE)
     * - détails + totaux globaux des projections de toutes les régies
     */
    @GET
    @Path("/consolidation-globale")
    public ConsolidationGlobaleDto consolidationGlobale(@QueryParam("cadrageId") String cadrageId) {
        if (cadrageId == null || cadrageId.trim().isEmpty()) {
            throw new BadRequestException("cadrageId requis");
        }
        return service.consoliderCadrage(cadrageId);
    }

    /**
     * AGENT CENTRAL - Lister toutes les rubriques d'un cadrage (toutes régies)
     */
    @GET
    @Path("/rubriques-cadrage")
    public List<RubriqueProjectionDto> rubriquesByCadrage(@QueryParam("cadrageId") String cadrageId) {
        if (cadrageId == null || cadrageId.trim().isEmpty()) {
            throw new BadRequestException("cadrageId requis");
        }
        return service.listRubriquesByCadrage(cadrageId);
    }

    /**
     * AGENT CENTRAL - Consolider une hypothèse (saisir montant consolidé)
     */
    @PUT
    @Path("/consolider/{hypotheseId}")
    @Transactional
    public Map<String, Object> consoliderHypothese(
            @PathParam("hypotheseId") String hypotheseId,
            Map<String, Object> body) {
        java.math.BigDecimal montant = null;
        if (body.get("montantConsolide") != null) {
            montant = new java.math.BigDecimal(body.get("montantConsolide").toString());
        }
        Hypothese h = service.consolider(hypotheseId, montant);
        Map<String, Object> result = new HashMap<>();
        result.put("id", h.id);
        result.put("montantConsolide", h.montantConsolide);
        result.put("statut", h.statut);
        return result;
    }

    /**
     * AGENT CENTRAL - Consolider toutes les hypothèses d'une rubrique en une seule
     * action
     */
    @POST
    @Path("/consolider-rubrique/{rubriqueId}")
    @Transactional
    public Map<String, Object> consoliderRubrique(@PathParam("rubriqueId") String rubriqueId) {
        Rubrique rubrique = Rubrique.findById(rubriqueId);
        List<Hypothese> hypotheses = new java.util.ArrayList<>();
        if (rubrique != null) {
            List<Rubrique> rubriquesMemCode = Rubrique.list("code=?1", rubrique.code);
            for (Rubrique rb : rubriquesMemCode) {
                hypotheses.addAll(Hypothese.list(
                    "rubrique.id=?1 and statut in ('GENEREE','SAISIE')", rb.id));
            }
        } else {
            hypotheses = Hypothese.list(
                "rubrique.id=?1 and statut in ('GENEREE','SAISIE')", rubriqueId);
        }
        int count = 0;
        int skipped = 0;
        for (Hypothese h : hypotheses) {
            // Skip hypotheses without valid projection data
            if (!hasValidProjectionData(h)) {
                skipped++;
                continue;
            }
            service.consolider(h.id, null);
            count++;
        }
        Map<String, Object> result = new HashMap<>();
        result.put("consolidated", count);
        result.put("skipped", skipped);
        return result;
    }

    /**
     * Vérifie qu'une hypothèse a des données de projection valides pour consolidation.
     * Rejette: ERREUR, pas de projection, projection nulle sans saisie.
     */
    private boolean hasValidProjectionData(Hypothese h) {
        if ("ERREUR".equals(h.statut)) return false;
        // Must have either a manual entry or a non-zero projection
        if (h.valeurProjeteeSaisie != null && h.valeurProjeteeSaisie.compareTo(java.math.BigDecimal.ZERO) != 0) {
            return true;
        }
        if (h.valeurProjetee != null && h.valeurProjetee.compareTo(java.math.BigDecimal.ZERO) != 0) {
            return true;
        }
        return false;
    }

    /**
     * AGENT CENTRAL - Annuler la consolidation de toutes les hypothèses d'une
     * rubrique
     */
    @POST
    @Path("/annuler-consolidation-rubrique/{rubriqueId}")
    @Transactional
    public Map<String, Object> annulerConsolidationRubrique(@PathParam("rubriqueId") String rubriqueId) {
        Rubrique rubrique = Rubrique.findById(rubriqueId);
        List<Hypothese> hypotheses = new java.util.ArrayList<>();
        if (rubrique != null) {
            List<Rubrique> rubriquesMemCode = Rubrique.list("code=?1", rubrique.code);
            for (Rubrique rb : rubriquesMemCode) {
                hypotheses.addAll(Hypothese.list("rubrique.id=?1 and statut='CONSOLIDÉ'", rb.id));
            }
        } else {
            hypotheses = Hypothese.list("rubrique.id=?1 and statut='CONSOLIDÉ'", rubriqueId);
        }
        int count = 0;
        for (Hypothese h : hypotheses) {
            service.annulerConsolidation(h.id);
            count++;
        }
        Map<String, Object> result = new HashMap<>();
        result.put("cancelled", count);
        return result;
    }

    /**
     * AGENT CENTRAL - Consolider toutes les hypothèses de toutes les rubriques
     * d'une régie
     */
    @POST
    @Path("/consolider-regie/{regieId}")
    @Transactional
    public Map<String, Object> consoliderRegie(
            @PathParam("regieId") String regieId,
            @QueryParam("cadrageId") String cadrageId) {
        List<Hypothese> hypotheses;
        if (cadrageId != null && !cadrageId.trim().isEmpty()) {
            hypotheses = Hypothese.list(
                    "rubrique.regie.id=?1 and rubrique.cadrage.id=?2 and statut in ('GENEREE','SAISIE')",
                    regieId, cadrageId);
        } else {
            hypotheses = Hypothese.list(
                    "rubrique.regie.id=?1 and statut in ('GENEREE','SAISIE')", regieId);
        }
        int count = 0;
        int skipped = 0;
        for (Hypothese h : hypotheses) {
            // Skip hypotheses without valid projection data
            if (!hasValidProjectionData(h)) {
                skipped++;
                continue;
            }
            service.consolider(h.id, null);
            count++;
        }
        Map<String, Object> result = new HashMap<>();
        result.put("consolidated", count);
        result.put("skipped", skipped);
        return result;
    }

    /**
     * AGENT CENTRAL - Annuler la consolidation de toutes les hypothèses d'une régie
     */
    @POST
    @Path("/annuler-consolidation-regie/{regieId}")
    @Transactional
    public Map<String, Object> annulerConsolidationRegie(
            @PathParam("regieId") String regieId,
            @QueryParam("cadrageId") String cadrageId) {
        List<Hypothese> hypotheses;
        if (cadrageId != null && !cadrageId.trim().isEmpty()) {
            hypotheses = Hypothese.list(
                    "rubrique.regie.id=?1 and rubrique.cadrage.id=?2 and statut='CONSOLIDÉ'",
                    regieId, cadrageId);
        } else {
            hypotheses = Hypothese.list(
                    "rubrique.regie.id=?1 and statut='CONSOLIDÉ'", regieId);
        }
        int count = 0;
        for (Hypothese h : hypotheses) {
            service.annulerConsolidation(h.id);
            count++;
        }
        Map<String, Object> result = new HashMap<>();
        result.put("cancelled", count);
        return result;
    }

    /**
     * AGENT CENTRAL - Récupérer le cadrage actif (EN_ELABORATION)
     */
    @GET
    @Path("/cadrage-actif")
    @Transactional
    public Map<String, Object> getCadrageActif(@QueryParam("cadrageId") String cadrageId) {
        ci.budget.entities.Cadrage c = null;
        if (cadrageId != null && !cadrageId.trim().isEmpty()) {
            c = ci.budget.entities.Cadrage.findById(cadrageId);
        }
        if (c == null) {
            // Chercher le cadrage en élaboration
            c = ci.budget.entities.Cadrage.<ci.budget.entities.Cadrage>find(
                    "statut='EN_ELABORATION' order by libelle desc").firstResult();
        }
        if (c == null) {
            // Fallback : premier cadrage disponible
            c = ci.budget.entities.Cadrage.<ci.budget.entities.Cadrage>findAll().firstResult();
        }
        Map<String, Object> result = new HashMap<>();
        if (c != null) {
            result.put("id", c.id);
            result.put("code", c.code);
            result.put("libelle", c.libelle);
            result.put("statut", c.statut);
            result.put("horizon", c.horizon);
        }
        return result;
    }

    /**
     * AGENT CENTRAL - Changer le cadrage actif (définir EN_ELABORATION)
     */
    @PUT
    @Path("/definir-cadrage-actif/{cadrageId}")
    @Transactional
    public Map<String, Object> definirCadrageActif(@PathParam("cadrageId") String cadrageId) {
        // Fermer tous les cadrages existants
        ci.budget.entities.Cadrage.update("set statut = 'FERME'");
        // Ouvrir le cadrage sélectionné
        ci.budget.entities.Cadrage c = ci.budget.entities.Cadrage.findById(cadrageId);
        if (c == null) {
            throw new BadRequestException("Cadrage introuvable : " + cadrageId);
        }
        c.statut = "EN_ELABORATION";
        Map<String, Object> result = new HashMap<>();
        result.put("id", c.id);
        result.put("statut", c.statut);
        return result;
    }

    /**
     * Définir l'horizon de projection (réservé à l'administrateur)
     */
    @PUT
    @Path("/set-horizon")
    @Transactional
    public Map<String, Object> setHorizon(@QueryParam("horizon") Integer horizon) {
        if (horizon == null || horizon < 1 || horizon > 15) {
            throw new BadRequestException("Horizon invalide (1-15 attendu)");
        }
        // Appliquer sur le cadrage actif
        ci.budget.entities.Cadrage actif = ci.budget.entities.Cadrage.find("statut", "EN_ELABORATION").firstResult();
        if (actif == null) {
            throw new BadRequestException("Aucun cadrage actif trouvé");
        }
        actif.horizon = horizon;
        Map<String, Object> result = new HashMap<>();
        result.put("id", actif.id);
        result.put("horizon", actif.horizon);
        return result;
    }

    // ==================== ENDPOINTS ANALYSTE REGIE ====================

    /**
     * Récupérer les rubriques d'une régie avec leurs projections
     */
    @GET
    @Path("/rubriques-regie")
    public List<RubriqueProjectionDto> listRubriquesRegie(
            @QueryParam("regieId") String regieId,
            @QueryParam("cadrageId") String cadrageId) {
        if (regieId == null || regieId.trim().isEmpty()) {
            throw new BadRequestException("regieId requis");
        }
        return service.listRubriquesAvecProjections(regieId, cadrageId);
    }

    /**
     * Générer les projections pour toutes les rubriques d'une régie
     */
    @POST
    @Path("/generer-regie")
    public List<RubriqueProjectionDto> genererPourRegie(RegieProjectionRequestDto dto) {
        if (dto.regieId == null || dto.regieId.trim().isEmpty()) {
            throw new BadRequestException("regieId requis");
        }
        try {
            return service.genererProjectionsRegie(dto.regieId, dto.cadrageId, dto.horizonAnnees, dto.modele);
        } catch (Exception e) {
            System.err.println("[GENERER-REGIE] ERROR: " + e.getClass().getName() + ": " + e.getMessage());
            e.printStackTrace(System.err);
            throw e;
        }
    }

    /**
     * Assigner une régie à un utilisateur (analyste de régie)
     */
    @PUT
    @Path("/assigner-regie")
    @Transactional
    public void assignerRegie(@QueryParam("utilisateurId") String utilisateurId,
            @QueryParam("regieId") String regieId) {
        service.assignerRegie(utilisateurId, regieId);
    }

    /**
     * DTO pour la génération de projections d'une régie
     */
    public static class RegieProjectionRequestDto {
        public String regieId;
        public String cadrageId;
        public Integer horizonAnnees;
        public String modele;
    }

    // ==================== CONSULTATION RUBRIQUES ====================

    /**
     * Lister toutes les rubriques avec leur statut de projection
     */
    @GET
    @Path("/all-rubriques")
    public List<Map<String, Object>> listAllRubriques(@QueryParam("cadrageId") String cadrageId) {
        List<Rubrique> rubriques;
        if (cadrageId != null && !cadrageId.trim().isEmpty()) {
            rubriques = Rubrique.list("cadrage.id=?1 order by regie.code asc, code asc", cadrageId);
        } else {
            rubriques = Rubrique.list("order by regie.code asc, code asc");
        }

        // Dédupliquer par code quand pas de cadrageId
        boolean dedup = (cadrageId == null || cadrageId.trim().isEmpty());
        java.util.Set<String> codesVus = new java.util.HashSet<>();

        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Rubrique r : rubriques) {
            if (dedup && codesVus.contains(r.code)) {
                continue;
            }
            if (dedup)
                codesVus.add(r.code);

            Map<String, Object> item = new HashMap<>();
            item.put("id", r.id);
            item.put("code", r.code);
            item.put("libelle", r.libelle);
            item.put("regieCode", r.regie != null ? r.regie.code : null);
            item.put("regieLibelle", r.regie != null ? r.regie.libelle : null);

            // Compter les projections par CODE (toutes rubriques partageant ce code)
            long nbProjections = Hypothese.count(
                    "rubrique.code=?1 and (statut='GENEREE' or statut='SAISIE' or statut='CONSOLIDÉ')", r.code);
            long nbHistorique = RecetteHistorique.count("rubrique.code=?1", r.code);
            item.put("nbProjections", nbProjections);
            item.put("nbHistorique", nbHistorique);
            item.put("hasProjections", nbProjections > 0);
            item.put("hasHistorique", nbHistorique > 0);

            result.add(item);
        }
        return result;
    }

    /**
     * Détail d'une rubrique: historique + projections combinés
     */
    @GET
    @Path("/rubrique-detail/{rubriqueId}")
    public Map<String, Object> getRubriqueDetail(@PathParam("rubriqueId") String rubriqueId) {
        Rubrique rubrique = Rubrique.findById(rubriqueId);
        if (rubrique == null) {
            throw ApiErrors.notFound("Rubrique non trouvée: " + rubriqueId);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", rubrique.id);
        result.put("code", rubrique.code);
        result.put("libelle", rubrique.libelle);
        result.put("regieCode", rubrique.regie != null ? rubrique.regie.code : null);
        result.put("regieLibelle", rubrique.regie != null ? rubrique.regie.libelle : null);

        // Données historiques (par code de rubrique)
        List<RecetteHistorique> historique = RecetteHistorique.list(
                "rubrique.code=?1 order by annee asc", rubrique.code);
        List<Map<String, Object>> historiqueList = new java.util.ArrayList<>();
        for (RecetteHistorique rh : historique) {
            Map<String, Object> item = new HashMap<>();
            item.put("annee", rh.annee);
            item.put("montant", rh.montant);
            item.put("type", "HISTORIQUE");
            historiqueList.add(item);
        }
        result.put("historique", historiqueList);

        // Projections (hypothèses) — chercher par CODE pour trouver toutes les
        // projections liées à ce code de rubrique, quel que soit le cadrage
        int anneeBase = java.time.LocalDate.now().getYear();
        List<Hypothese> hypotheses = Hypothese.list(
                "rubrique.code=?1 order by indexAnnee asc", rubrique.code);
        List<Map<String, Object>> projectionsList = new java.util.ArrayList<>();
        java.util.Set<Integer> anneesVues = new java.util.HashSet<>();
        for (Hypothese h : hypotheses) {
            int annee = anneeBase + h.indexAnnee - 1;
            if (anneesVues.contains(annee))
                continue;
            anneesVues.add(annee);
            Map<String, Object> item = new HashMap<>();
            item.put("annee", annee);
            item.put("montant", h.valeurProjetee);
            item.put("montantSaisi", h.valeurProjeteeSaisie);
            item.put("montantConsolide", h.montantConsolide);
            item.put("fiabilite", h.fiabilite);
            item.put("statut", h.statut);
            item.put("observations", h.observations);
            item.put("type", "PROJECTION");
            projectionsList.add(item);
        }
        result.put("projections", projectionsList);

        return result;
    }

    /**
     * Facteurs disponibles pour une rubrique et une année donnée
     * Retourne les facteurs liés à la rubrique qui ont une FacteurValeur pour
     * l'année spécifiée
     */
    @GET
    @Path("/facteurs-annee")
    public List<Map<String, Object>> getFacteursParAnnee(
            @QueryParam("rubriqueId") String rubriqueId,
            @QueryParam("annee") Integer annee) {
        if (rubriqueId == null || annee == null) {
            throw new BadRequestException("rubriqueId et annee sont requis");
        }

        // Trouver les facteurs liés à cette rubrique via FacteurValeur
        List<Facteur> facteurs = Facteur
                .list("id in (select fv.facteur.id from FacteurValeur fv where fv.rubrique.id = ?1)", rubriqueId);
        List<Map<String, Object>> result = new java.util.ArrayList<>();

        for (Facteur f : facteurs) {
            // Vérifier si ce facteur a une valeur pour l'année demandée
            FacteurValeur fv = FacteurValeur.find("facteur.id=?1 and annee.libelle=?2", f.id, annee).firstResult();
            Map<String, Object> item = new HashMap<>();
            item.put("id", f.id);
            item.put("code", f.code);
            item.put("libelle", f.libelle);
            item.put("uniteDeMesure", f.uniteDeMesure);
            item.put("hasValeur", fv != null);
            item.put("valeur", fv != null ? fv.valeur : null);
            result.add(item);
        }
        return result;
    }

    /**
     * DEBUG: Vérifier les données historiques d'une rubrique
     */
    @GET
    @Path("/debug-historique")
    public Map<String, Object> debugHistorique(@QueryParam("rubriqueId") String rubriqueId) {
        Map<String, Object> result = new HashMap<>();

        // Vérifier si la rubrique existe
        Rubrique rubrique = rubriqueId != null && !rubriqueId.equals("VOTRE_ID") ? Rubrique.findById(rubriqueId) : null;
        result.put("rubriqueExists", rubrique != null);
        result.put("rubriqueId", rubriqueId);

        if (rubrique != null) {
            result.put("rubriqueCode", rubrique.code);
            result.put("rubriqueLibelle", rubrique.libelle);
            result.put("rubriqueRegieId", rubrique.regie != null ? rubrique.regie.id : null);
            result.put("rubriqueCadrageId", rubrique.cadrage != null ? rubrique.cadrage.id : null);

            // Chercher l'historique par ID (ancienne méthode)
            List<RecetteHistorique> histById = RecetteHistorique.list("rubrique.id=?1 order by annee asc", rubriqueId);
            result.put("historiqueCountById", histById.size());

            // Chercher l'historique par CODE (nouvelle méthode)
            List<RecetteHistorique> histByCode = RecetteHistorique.list("rubrique.code=?1 order by annee asc",
                    rubrique.code);
            result.put("historiqueCountByCode", histByCode.size());

            // Lister les années disponibles par CODE
            List<Map<String, Object>> historiqueDetails = new java.util.ArrayList<>();
            for (RecetteHistorique rh : histByCode) {
                Map<String, Object> detail = new HashMap<>();
                detail.put("annee", rh.annee);
                detail.put("montant", rh.montant);
                detail.put("rubriqueId", rh.rubrique.id);
                detail.put("rubriqueCode", rh.rubrique.code);
                historiqueDetails.add(detail);
            }
            result.put("historiqueDetailsByCode", historiqueDetails);
        }

        // Vérifier le total des recettes historiques dans la base
        long totalRecettes = RecetteHistorique.count();
        result.put("totalRecettesEnBase", totalRecettes);

        // Grouper les rubriques par CODE pour voir les doublons
        List<Rubrique> rubriques = Rubrique.list("order by code asc");
        Map<String, List<Map<String, String>>> rubriquesByCode = new java.util.LinkedHashMap<>();
        for (Rubrique r : rubriques) {
            rubriquesByCode.computeIfAbsent(r.code, k -> new java.util.ArrayList<>()).add(
                    Map.of("id", r.id, "libelle", r.libelle, "regieId", r.regie != null ? r.regie.id : "null"));
        }
        result.put("rubriquesByCode", rubriquesByCode);

        // Compter le nombre de codes distincts vs total rubriques
        result.put("totalRubriques", rubriques.size());
        result.put("codesDistincts", rubriquesByCode.size());

        return result;
    }

    // ==================== ASSIGNATION DE FACTEURS ====================

    /**
     * Assigner des facteurs à toutes les rubriques d'une régie
     */
    @POST
    @Path("/assigner-facteurs")
    public Response assignerFacteurs(AssignerFacteursDto dto) {
        if (dto.regieId == null || dto.facteurIds == null || dto.facteurIds.isEmpty()) {
            throw new BadRequestException("regieId et facteurIds sont requis");
        }
        int count = service.assignerFacteursAuxRubriques(dto.regieId, dto.facteurIds);
        Map<String, Object> result = new HashMap<>();
        result.put("message", count + " valeur(s) de facteur assignée(s)");
        result.put("count", count);
        return Response.ok(result).build();
    }

    /**
     * Lister les facteurs disponibles (codes uniques).
     * Retourne tous les facteurs pour permettre l'assignation.
     */
    @GET
    @Path("/facteurs-disponibles")
    public List<Facteur> listFacteursDisponibles(@QueryParam("regieId") String regieId) {
        // Retourner tous les facteurs, dédupliqués par code
        List<Facteur> all = Facteur.listAll(io.quarkus.panache.common.Sort.by("code"));
        java.util.Set<String> seen = new java.util.LinkedHashSet<>();
        List<Facteur> unique = new java.util.ArrayList<>();
        for (Facteur f : all) {
            if (seen.add(f.code)) {
                unique.add(f);
            }
        }
        return unique;
    }

    /**
     * Lister les facteurs actuellement assignés à une rubrique
     */
    @GET
    @Path("/facteurs-rubrique")
    public List<Facteur> getFacteursRubrique(@QueryParam("rubriqueId") String rubriqueId) {
        if (rubriqueId == null) {
            throw new BadRequestException("rubriqueId est requis");
        }
        // Retourner les facteurs liés à cette rubrique via FacteurValeur
        return Facteur.list(
                "id IN (SELECT DISTINCT fv.facteur.id FROM FacteurValeur fv " +
                        "WHERE fv.rubrique.id = ?1) ORDER BY code",
                rubriqueId);
    }

    /**
     * Désassigner un facteur d'une rubrique
     */
    @DELETE
    @Path("/desassigner-facteur")
    @Transactional
    public Response desassignerFacteur(
            @QueryParam("rubriqueId") String rubriqueId,
            @QueryParam("facteurId") String facteurId) {
        if (rubriqueId == null || facteurId == null) {
            throw new BadRequestException("rubriqueId et facteurId sont requis");
        }
        long deleted = service.desassignerFacteurRubrique(rubriqueId, facteurId);
        Map<String, Object> result = new HashMap<>();
        result.put("message", deleted + " valeur(s) supprimée(s)");
        result.put("count", deleted);
        return Response.ok(result).build();
    }

    /**
     * Valeurs d'un facteur pour une rubrique donnée
     */
    @GET
    @Path("/facteurs-valeurs-rubrique")
    public List<Map<String, Object>> getFacteursValeursRubrique(
            @QueryParam("rubriqueId") String rubriqueId,
            @QueryParam("facteurId") String facteurId) {
        if (rubriqueId == null || facteurId == null) {
            throw new BadRequestException("rubriqueId et facteurId sont requis");
        }
        List<FacteurValeur> valeurs = facteurValeurService.findByRubriqueAndFacteur(rubriqueId, facteurId);
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (FacteurValeur fv : valeurs) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", fv.id);
            item.put("facteurId", fv.facteur.id);
            item.put("facteurCode", fv.facteur.code);
            item.put("facteurLibelle", fv.facteur.libelle);
            item.put("annee", fv.anneeVal);
            item.put("valeur", fv.valeur);
            item.put("indexAnnee", fv.indexAnnee);
            result.add(item);
        }
        return result;
    }

    /**
     * Annuler la consolidation d'une hypothèse (agent central uniquement)
     */
    @PUT
    @Path("/annuler-consolidation/{hypotheseId}")
    @Transactional
    public Map<String, Object> annulerConsolidation(@PathParam("hypotheseId") String hypotheseId) {
        Hypothese h = service.annulerConsolidation(hypotheseId);
        Map<String, Object> result = new HashMap<>();
        result.put("id", h.id);
        result.put("statut", h.statut);
        result.put("montantConsolide", h.montantConsolide);
        return result;
    }

    /**
     * DIAGNOSTIC: Vérifier les facteurs trouvés pour une rubrique
     * À SUPPRIMER après debug
     */
    @GET
    @Path("/debug-facteurs")
    public Map<String, Object> debugFacteurs(@QueryParam("rubriqueId") String rubriqueId) {
        Map<String, Object> result = new HashMap<>();

        Rubrique rubrique = Rubrique.findById(rubriqueId);
        result.put("rubriqueId", rubriqueId);
        result.put("rubriqueFound", rubrique != null);
        result.put("rubriqueCode", rubrique != null ? rubrique.code : "N/A");

        // Compter les marqueurs d'assignation (indexAnnee = -1) pour cette rubrique
        long markersCount = FacteurValeur.count("rubrique.id=?1 and indexAnnee=-1", rubriqueId);
        result.put("assignmentMarkers_byId", markersCount);

        // Compter les marqueurs par code (tous cadrages)
        if (rubrique != null) {
            long markersByCode = FacteurValeur.count("rubrique.code=?1 and indexAnnee=-1", rubrique.code);
            result.put("assignmentMarkers_byCode", markersByCode);
        }

        // Compter les valeurs globales (rubrique IS NULL, indexAnnee != -1)
        long globalValues = FacteurValeur.count("rubrique IS NULL and indexAnnee != -1");
        result.put("globalFacteurValues_total", globalValues);

        // Compter les valeurs globales avec annee NULL
        long globalWithNullAnnee = FacteurValeur.count("rubrique IS NULL and indexAnnee != -1 and annee IS NULL");
        result.put("globalFacteurValues_anneeNull", globalWithNullAnnee);

        // Tester findHistoriqueFacteurs
        List<FacteurValeur> found = facteurValeurService.findHistoriqueFacteurs(rubriqueId);
        result.put("findHistoriqueFacteurs_count", found.size());

        List<Map<String, Object>> details = new java.util.ArrayList<>();
        for (FacteurValeur fv : found) {
            Map<String, Object> detail = new HashMap<>();
            detail.put("facteurCode", fv.facteur.code);
            detail.put("anneeVal", fv.anneeVal);
            detail.put("anneeFK", fv.annee != null ? fv.annee.libelle : "NULL");
            detail.put("valeur", fv.valeur);
            details.add(detail);
        }
        result.put("facteurValeurs", details);

        return result;
    }

    /**
     * TEMPORAIRE: Insérer les valeurs historiques des facteurs (2017-2025)
     * À SUPPRIMER après utilisation
     */
    @POST
    @Path("/insert-historical-facteurs")
    @Transactional
    public Map<String, Object> insertHistoricalFacteurs() {
        Map<String, Object> result = new HashMap<>();
        int count = 0;

        // Données historiques réalistes pour chaque facteur
        String[][] facteurData = {
                // facteurId, annees et valeurs...
                { "F26-PET-BRENT", "2017:54.8", "2018:71.3", "2019:64.2", "2020:41.8", "2021:70.7", "2022:101.2",
                        "2023:82.6", "2024:78.5", "2025:75.0" },
                { "F26-BAN-PLUV", "2017:1180", "2018:1220", "2019:1050", "2020:1340", "2021:1275", "2022:1160",
                        "2023:1290", "2024:1240", "2025:1260" },
                { "F26-CAC-PRIX", "2017:2030", "2018:2280", "2019:2350", "2020:2450", "2021:2550", "2022:2410",
                        "2023:3350", "2024:4200", "2025:4500" },
                { "F26-BAN-PROD", "2017:1964", "2018:2156", "2019:2207", "2020:2230", "2021:2209", "2022:2252",
                        "2023:2300", "2024:2350", "2025:2400" },
                { "F26-OR-COURS", "2017:1257", "2018:1268", "2019:1393", "2020:1770", "2021:1798", "2022:1800",
                        "2023:1943", "2024:2050", "2025:2200" }
        };

        for (String[] row : facteurData) {
            String facteurId = row[0];
            ci.budget.entities.Facteur facteur = ci.budget.entities.Facteur.findById(facteurId);
            if (facteur == null) {
                result.put("error_" + facteurId, "Facteur non trouvé");
                continue;
            }

            for (int i = 1; i < row.length; i++) {
                String[] parts = row[i].split(":");
                int annee = Integer.parseInt(parts[0]);
                double valeur = Double.parseDouble(parts[1]);

                // Vérifier si la valeur existe déjà
                long existing = FacteurValeur.count(
                        "facteur.id=?1 and anneeVal=?2 and rubrique IS NULL and indexAnnee != -1",
                        facteurId, annee);
                if (existing > 0)
                    continue;

                String exId = "EX-" + annee;
                ci.budget.entities.ExerciceBudgetaire ex = ci.budget.entities.ExerciceBudgetaire.findById(exId);

                FacteurValeur fv = new FacteurValeur();
                fv.facteur = facteur;
                fv.rubrique = null;
                fv.indexAnnee = 0;
                fv.anneeVal = annee;
                fv.valeur = java.math.BigDecimal.valueOf(valeur);
                fv.annee = ex;
                fv.persist();
                count++;
            }
        }

        result.put("inserted", count);
        result.put("message", "Valeurs historiques insérées");
        return result;
    }
}
