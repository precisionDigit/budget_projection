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

        // Vérifier unicité code + cadrage
        Object existingByCode = Rubrique.find("code=?1 and cadrage.id=?2", dto.code, dto.cadrageId).firstResult();
        if (existingByCode != null) {
            throw ApiErrors.conflict("Une rubrique avec le code '" + dto.code + "' existe déjà pour ce cadrage");
        }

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
        // Vérifier unicité du code
        Long existing = Facteur.count("code", dto.code);
        if (existing > 0) {
            throw new javax.ws.rs.BadRequestException("Un facteur avec le code '" + dto.code + "' existe déjà");
        }
        Facteur f = new Facteur();
        f.code = dto.code;
        f.libelle = dto.libelle;
        f.uniteDeMesure = dto.uniteDeMesure;
        f.persist();
        return f;
    }

    // ==================== UPDATE METHODS ====================
    @Transactional
    public Rubrique updateRubrique(String id, RubriqueCreateDto dto) {
        Rubrique r = Rubrique.findById(id);
        if (r == null) {
            throw ApiErrors.notFound("Rubrique introuvable");
        }
        r.code = dto.code;
        r.libelle = dto.libelle;

        if (dto.parentId != null && !dto.parentId.trim().isEmpty()) {
            Rubrique parent = Rubrique.findById(dto.parentId);
            if (parent != null) {
                r.parent = parent;
            }
        } else {
            r.parent = null;
        }

        if (dto.cadrageId != null) {
            Cadrage cadrage = Cadrage.findById(dto.cadrageId);
            if (cadrage != null) {
                r.cadrage = cadrage;
            }
        }

        if (dto.typeRubriqueId != null) {
            TypeRubrique tr = TypeRubrique.findById(dto.typeRubriqueId);
            if (tr != null) {
                r.typeRubrique = tr;
            }
        }

        if (dto.regieId != null) {
            Regie regie = Regie.findById(dto.regieId);
            if (regie != null) {
                r.regie = regie;
            }
        }

        return r;
    }

    @Transactional
    public Facteur updateFacteur(String id, FacteurCreateDto dto) {
        Facteur f = Facteur.findById(id);
        if (f == null) {
            throw ApiErrors.notFound("Facteur introuvable");
        }
        f.code = dto.code;
        f.libelle = dto.libelle;
        f.uniteDeMesure = dto.uniteDeMesure;

        return f;
    }

    // ==================== DELETE METHODS ====================
    @Transactional
    public void deleteRubrique(String id) {
        Rubrique r = Rubrique.findById(id);
        if (r == null) {
            throw ApiErrors.notFound("Rubrique introuvable");
        }
        r.delete();
    }

    @Transactional
    public void deleteFacteur(String id) {
        Facteur f = Facteur.findById(id);
        if (f == null) {
            throw ApiErrors.notFound("Facteur introuvable");
        }
        f.delete();
    }
}
