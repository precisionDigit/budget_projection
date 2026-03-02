package ci.budget.entities;

import java.math.BigDecimal;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

@Entity
@Table(name = "FACTEUR_VALEUR")
public class FacteurValeur extends BaseUuidEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_facteur", nullable = false)
    public Facteur facteur;

    @Column(name = "index_annee")
    public Integer indexAnnee;

    @ManyToOne
    @JoinColumn(name = "id_rubrique")
    public Rubrique rubrique;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_annee")
    public ExerciceBudgetaire annee;

    @Column(name = "annee")
    public Integer anneeVal;

    @Column(name = "valeur", precision = 50, scale = 0, nullable = false)
    public BigDecimal valeur;

}
