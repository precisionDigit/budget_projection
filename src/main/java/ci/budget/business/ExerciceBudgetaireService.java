package ci.budget.business;

import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.ExerciceStatut;

import javax.enterprise.context.ApplicationScoped;

@ApplicationScoped
public class ExerciceBudgetaireService {

    public ExerciceBudgetaire getExerciceEnElaboration() {
        ExerciceBudgetaire ex = ExerciceBudgetaire.find("statut", ExerciceStatut.ELABORATION).firstResult();
        if (ex == null) {
            throw new IllegalStateException("Aucun exercice en statut ELABORATION");
        }
        return ex;
    }
}
