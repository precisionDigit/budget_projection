package ci.budget.business;

import ci.budget.business.util.ApiErrors;
import ci.budget.entities.Cadrage;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.Regie;
import ci.budget.entities.TypeRubrique;

import javax.enterprise.context.ApplicationScoped;
import javax.transaction.Transactional;
import java.util.List;

@ApplicationScoped
public class AdminService {

    @Transactional
    public ExerciceBudgetaire createExercice(ExerciceBudgetaire e) {
        Object existing = ExerciceBudgetaire.find("code", e.code).firstResult();
        if (existing != null) {
            throw ApiErrors.conflict("Exercice déjà existant: " + e.code);
        }
        e.persist();
        return e;
    }

    public List<ExerciceBudgetaire> listExercices() {
        return ExerciceBudgetaire.listAll();
    }

    @Transactional
    public Cadrage createCadrage(Cadrage c) {
        if (c.exercice == null || c.exercice.id == null) {
            throw ApiErrors.badRequest("exercice.id requis");
        }
        ExerciceBudgetaire e = ExerciceBudgetaire.findById(c.exercice.id);
        if (e == null) {
            throw ApiErrors.notFound("Exercice introuvable");
        }
        c.exercice = e;
        c.persist();
        return c;
    }

    public List<Cadrage> listCadrages() {
        return Cadrage.listAll();
    }

    @Transactional
    public Regie createRegie(Regie r) {
        Object existing = Regie.find("code", r.code).firstResult();
        if (existing != null) {
            throw ApiErrors.conflict("Régie déjà existante: " + r.code);
        }
        r.persist();
        return r;
    }

    public List<Regie> listRegies() {
        return Regie.listAll();
    }

    @Transactional
    public TypeRubrique createTypeRubrique(TypeRubrique t) {
        Object existing = TypeRubrique.find("code", t.code).firstResult();
        if (existing != null) {
            throw ApiErrors.conflict("TypeRubrique déjà existant: " + t.code);
        }
        t.persist();
        return t;
    }

    public List<TypeRubrique> listTypeRubriques() {
        return TypeRubrique.listAll();
    }
}
