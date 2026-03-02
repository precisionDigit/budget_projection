package ci.budget.business;

import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.FacteurValeurDto;
import ci.budget.dtos.RecetteHistoriqueDto;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.Facteur;
import ci.budget.entities.FacteurValeur;
import ci.budget.entities.RecetteHistorique;
import ci.budget.entities.Rubrique;

import javax.enterprise.context.ApplicationScoped;
import javax.transaction.Transactional;

@ApplicationScoped
public class DataLoadService {

    @Transactional
    public RecetteHistorique saveRecette(RecetteHistoriqueDto dto) {
        // Validation : année obligatoire et doit exister en base
        if (dto.annee == null) {
            throw ApiErrors.badRequest("L'année est requise");
        }
        ExerciceBudgetaire exercice = ExerciceBudgetaire.find("libelle", dto.annee).firstResult();
        if (exercice == null) {
            throw ApiErrors.badRequest("L'année " + dto.annee + " n'existe pas dans les exercices budgétaires");
        }
        if (dto.montant == null) {
            throw ApiErrors.badRequest("Le montant est requis");
        }

        Rubrique rubrique = resolveRubrique(dto);
        if (rubrique == null) {
            throw ApiErrors.notFound("Rubrique introuvable");
        }

        // Vérifier l'unicité : une seule recette par rubrique (code) + année
        RecetteHistorique existing = RecetteHistorique.find(
                "rubrique.code = ?1 and annee = ?2", rubrique.code, dto.annee).firstResult();
        if (existing != null) {
            throw ApiErrors.conflict("Une recette historique existe déjà pour la rubrique '"
                    + rubrique.code + "' et l'année " + dto.annee);
        }

        RecetteHistorique rh = new RecetteHistorique();
        rh.rubrique = rubrique;
        rh.annee = dto.annee;
        rh.montant = dto.montant;
        rh.persist();
        return rh;
    }

    /**
     * Résout la rubrique soit par rubriqueId direct, soit par rubriqueCode + année.
     * Quand rubriqueCode est fourni, on cherche la rubrique dont le code correspond
     * et dont le cadrage contient l'année spécifiée dans ses exercices.
     */
    private Rubrique resolveRubrique(RecetteHistoriqueDto dto) {
        if (dto.rubriqueId != null && !dto.rubriqueId.trim().isEmpty()) {
            return Rubrique.findById(dto.rubriqueId);
        }
        if (dto.rubriqueCode != null && !dto.rubriqueCode.trim().isEmpty() && dto.annee != null) {
            // Chercher la rubrique dont le code correspond et dont le cadrage
            // a un exercice dont le libellé (année) correspond
            Rubrique found = Rubrique.find(
                    "code = ?1 and cadrage.exercice.libelle = ?2",
                    dto.rubriqueCode, dto.annee).firstResult();
            if (found != null) {
                return found;
            }
            // Fallback: retourner n'importe quelle rubrique avec ce code
            return Rubrique.find("code = ?1", dto.rubriqueCode).firstResult();
        }
        return null;
    }

    @Transactional
    public RecetteHistorique updateRecette(String id, RecetteHistoriqueDto dto) {
        RecetteHistorique existing = RecetteHistorique.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Recette introuvable");
        }
        // Validation : si année fournie, vérifier qu'elle existe en base
        if (dto.annee != null) {
            ExerciceBudgetaire exercice = ExerciceBudgetaire.find("libelle", dto.annee).firstResult();
            if (exercice == null) {
                throw ApiErrors.badRequest("L'année " + dto.annee + " n'existe pas dans les exercices budgétaires");
            }
        }
        // Résoudre la rubrique par code + année ou par ID
        Rubrique rubrique = resolveRubrique(dto);
        if (rubrique != null) {
            existing.rubrique = rubrique;
        }
        if (dto.annee != null) {
            existing.annee = dto.annee;
        }
        // Vérifier l'unicité : pas d'autre recette pour le même code rubrique + année
        String checkCode = existing.rubrique.code;
        Integer checkAnnee = existing.annee;
        RecetteHistorique duplicate = RecetteHistorique.find(
                "rubrique.code = ?1 and annee = ?2 and id != ?3",
                checkCode, checkAnnee, id).firstResult();
        if (duplicate != null) {
            throw ApiErrors.conflict("Une recette historique existe déjà pour la rubrique '"
                    + checkCode + "' et l'année " + checkAnnee);
        }
        if (dto.montant != null) {
            existing.montant = dto.montant;
        }
        return existing;
    }

    @Transactional
    public FacteurValeur saveFacteurValeur(FacteurValeurDto dto) {
        Facteur facteur = Facteur.findById(dto.facteurId);
        if (facteur == null) {
            throw ApiErrors.notFound("Facteur introuvable");
        }

        // Trouver la rubrique si fournie
        Rubrique rubrique = null;
        if (dto.rubriqueId != null) {
            rubrique = Rubrique.findById(dto.rubriqueId);
        }

        // Trouver l'ExerciceBudgetaire correspondant à l'année
        ExerciceBudgetaire exercice = null;
        if (dto.annee != null) {
            exercice = ExerciceBudgetaire.find("libelle", dto.annee).firstResult();
        }

        FacteurValeur fv = null;
        if (exercice != null) {
            fv = FacteurValeur.find("facteur.id=?1 and annee.id=?2", dto.facteurId, exercice.id).firstResult();
        }
        if (fv == null) {
            fv = new FacteurValeur();
            fv.facteur = facteur;
            fv.annee = exercice;
            fv.anneeVal = dto.annee;
            fv.indexAnnee = dto.indexAnnee != null ? dto.indexAnnee : 0;
        }
        fv.rubrique = rubrique;
        fv.valeur = dto.valeur;
        fv.persist();
        return fv;
    }

    @Transactional
    public FacteurValeur updateFacteurValeur(String id, FacteurValeurDto dto) {
        FacteurValeur existing = FacteurValeur.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Valeur de facteur introuvable");
        }
        if (dto.facteurId != null) {
            Facteur facteur = Facteur.findById(dto.facteurId);
            if (facteur == null) {
                throw ApiErrors.notFound("Facteur introuvable");
            }
            existing.facteur = facteur;
        }
        if (dto.annee != null) {
            ExerciceBudgetaire exercice = ExerciceBudgetaire.find("libelle", dto.annee).firstResult();
            if (exercice != null) {
                existing.annee = exercice;
            }
        }
        if (dto.rubriqueId != null) {
            Rubrique rubrique = Rubrique.findById(dto.rubriqueId);
            if (rubrique != null) {
                existing.rubrique = rubrique;
            }
        }
        if (dto.indexAnnee != null) {
            existing.indexAnnee = dto.indexAnnee;
        }
        if (dto.valeur != null) {
            existing.valeur = dto.valeur;
        }
        return existing;
    }
}
