package ci.budget.business;

import ci.budget.business.util.ApiErrors;
import ci.budget.dtos.UserDto;
import ci.budget.entities.Cadrage;
import ci.budget.entities.ExerciceBudgetaire;
import ci.budget.entities.Regie;
import ci.budget.entities.TypeRubrique;
import ci.budget.entities.Utilisateur;

import javax.enterprise.context.ApplicationScoped;
import javax.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
public class AdminService {

    @Transactional
    public ExerciceBudgetaire createExercice(ExerciceBudgetaire e) {
        Object existingByCode = ExerciceBudgetaire.find("code", e.code).firstResult();
        if (existingByCode != null) {
            throw ApiErrors.conflict("Exercice déjà existant: " + e.code);
        }
        Object existingByLibelle = ExerciceBudgetaire.find("libelle", e.libelle).firstResult();
        if (existingByLibelle != null) {
            throw ApiErrors.conflict("L'année " + e.libelle + " existe déjà");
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
        Object existingByCode = Cadrage.find("code=?1 and exercice.id=?2", c.code, c.exercice.id).firstResult();
        if (existingByCode != null) {
            throw ApiErrors.conflict("Un cadrage avec le code '" + c.code + "' existe déjà pour cet exercice");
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

    // ==================== UPDATE METHODS ====================
    @Transactional
    public ExerciceBudgetaire updateExercice(String id, ExerciceBudgetaire e) {
        ExerciceBudgetaire existing = ExerciceBudgetaire.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Exercice introuvable");
        }
        existing.code = e.code;
        existing.libelle = e.libelle;
        return existing;
    }

    @Transactional
    public Cadrage updateCadrage(String id, Cadrage c) {
        Cadrage existing = Cadrage.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Cadrage introuvable");
        }
        existing.code = c.code;
        existing.libelle = c.libelle;
        if (c.exercice != null && c.exercice.id != null) {
            ExerciceBudgetaire ex = ExerciceBudgetaire.findById(c.exercice.id);
            if (ex != null) {
                existing.exercice = ex;
            }
        }
        return existing;
    }

    @Transactional
    public Regie updateRegie(String id, Regie r) {
        Regie existing = Regie.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Régie introuvable");
        }
        existing.code = r.code;
        existing.libelle = r.libelle;
        return existing;
    }

    @Transactional
    public TypeRubrique updateTypeRubrique(String id, TypeRubrique t) {
        TypeRubrique existing = TypeRubrique.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("TypeRubrique introuvable");
        }
        existing.code = t.code;
        existing.libelle = t.libelle;
        return existing;
    }

    // ==================== DELETE METHODS ====================
    @Transactional
    public void deleteExercice(String id) {
        ExerciceBudgetaire existing = ExerciceBudgetaire.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Exercice introuvable");
        }
        existing.delete();
    }

    @Transactional
    public void deleteCadrage(String id) {
        Cadrage existing = Cadrage.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Cadrage introuvable");
        }
        existing.delete();
    }

    @Transactional
    public void deleteRegie(String id) {
        Regie existing = Regie.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Régie introuvable");
        }
        existing.delete();
    }

    @Transactional
    public void deleteTypeRubrique(String id) {
        TypeRubrique existing = TypeRubrique.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("TypeRubrique introuvable");
        }
        existing.delete();
    }

    // ==================== UTILISATEURS ====================
    @Transactional
    public UserDto createUtilisateur(Utilisateur u) {
        Utilisateur existing = Utilisateur.findByEmail(u.email);
        if (existing != null) {
            throw ApiErrors.conflict("Utilisateur déjà existant avec cet email");
        }
        u.generateId();
        u.createdAt = LocalDateTime.now();
        // Hash le mot de passe si fourni
        if (u.password != null && !u.password.isEmpty()) {
            u.password = hashPassword(u.password);
        }
        u.persist();
        return UserDto.from(u);
    }

    @Transactional
    public UserDto updateUtilisateur(String id, Utilisateur u) {
        Utilisateur existing = Utilisateur.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Utilisateur introuvable");
        }
        existing.nom = u.nom;
        existing.prenoms = u.prenoms;
        existing.email = u.email;
        existing.role = u.role;
        // Change le mot de passe seulement si un nouveau est fourni
        if (u.password != null && !u.password.isEmpty()) {
            existing.password = hashPassword(u.password);
        }
        return UserDto.from(existing);
    }

    @Transactional
    public void deleteUtilisateur(String id) {
        Utilisateur existing = Utilisateur.findById(id);
        if (existing == null) {
            throw ApiErrors.notFound("Utilisateur introuvable");
        }
        existing.delete();
    }

    private String hashPassword(String password) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            byte[] hashedBytes = md.digest(password.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return java.util.Base64.getEncoder().encodeToString(hashedBytes);
        } catch (Exception e) {
            throw new RuntimeException("Erreur hash password", e);
        }
    }
}
