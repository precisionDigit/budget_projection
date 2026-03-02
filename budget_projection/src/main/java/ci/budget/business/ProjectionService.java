package ci.budget.business;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;
import javax.transaction.Transactional;
import javax.ws.rs.BadRequestException;

import ci.budget.business.ia.IaService;
import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.ConsolidationGlobaleDto;
import ci.budget.dtos.HypotheseSaisieDto;
import ci.budget.dtos.IaPredictRequestDto;
import ci.budget.dtos.IaPredictResponseDto;
import ci.budget.dtos.ProjectionDetailDto;
import ci.budget.dtos.ProjectionRequestDto;
import ci.budget.dtos.ProjectionTotauxDto;
import ci.budget.dtos.RubriqueProjectionDto;
import ci.budget.dtos.SeriePointDto;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.Hypothese;
import ci.budget.entities.RecetteHistorique;
import ci.budget.entities.Regie;
import ci.budget.entities.Rubrique;
import ci.budget.entities.Utilisateur;

@ApplicationScoped
public class ProjectionService {

	@Inject
	IaService iaService;

	@Inject
	ExerciceBudgetaireService exerciceService;

	@Inject
	FacteurValeurService facteurValeurService;

	@Inject
	RecetteHistoriqueService recetteHistoriqueService;

	// ==================== MÉTHODES DU REMOTE (nouvelles) ====================

	/**
	 * Construit la série Y à partir des RecetteHistorique trouvées par CODE de
	 * rubrique
	 * (toutes cadrages confondus) plutôt que par ID spécifique.
	 */
	private List<SeriePointDto> buildYFromHistorique(String rubriqueCode, int anneeBase) {
		List<RecetteHistorique> hist = recetteHistoriqueService.findHistoriqueParCode(rubriqueCode, anneeBase);

		// Dédupliquer par année (garder le premier)
		Set<Integer> anneesVues = new HashSet<>();
		List<SeriePointDto> y = new ArrayList<SeriePointDto>();
		for (RecetteHistorique rh : hist) {
			Integer year = rh.annee;
			if (anneesVues.contains(year))
				continue;
			anneesVues.add(year);
			String ds = LocalDate.of(year.intValue(), 1, 1).toString();

			Double val = null;
			if (rh.montant != null) {
				val = rh.montant.doubleValue();
			}
			y.add(new SeriePointDto(ds, val));
		}
		return y;
	}

	// Message d'erreur temporaire — accessible via getLastError() après appel
	private final ThreadLocal<String> lastErrorTL = new ThreadLocal<>();

	public String getLastError() {
		return lastErrorTL.get();
	}

	@Transactional
	public IaPredictResponseDto genererPourRubrique(ProjectionRequestDto dto) {
		lastErrorTL.remove();

		Rubrique rubrique = Rubrique.findById(dto.rubriqueId);
		if (rubrique == null) {
			lastErrorTL.set("Rubrique introuvable: " + dto.rubriqueId);
			return null;
		}

		// Vérifier si la rubrique est consolidée → bloquer la génération
		long nbConsolide = Hypothese.count("rubrique.code=?1 and statut='CONSOLIDÉ'", rubrique.code);
		if (nbConsolide > 0) {
			lastErrorTL.set("Rubrique " + rubrique.code + " est consolidée, génération impossible");
			return null;
		}

		try {
			// 1) Construire y
			List<SeriePointDto> y = new ArrayList<SeriePointDto>();
			ExerciceBudgetaire ex = exerciceService.getExerciceEnElaboration();
			int anneeBase = ex.libelle;
			y = buildYFromHistorique(rubrique.code, anneeBase);

			if (y.size() < 3) {
				throw new IllegalStateException(
						"Série y insuffisante (min 3 points) pour la rubrique " + rubrique.code);
			}

			// 2) exogenous (historique) + futureExogenous (horizon de projection)
			// Récupérer TOUTES les valeurs globales pour les facteurs assignés à la
			// rubrique
			List<FacteurValeur> allFacteurValeurs = facteurValeurService.findHistoriqueFacteurs(dto.rubriqueId);
			System.out.println("[PROJECTION] rubrique=" + rubrique.code + " rubriqueId=" + dto.rubriqueId
					+ " anneeBase=" + anneeBase + " allValues=" + allFacteurValeurs.size());
			// DEBUG: Afficher les facteurs trouvés
			Set<String> facteursNoms = new HashSet<>();
			for (FacteurValeur fv : allFacteurValeurs) {
				facteursNoms.add(fv.facteur.code);
			}
			System.out.println("[PROJECTION] Facteurs trouvés: " + facteursNoms);

			// Historique : années <= anneeBase → sert à entraîner le modèle
			List<FacteurValeur> hist = new ArrayList<FacteurValeur>();
			// Futur : années dans (anneeBase, anneeBase+horizon] → hypothèses futures
			List<FacteurValeur> fut = new ArrayList<FacteurValeur>();
			int maxFutureYear = anneeBase + dto.horizonAnnees;

			for (FacteurValeur fv : allFacteurValeurs) {
				if (fv.anneeVal == null)
					continue;
				if (fv.anneeVal <= anneeBase) {
					hist.add(fv);
				} else if (fv.anneeVal <= maxFutureYear) {
					fut.add(fv);
				}
			}

			Map<String, List<SeriePointDto>> exogenous = buildExogenous(hist);
			Map<String, List<SeriePointDto>> futureExogenous = buildExogenous(fut);

			System.out.println(
					"[PROJECTION] hist=" + hist.size() + " exo=" + (exogenous != null ? exogenous.keySet() : "null")
							+ " fut=" + fut.size() + " futExo="
							+ (futureExogenous != null ? futureExogenous.keySet() : "null"));

			// Ne passer les facteurs que si on a au moins des données historiques
			if (exogenous.isEmpty()) {
				exogenous = null;
				futureExogenous = null;
				System.out.println("[PROJECTION] Aucun exogenous historique → facteurs ignorés");
			} else if (futureExogenous.isEmpty()) {
				futureExogenous = null; // Pas de données futures, mais le modèle utilisera la dernière valeur connue
			}

			// 3) Appel IA
			IaPredictRequestDto req = new IaPredictRequestDto();
			req.modelType = dto.modele;
			req.horizon = Integer.valueOf(dto.horizonAnnees);
			req.y = y;
			req.exogenous = exogenous;
			req.futureExogenous = futureExogenous;

			IaPredictResponseDto resp = iaService.predict(req);

			// 4) Persist hypothèses OK
			saveHypotheses(rubrique, resp);

			return resp;

		} catch (Exception e) {
			String msg = e.getMessage();
			System.err.println("[PROJECTION] Erreur pour rubrique " + rubrique.code + ": " + msg);
			e.printStackTrace(System.err);
			lastErrorTL.set("Erreur projection " + rubrique.code + ": " + msg);
			return null;
		}
	}

	private void saveHypothesesErreur(Rubrique rubrique, int horizon, String messageErreur) {
		// Supprimer les anciennes hypothèses NON consolidées pour ce CODE
		List<Rubrique> rubriquesAvecCode = Rubrique.list("code=?1", rubrique.code);
		for (Rubrique rb : rubriquesAvecCode) {
			Hypothese.delete("rubrique.id=?1 and statut != 'CONSOLIDÉ'", rb.id);
		}

		String msg = messageErreur;
		if (msg == null || msg.trim().isEmpty()) {
			msg = "Erreur inconnue lors de la projection";
		}
		if (msg.length() > 500) {
			msg = msg.substring(0, 500);
		}

		for (int i = 0; i < horizon; i++) {
			int indexAnnee = i + 1;

			Hypothese h = new Hypothese();
			h.id = java.util.UUID.randomUUID().toString();
			h.rubrique = rubrique;
			h.indexAnnee = Integer.valueOf(indexAnnee);

			h.valeurProjetee = java.math.BigDecimal.ZERO;
			h.valeurProjeteeSaisie = null;
			h.valeurRealisee = null;
			h.ecart = null;

			h.fiabilite = null;
			h.statut = "ERREUR";
			h.observations = msg;

			h.persist();
		}
	}

	private Map<String, List<SeriePointDto>> buildExogenous(List<FacteurValeur> values) {
		Map<String, List<SeriePointDto>> map = new HashMap<String, List<SeriePointDto>>();

		for (FacteurValeur fv : values) {
			String facteurCode = fv.facteur.code;
			List<SeriePointDto> list = map.get(facteurCode);
			if (list == null) {
				list = new ArrayList<SeriePointDto>();
				map.put(facteurCode, list);
			}

			Integer year = fv.anneeVal != null ? fv.anneeVal
					: (fv.annee != null ? fv.annee.libelle : null);
			if (year == null)
				continue; // Ignorer les valeurs sans année
			String ds = LocalDate.of(year.intValue(), 1, 1).toString();

			Double yValue = null;
			if (fv.valeur != null) {
				yValue = fv.valeur.doubleValue();
			}

			list.add(new SeriePointDto(ds, yValue));
		}

		// Tri par date pour chaque facteur
		for (Map.Entry<String, List<SeriePointDto>> entry : map.entrySet()) {
			entry.getValue().sort(Comparator.comparing(a -> a.ds));
		}

		return map;
	}

	private void saveHypotheses(Rubrique rubrique, IaPredictResponseDto resp) {
		if (resp == null || resp.forecast == null || resp.forecast.isEmpty()) {
			System.err
					.println("[SAVE-HYP] Pas de forecast pour rubrique " + rubrique.code + " — hypothèses conservées");
			return;
		}

		// Supprimer les anciennes hypothèses NON consolidées pour ce CODE
		// MySQL ne supporte pas les JOINs dans les DELETE → trouver les IDs d'abord
		List<Rubrique> rubriquesAvecCode = Rubrique.list("code=?1", rubrique.code);
		for (Rubrique rb : rubriquesAvecCode) {
			Hypothese.delete("rubrique.id=?1 and statut != 'CONSOLIDÉ'", rb.id);
		}

		for (int i = 0; i < resp.forecast.size(); i++) {
			int indexAnnee = i + 1;

			Hypothese h = new Hypothese();
			h.rubrique = rubrique;
			h.indexAnnee = Integer.valueOf(indexAnnee);

			Double yhat = resp.forecast.get(i).yhat;
			if (yhat != null) {
				h.valeurProjetee = java.math.BigDecimal.valueOf(yhat.doubleValue());
			} else {
				h.valeurProjetee = java.math.BigDecimal.ZERO;
				h.valeurProjeteeSaisie = null;
			}

			Double fiab = resp.forecast.get(i).fiabilite;
			h.fiabilite = fiab;

			h.valeurRealisee = null;
			h.ecart = null;

			h.statut = "GENEREE";
			h.observations = null;

			h.persist();
		}
	}

	// ==================== MÉTHODES CONSERVÉES (saisie + consolidation)
	// ====================

	@Transactional
	public Hypothese saisir(HypotheseSaisieDto dto) {
		Hypothese h = Hypothese.findById(dto.hypotheseId);
		if (h == null) {
			throw ApiErrors.notFound("Hypothèse introuvable");
		}
		h.valeurProjeteeSaisie = dto.valeurProjeteeSaisie;
		// Calculer l'écart si valeurRealisee est disponible
		if (h.valeurRealisee != null && dto.valeurProjeteeSaisie != null) {
			h.ecart = h.valeurRealisee.subtract(dto.valeurProjeteeSaisie);
		} else {
			h.ecart = null;
		}
		// Si on efface la saisie (null), revenir au statut GENEREE
		h.statut = dto.valeurProjeteeSaisie != null ? "SAISIE" : "GENEREE";
		return h;
	}

	/**
	 * CONSOLIDATION GLOBALE - totaux globaux pour toutes les régies d'un cadrage -
	 * détails (liste) de toutes les hypothèses générées/saisies
	 */
	public ConsolidationGlobaleDto consoliderCadrage(String cadrageId) {
		if (cadrageId == null || cadrageId.trim().isEmpty()) {
			throw ApiErrors.badRequest("cadrageId requis");
		}

		ProjectionTotauxDto totaux = calculerTotauxGlobaux(cadrageId);
		List<ProjectionDetailDto> details = chargerDetails(cadrageId);

		ConsolidationGlobaleDto dto = new ConsolidationGlobaleDto();
		dto.cadrageId = cadrageId;
		dto.totaux = totaux;
		dto.details = details;
		return dto;
	}

	private ProjectionTotauxDto calculerTotauxGlobaux(String cadrageId) {
		String jpql = "select coalesce(sum(h.valeurProjetee),0), " + "coalesce(sum(h.valeurProjeteeSaisie),0), "
				+ "count(h) " + "from Hypothese h join h.rubrique r "
				+ "where r.cadrage.id = ?1 and h.statut in ('GENEREE','SAISIE')";

		Object[] row = (Object[]) Hypothese.getEntityManager().createQuery(jpql).setParameter(1, cadrageId)
				.getSingleResult();

		ProjectionTotauxDto t = new ProjectionTotauxDto();
		t.totalProjetee = (BigDecimal) row[0];
		t.totalSaisie = (BigDecimal) row[1];
		t.nombreLignes = (Long) row[2];
		return t;
	}

	@SuppressWarnings("unchecked")
	private List<ProjectionDetailDto> chargerDetails(String cadrageId) {
		String jpql = "select r.regie.code, r.regie.libelle, " + "r.code, r.libelle, " + "h.indexAnnee, "
				+ "h.valeurProjetee, h.valeurProjeteeSaisie, h.statut " + "from Hypothese h join h.rubrique r "
				+ "where r.cadrage.id = ?1 and h.statut in ('GENEREE','SAISIE') "
				+ "order by r.regie.code, r.code, h.indexAnnee";

		List<Object[]> rows = Hypothese.getEntityManager().createQuery(jpql).setParameter(1, cadrageId).getResultList();

		List<ProjectionDetailDto> details = new ArrayList<ProjectionDetailDto>();

		for (int i = 0; i < rows.size(); i++) {
			Object[] row = rows.get(i);

			ProjectionDetailDto d = new ProjectionDetailDto();
			d.regieCode = (String) row[0];
			d.regieLibelle = (String) row[1];
			d.rubriqueCode = (String) row[2];
			d.rubriqueLibelle = (String) row[3];
			d.indexAnnee = (Integer) row[4];
			d.valeurProjetee = (BigDecimal) row[5];
			d.valeurProjeteeSaisie = (BigDecimal) row[6];
			d.statut = (String) row[7];

			details.add(d);
		}

		return details;
	}

	// ==================== MÉTHODES ANALYSTE REGIE (conservées)
	// ====================

	/**
	 * Récupérer les rubriques d'une régie avec leurs projections
	 */
	public List<RubriqueProjectionDto> listRubriquesAvecProjections(String regieId, String cadrageId) {
		List<Rubrique> rubriques;
		if (cadrageId != null && !cadrageId.trim().isEmpty()) {
			rubriques = Rubrique.list("regie.id = ?1 and cadrage.id = ?2 order by code", regieId, cadrageId);
		} else {
			rubriques = Rubrique.list("regie.id = ?1 order by code", regieId);
		}

		// Déterminer l'année de base pour vérifier les prérequis
		ExerciceBudgetaire ex = exerciceService.getExerciceEnElaboration();
		int anneeBase = ex != null ? ex.libelle : java.time.LocalDate.now().getYear();

		// Dédupliquer par CODE (pas par ID) pour éviter les doublons
		// quand la même rubrique existe dans plusieurs cadrages
		Map<String, RubriqueProjectionDto> resultMap = new LinkedHashMap<>();
		Set<String> codesVus = new HashSet<>();

		for (Rubrique r : rubriques) {
			if (codesVus.contains(r.code)) {
				continue;
			}

			// FILTRE: Ne garder que les rubriques avec au moins 3 RecetteHistorique
			// On cherche par CODE (pas par ID) pour trouver les données historiques
			// liées à des rubriques d'autres cadrages
			List<SeriePointDto> y = buildYFromHistorique(r.code, anneeBase);
			if (y.size() < 3) {
				continue; // Passer cette rubrique silencieusement
			}

			codesVus.add(r.code);

			RubriqueProjectionDto dto = new RubriqueProjectionDto();
			dto.id = r.id;
			dto.code = r.code;
			dto.libelle = r.libelle;

			List<Hypothese> hypotheses = new ArrayList<>();
			// Chercher les hypothèses pour TOUTES les rubriques ayant le même code
			// (car la génération peut avoir créé les hypothèses sous un autre cadrage)
			List<Rubrique> rubriquesMemCode = Rubrique.list("code=?1", r.code);
			for (Rubrique rb : rubriquesMemCode) {
				hypotheses.addAll(Hypothese.list("rubrique.id=?1 order by indexAnnee asc", rb.id));
			}

			List<RubriqueProjectionDto.ProjectionAnneeDto> projections = new ArrayList<>();
			LocalDateTime derniere = null;

			int anneeBaseDto = LocalDate.now().getYear();
			Set<Integer> anneesVues = new HashSet<>();

			for (Hypothese h : hypotheses) {
				int annee = anneeBaseDto + h.indexAnnee - 1;
				if (anneesVues.contains(annee)) {
					continue;
				}
				anneesVues.add(annee);

				RubriqueProjectionDto.ProjectionAnneeDto p = new RubriqueProjectionDto.ProjectionAnneeDto();
				p.annee = annee;
				p.montantProjete = h.valeurProjetee;
				p.montantSaisi = h.valeurProjeteeSaisie;
				p.fiabilite = h.fiabilite;
				p.statut = h.statut;
				p.observations = h.observations;
				p.hypotheseId = h.id;
				p.montantConsolide = h.montantConsolide;
				projections.add(p);

				if (derniere == null) {
					derniere = LocalDateTime.now();
				}
			}

			dto.projections = projections;
			dto.derniereProjection = derniere;
			resultMap.put(r.id, dto);
		}

		return new ArrayList<>(resultMap.values());
	}

	/**
	 * Générer les projections pour toutes les rubriques d'une régie
	 */
	@Transactional
	public List<RubriqueProjectionDto> genererProjectionsRegie(String regieId, String cadrageId, Integer horizonAnnees,
			String modele) {
		if (horizonAnnees == null || horizonAnnees <= 0) {
			horizonAnnees = 4;
		}

		// Charger TOUTES les rubriques de la régie (sans filtre cadrage)
		// car le frontend affiche toutes les rubriques sans filtre cadrage
		// et l'utilisateur s'attend à ce que le batch traite celles affichées
		List<Rubrique> rubriques = Rubrique.list("regie.id=?1 order by code", regieId);

		// Dédupliquer par code pour ne pas générer deux fois
		Set<String> codesTraites = new HashSet<>();
		int nbOk = 0, nbErr = 0, nbConsol = 0;
		for (Rubrique r : rubriques) {
			if (codesTraites.contains(r.code))
				continue;
			codesTraites.add(r.code);

			// Vérifier si la rubrique a déjà une hypothèse CONSOLIDÉE → la sauter
			// Chercher par CODE pour trouver les consolidations dans tous les cadrages
			long nbConsolide = Hypothese.count("rubrique.code=?1 and statut='CONSOLIDÉ'", r.code);
			if (nbConsolide > 0) {
				System.out.println("[GENERER-REGIE] Rubrique " + r.code + " déjà consolidée → ignorée");
				nbConsol++;
				continue;
			}
			ProjectionRequestDto req = new ProjectionRequestDto();
			req.rubriqueId = r.id;
			req.horizonAnnees = horizonAnnees;
			req.modele = modele;
			try {
				IaPredictResponseDto result = genererPourRubrique(req);
				if (result != null) {
					System.out.println("[GENERER-REGIE] OK rubrique " + r.code);
					nbOk++;
				} else {
					System.err.println("[GENERER-REGIE] ECHEC rubrique " + r.code + ": " + getLastError());
					nbErr++;
				}
			} catch (Exception e) {
				System.err.println("[GENERER-REGIE] EXCEPTION rubrique " + r.code + ": " + e.getMessage());
				nbErr++;
			}
		}
		System.out.println("[GENERER-REGIE] BILAN: " + nbOk + " OK, " + nbErr + " erreurs, " + nbConsol
				+ " consolidées, sur " + codesTraites.size() + " rubriques");

		return listRubriquesAvecProjections(regieId, cadrageId);
	}

	/**
	 * Assigner une régie à un utilisateur
	 */
	@Transactional
	public void assignerRegie(String utilisateurId, String regieId) {
		Utilisateur u = Utilisateur.findById(utilisateurId);
		if (u == null) {
			throw ApiErrors.notFound("Utilisateur non trouvé: " + utilisateurId);
		}

		if (regieId == null || regieId.trim().isEmpty()) {
			u.regie = null;
		} else {
			Regie r = Regie.findById(regieId);
			if (r == null) {
				throw ApiErrors.notFound("Régie non trouvée: " + regieId);
			}
			u.regie = r;
		}
	}

	// ==================== MÉTHODES AGENT CENTRAL (conservées) ====================

	/**
	 * Consolider une hypothèse - valider le montant généré ou saisi
	 * Priorité: valeurProjeteeSaisie > valeurProjetee
	 */
	@Transactional
	public Hypothese consolider(String hypotheseId, BigDecimal montantConsolide) {
		Hypothese h = Hypothese.findById(hypotheseId);
		if (h == null) {
			throw ApiErrors.notFound("Hypothèse introuvable: " + hypotheseId);
		}
		// Auto-pick: montant saisi (priorité) sinon montant projeté
		if (montantConsolide != null) {
			h.montantConsolide = montantConsolide;
		} else if (h.valeurProjeteeSaisie != null) {
			h.montantConsolide = h.valeurProjeteeSaisie;
		} else {
			h.montantConsolide = h.valeurProjetee;
		}
		h.statut = "CONSOLIDÉ";
		return h;
	}

	/**
	 * Annuler la consolidation d'une hypothèse
	 */
	@Transactional
	public Hypothese annulerConsolidation(String hypotheseId) {
		Hypothese h = Hypothese.findById(hypotheseId);
		if (h == null) {
			throw ApiErrors.notFound("Hypothèse introuvable: " + hypotheseId);
		}
		h.montantConsolide = null;
		// Remettre le statut précédent
		if (h.valeurProjeteeSaisie != null) {
			h.statut = "SAISIE";
		} else {
			h.statut = "GENEREE";
		}
		return h;
	}

	/**
	 * Lister toutes les rubriques d'un cadrage (toutes régies) avec projections
	 * Utilisé par l'écran de consolidation de l'agent central
	 */
	public List<RubriqueProjectionDto> listRubriquesByCadrage(String cadrageId) {
		List<Rubrique> rubriques = Rubrique.list("cadrage.id=?1 order by regie.code, code", cadrageId);

		Map<String, RubriqueProjectionDto> resultMap = new LinkedHashMap<>();

		for (Rubrique r : rubriques) {
			// Dédupliquer par code
			if (resultMap.containsKey(r.code)) {
				continue;
			}

			RubriqueProjectionDto dto = new RubriqueProjectionDto();
			dto.id = r.id;
			dto.code = r.code;
			dto.libelle = r.libelle;
			dto.regieCode = r.regie != null ? r.regie.code : null;
			dto.regieLibelle = r.regie != null ? r.regie.libelle : null;

			// Chercher les hypothèses par CODE (pas par ID)
			List<Hypothese> hypotheses = Hypothese.list(
					"rubrique.code=?1 order by indexAnnee asc", r.code);

			List<RubriqueProjectionDto.ProjectionAnneeDto> projections = new ArrayList<>();
			int anneeBase = LocalDate.now().getYear();
			Set<Integer> anneesVues = new HashSet<>();

			for (Hypothese h : hypotheses) {
				int annee = anneeBase + h.indexAnnee - 1;
				if (anneesVues.contains(annee)) {
					continue;
				}
				anneesVues.add(annee);

				RubriqueProjectionDto.ProjectionAnneeDto p = new RubriqueProjectionDto.ProjectionAnneeDto();
				p.annee = annee;
				p.montantProjete = h.valeurProjetee;
				p.montantSaisi = h.valeurProjeteeSaisie;
				p.fiabilite = h.fiabilite;
				p.statut = h.statut;
				p.observations = h.observations;
				p.hypotheseId = h.id;
				p.montantConsolide = h.montantConsolide;
				projections.add(p);
			}

			dto.projections = projections;
			resultMap.put(r.code, dto);
		}

		return new ArrayList<>(resultMap.values());
	}

	// ==================== ASSIGNATION DE FACTEURS ====================

	/**
	 * Assigner des facteurs à toutes les rubriques d'une régie.
	 * Crée un enregistrement marqueur (indexAnnee = -1) par facteur-rubrique.
	 */
	@Transactional
	public int assignerFacteursAuxRubriques(String regieId, List<String> facteurIds) {
		List<Rubrique> rubriques = Rubrique.list("regie.id", regieId);
		if (rubriques.isEmpty()) {
			throw ApiErrors.notFound("Aucune rubrique trouvée pour cette régie");
		}

		int count = 0;
		for (String facteurId : facteurIds) {
			ci.budget.entities.Facteur facteur = ci.budget.entities.Facteur.findById(facteurId);
			if (facteur == null)
				continue;

			for (Rubrique rubrique : rubriques) {
				// Vérifier si assignation déjà existante
				Long existing = FacteurValeur.count(
						"facteur.id = ?1 and rubrique.id = ?2",
						facteur.id, rubrique.id);
				if (existing > 0)
					continue;

				// Créer un marqueur d'assignation (indexAnnee = -1)
				FacteurValeur marker = new FacteurValeur();
				marker.facteur = facteur;
				marker.rubrique = rubrique;
				marker.indexAnnee = -1;
				marker.valeur = java.math.BigDecimal.ZERO;
				ExerciceBudgetaire ex = ExerciceBudgetaire.find("ORDER BY libelle ASC").firstResult();
				marker.annee = ex;
				marker.anneeVal = ex != null ? ex.libelle : 0;
				marker.persist();
				count++;
			}
		}
		return count;
	}

	/**
	 * Désassigner un facteur d'une rubrique donnée.
	 */
	@Transactional
	public long desassignerFacteurRubrique(String rubriqueId, String facteurId) {
		ci.budget.entities.Facteur facteur = ci.budget.entities.Facteur.findById(facteurId);
		if (facteur == null)
			return 0;
		return FacteurValeur.delete(
				"facteur.id = ?1 and rubrique.id = ?2",
				facteur.id, rubriqueId);
	}
}
