package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.validation.constraints.Size;

@Entity
@Table(name = "FACTEUR")
public class Facteur extends BaseUuidEntity {

    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;

    @Column(name = "unite_de_mesure", nullable = false)
    public String uniteDeMesure;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_rubrique", nullable = false)
    public Rubrique rubrique;
}
