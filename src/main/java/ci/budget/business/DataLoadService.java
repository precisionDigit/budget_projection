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
        Rubrique rubrique = Rubrique.findById(dto.rubriqueId);
        if (rubrique == null) {
            throw ApiErrors.notFound("Rubrique introuvable");
        }

        RecetteHistorique rh = RecetteHistorique.find("rubrique.id=?1 and annee=?2", dto.rubriqueId, dto.annee).firstResult();
        if (rh == null) {
            rh = new RecetteHistorique();
            rh.rubrique = rubrique;
            rh.annee = dto.annee;
        }
        rh.montant = dto.montant;
        rh.persist();
        return rh;
    }

    @Transactional
    public FacteurValeur saveFacteurValeur(FacteurValeurDto dto) {
        Facteur facteur = Facteur.findById(dto.facteurId);
        if (facteur == null) {
            throw ApiErrors.notFound("Facteur introuvable");
        }
        
        ExerciceBudgetaire exercice = ExerciceBudgetaire.find("libelle", dto.annee).singleResult();
        
        if (exercice == null) {
            throw ApiErrors.notFound("Exercice introuvable");
        }
        

        FacteurValeur fv = FacteurValeur.find("facteur.id=?1 and annee.id=?2", dto.facteurId, exercice.id).firstResult();
        if (fv == null) {
            fv = new FacteurValeur();
            fv.facteur = facteur;
            fv.annee = exercice;
        }
        fv.valeur = dto.valeur;
        fv.persist();
        return fv;
    }
}
