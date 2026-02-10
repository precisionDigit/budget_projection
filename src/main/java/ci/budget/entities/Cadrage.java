package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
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

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_exercice", nullable = false)
    public ExerciceBudgetaire exercice;
}
