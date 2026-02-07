package ci.budget.business;

import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.FacteurCreateDto;
import ci.budget.dtos.RubriqueCreateDto;
import ci.budget.entities.Cadrage;
import ci.budget.entities.Facteur;
import ci.budget.entities.Regie;
import ci.budget.entities.Rubrique;
import ci.budget.entities.TypeRubrique;

import javax.enterprise.context.ApplicationScoped;
import javax.transaction.Transactional;

@ApplicationScoped
public class RegieParamService {

    @Transactional
    public Rubrique createRubrique(RubriqueCreateDto dto) {
        Rubrique r = new Rubrique();
        r.code = dto.code;
        r.libelle = dto.libelle;

        if (dto.parentId != null && !dto.parentId.trim().isEmpty()) {
            Rubrique parent = Rubrique.findById(dto.parentId);
            if (parent == null) {
                throw ApiErrors.notFound("Parent introuvable");
            }
            r.parent = parent;
        }

        Cadrage cadrage = Cadrage.findById(dto.cadrageId);
        if (cadrage == null) {
            throw ApiErrors.notFound("Cadrage introuvable");
        }
        r.cadrage = cadrage;

        TypeRubrique tr = TypeRubrique.findById(dto.typeRubriqueId);
        if (tr == null) {
            throw ApiErrors.notFound("TypeRubrique introuvable");
        }
        r.typeRubrique = tr;

        Regie regie = Regie.findById(dto.regieId);
        if (regie == null) {
            throw ApiErrors.notFound("Régie introuvable");
        }
        r.regie = regie;

        r.persist();
        return r;
    }

    @Transactional
    public Facteur createFacteur(FacteurCreateDto dto) {
        Rubrique rubrique = Rubrique.findById(dto.rubriqueId);
        if (rubrique == null) {
            throw ApiErrors.notFound("Rubrique introuvable");
        }

        Facteur f = new Facteur();
        f.code = dto.code;
        f.libelle = dto.libelle;
        f.uniteDeMesure = dto.uniteDeMesure;
        f.rubrique = rubrique;
        f.persist();
        return f;
    }
}
