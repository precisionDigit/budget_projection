package ci.budget.entities;

import java.math.BigDecimal;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.persistence.Transient;

@Entity
@Table(name = "HYPOTHESE")
public class Hypothese extends BaseUuidEntity {

    @Column(name = "valeur_projetee", precision = 50, scale = 0, nullable = false)
    public BigDecimal valeurProjetee;

    @Column(name = "valeur_projetee_saisie", precision = 50, scale = 0)
    public BigDecimal valeurProjeteeSaisie;

    @Column(name = "valeur_realisee", precision = 50, scale = 0)
    public BigDecimal valeurRealisee;

    @Column(name = "ecart", precision = 50, scale = 0)
    public BigDecimal ecart;

    @Column(name = "index_année", nullable = false)
    public Integer indexAnnee;

    @Column(name = "statut", nullable = false)
    public String statut;

    @Column(name = "observations")
    public String observations;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_rubrique", nullable = false)
    public Rubrique rubrique;

    @Column(name = "annee")
    public Integer annee;

    public Double fiabilite;

    @Column(name = "montant_consolide", precision = 50, scale = 0)
    public BigDecimal montantConsolide;
}
