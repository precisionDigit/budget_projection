package ci.budget.entities;

import java.math.BigDecimal;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

@Entity
@Table(name = "RECETTE_HISTORIQUE")
public class RecetteHistorique extends BaseUuidEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_rubrique", nullable = false)
    public Rubrique rubrique;

    @Column(name = "annee", nullable = false)
    public Integer annee;

    @Column(name = "montant", precision = 50, scale = 0, nullable = false)
    public BigDecimal montant;
}
