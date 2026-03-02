package ci.budget.business;

import ci.budget.dtos.AuthResponseDto;
import ci.budget.dtos.LoginDto;
import ci.budget.dtos.RegisterDto;
import ci.budget.dtos.UserDto;
import ci.budget.entities.Regie;
import ci.budget.entities.Utilisateur;

import javax.enterprise.context.ApplicationScoped;
import javax.transaction.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Base64;
import java.util.List;

@ApplicationScoped
public class AuthService {

    private static final List<String> VALID_ROLES = Arrays.asList(
            "ADMINISTRATEUR", "AGENT_CENTRAL", "ANALYSTE_REGIE");

    @Transactional
    public AuthResponseDto register(RegisterDto dto) {
        // Validation du mot de passe
        if (dto.password == null || dto.password.length() < 8) {
            return AuthResponseDto.error("Le mot de passe doit contenir au moins 8 caractères");
        }
        if (!dto.password.matches(".*[a-zA-Z].*")) {
            return AuthResponseDto.error("Le mot de passe doit contenir au moins une lettre");
        }
        if (!dto.password.matches(".*[0-9].*")) {
            return AuthResponseDto.error("Le mot de passe doit contenir au moins un chiffre");
        }

        // Vérifier si l'email existe déjà
        Utilisateur existing = Utilisateur.findByEmail(dto.email);
        if (existing != null) {
            return AuthResponseDto.error("Cet email est déjà utilisé");
        }

        // Valider le rôle
        String role = VALID_ROLES.contains(dto.role) ? dto.role : "ADMINISTRATEUR";

        // Vérifier la régie pour ANALYSTE_REGIE
        Regie regie = null;
        if ("ANALYSTE_REGIE".equals(role) && dto.regieId != null && !dto.regieId.trim().isEmpty()) {
            regie = Regie.findById(dto.regieId);
            if (regie == null) {
                return AuthResponseDto.error("Régie non trouvée");
            }
        }

        // Créer l'utilisateur
        Utilisateur u = new Utilisateur();
        u.generateId();
        u.nom = dto.nom;
        u.prenoms = dto.prenoms;
        u.email = dto.email;
        u.password = hashPassword(dto.password);
        u.role = role;
        u.regie = regie;
        u.createdAt = LocalDateTime.now();
        u.persist();

        return AuthResponseDto.success(UserDto.from(u));
    }

    public AuthResponseDto login(LoginDto dto) {
        Utilisateur u = Utilisateur.findByEmail(dto.email);
        if (u == null) {
            return AuthResponseDto.error("Email ou mot de passe incorrect");
        }

        if (!verifyPassword(dto.password, u.password)) {
            return AuthResponseDto.error("Email ou mot de passe incorrect");
        }

        return AuthResponseDto.success(UserDto.from(u));
    }

    // Simple hash avec SHA-256 (pour production, utiliser BCrypt via une
    // dépendance)
    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 non disponible", e);
        }
    }

    private boolean verifyPassword(String password, String hashedPassword) {
        String hash = hashPassword(password);
        return hash.equals(hashedPassword);
    }
}
