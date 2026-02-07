package ci.budget.business;

import ci.budget.business.ia.IaService;
import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.ConsolidationGlobaleDto;
import ci.budget.dtos.HypotheseSaisieDto;
import ci.budget.dtos.IaPredictRequestDto;
import ci.budget.dtos.IaPredictResponseDto;
import ci.budget.dtos.ProjectionDetailDto;
import ci.budget.dtos.ProjectionRequestDto;
import ci.budget.dtos.ProjectionTotauxDto;
import ci.budget.entities.Facteur;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.Hypothese;
import ci.budget.entities.RecetteHistorique;
import ci.budget.entities.Rubrique;

import javax.enterprise.context.ApplicationScoped;
import javax.inject.Inject;
import javax.transaction.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@ApplicationScoped
public class ProjectionService {

	@Inject
	IaService iaService;

	private String dateDebutAnnee(int annee) {
		return LocalDate.of(annee, 1, 1).toString();
	}

	@Transactional
	public List<Hypothese> enregistrerProjectionNonEffective(Rubrique rubrique, int horizon, String message) {

		Hypothese.delete("rubrique.id=?1 and statut='GENEREE'", rubrique.id);
		List<Hypothese> result = new ArrayList<Hypothese>();

		for (int i = 1; i <= horizon; i++) {
			Hypothese h = new Hypothese();
			h.id = UUID.randomUUID().toString();
			h.rubrique = rubrique;
			h.indexAnnee = i;

			h.valeurProjetee = BigDecimal.ZERO;
			h.valeurProjeteeSaisie = null;
			h.valeurRealisee = null;
			h.ecart = null;

			h.statut = "ERREUR";
			h.observations = message;

			h.persist();
			result.add(h);
		}
		return result;
	}

	@Transactional
	public List<Hypothese> generer(ProjectionRequestDto dto) {
		String obs = "";
		if (dto == null || dto.rubriqueId == null || dto.rubriqueId.trim().isEmpty()) {
			throw ApiErrors.badRequest("rubriqueId requis");
		}
		if (dto.horizonAnnees == null || dto.horizonAnnees <= 0) {
			throw ApiErrors.badRequest("horizonAnnees doit être > 0");
		}

		Rubrique rubrique = Rubrique.findById(dto.rubriqueId);
		if (rubrique == null) {
			throw ApiErrors.notFound("Rubrique introuvable");
		}

		List<RecetteHistorique> hist = RecetteHistorique.list("rubrique.id=?1 order by annee asc", dto.rubriqueId);
		if (hist.size() < 5) {
			obs = "Historique insuffisant (min 5 années) pour projeter";
			return enregistrerProjectionNonEffective(rubrique, dto.horizonAnnees, obs);
		} else {

			IaPredictRequestDto req = new IaPredictRequestDto();
			req.modelType = dto.modele == null ? "PROPHET" : dto.modele;

			List<IaPredictRequestDto.SeriePoint> serieY = new ArrayList<IaPredictRequestDto.SeriePoint>();
			for (int i = 0; i < hist.size(); i++) {
				RecetteHistorique h = hist.get(i);
				IaPredictRequestDto.SeriePoint p = new IaPredictRequestDto.SeriePoint();
				p.ds = dateDebutAnnee(h.annee);
				p.y = Double.valueOf(h.montant.doubleValue());
				serieY.add(p);
			}
			req.y = serieY;

			List<Facteur> facteurs = Facteur.list("rubrique.id=?1 order by code asc", dto.rubriqueId);
			if (facteurs != null && !facteurs.isEmpty()) {
				Map<String, List<IaPredictRequestDto.SeriePoint>> exo = new LinkedHashMap<String, List<IaPredictRequestDto.SeriePoint>>();

				for (int fIndex = 0; fIndex < facteurs.size(); fIndex++) {
					Facteur f = facteurs.get(fIndex);

					List<FacteurValeur> vals = FacteurValeur.list("facteur.id=?1 order by annee asc", f.id);
					Map<Integer, BigDecimal> byYear = new LinkedHashMap<Integer, BigDecimal>();
					for (int v = 0; v < vals.size(); v++) {
						FacteurValeur fv = vals.get(v);
						byYear.put(fv.annee, fv.valeur);
					}

					List<IaPredictRequestDto.SeriePoint> serieF = new ArrayList<IaPredictRequestDto.SeriePoint>();
					for (int i = 0; i < hist.size(); i++) {
						RecetteHistorique h = hist.get(i);
						BigDecimal value = byYear.get(h.annee);
						if (value == null) {
							value = BigDecimal.ZERO;
						}
						IaPredictRequestDto.SeriePoint p = new IaPredictRequestDto.SeriePoint();
						p.ds = dateDebutAnnee(h.annee);
						p.y = Double.valueOf(value.doubleValue());
						serieF.add(p);
					}

					exo.put(f.code, serieF);
				}

				req.exogenous = exo;
			}

			IaPredictResponseDto resp = iaService.predict(req);
			Hypothese.delete("rubrique.id=?1 and statut='GENEREE'", dto.rubriqueId);

			int lastYear = hist.get(hist.size() - 1).annee;

			int created = 0;
			List<Hypothese> result = new ArrayList<Hypothese>();
			for (int i = 0; i < resp.forecast.size(); i++) {
				IaPredictResponseDto.ForecastPoint fp = resp.forecast.get(i);
				int year = LocalDate.parse(fp.ds).getYear();
				if (year <= lastYear) {
					continue;
				}
				created = created + 1;
				if (created > dto.horizonAnnees) {
					break;
				}

				BigDecimal yhat = BigDecimal.valueOf(fp.yhat.doubleValue()).setScale(0, RoundingMode.HALF_UP);

				Hypothese h = new Hypothese();
				h.rubrique = rubrique;
				h.indexAnnee = Integer.valueOf(created);
				h.valeurProjetee = yhat;
				h.fiabilite = fp.fiabilite;
				// h.valeurRealisee = BigDecimal.ZERO;
				// h.ecart = BigDecimal.ZERO;
				h.statut = "GENEREE";
				h.persist();
				result.add(h);
			}

			return result;
		}
	}

	@Transactional
	public Hypothese saisir(HypotheseSaisieDto dto) {
		Hypothese h = Hypothese.findById(dto.hypotheseId);
		if (h == null) {
			throw ApiErrors.notFound("Hypothèse introuvable");
		}
		h.valeurProjeteeSaisie = dto.valeurProjeteeSaisie;
		h.ecart = h.valeurRealisee.subtract(h.valeurProjeteeSaisie);
		h.statut = "SAISIE";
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
}
