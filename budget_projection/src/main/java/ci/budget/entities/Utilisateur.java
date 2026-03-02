package ci.budget.entities;

import io.quarkus.hibernate.orm.panache.PanacheEntityBase;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "UTILISATEUR")
public class Utilisateur extends PanacheEntityBase {

    @Id
    @Column(name = "id", length = 36)
    public String id;

    @NotBlank
    @Size(max = 100)
    @Column(name = "nom", nullable = false, length = 100)
    public String nom;

    @NotBlank
    @Size(max = 150)
    @Column(name = "prenoms", nullable = false, length = 150)
    public String prenoms;

    @NotBlank
    @Email
    @Column(name = "email", nullable = false, unique = true)
    public String email;

    @NotBlank
    @Column(name = "password", nullable = false)
    public String password;

    @NotBlank
    @Column(name = "role", nullable = false, length = 50)
    public String role = "ADMINISTRATEUR";

    @Column(name = "created_at")
    public LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "id_regie")
    public Regie regie;

    public static Utilisateur findByEmail(String email) {
        return find("email", email).firstResult();
    }

    public void generateId() {
        if (this.id == null) {
            this.id = UUID.randomUUID().toString();
        }
    }
}
