package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.Table;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Entity
@Table(name = "EXERCICE_BUDGETAIRE")
public class ExerciceBudgetaire extends BaseUuidEntity {

    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @NotNull
    @Column(name = "libelle", nullable = false)
    public Integer libelle;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    public ExerciceStatut statut = ExerciceStatut.ELABORATION;
}
