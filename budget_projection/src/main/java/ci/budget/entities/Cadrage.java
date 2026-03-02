package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.validation.constraints.Size;

@Entity
@Table(name = "CADRAGE")
public class Cadrage extends BaseUuidEntity {

    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_exercice", nullable = false)
    public ExerciceBudgetaire exercice;

    /**
     * Statut du cadrage : "EN_ELABORATION" (cadrage actif ouvert aux projections)
     * ou "FERME" (cadrage historique, aucune projection ne peut être générée).
     * La colonne existe déjà en base de données.
     */
    @Column(name = "statut", length = 20)
    public String statut;

    /**
     * Horizon de projection en années, défini par l'administrateur.
     */
    @Column(name = "horizon")
    public Integer horizon;
}
