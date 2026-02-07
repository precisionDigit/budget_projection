package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import javax.validation.constraints.Size;

@Entity
@Table(name = "TYPE_RUBRIQUE")
public class TypeRubrique extends BaseUuidEntity {

    @Size(max = 36)
    @Column(name = "code", nullable = false, length = 36)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;
}
