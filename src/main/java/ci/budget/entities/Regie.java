package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Table;
import javax.validation.constraints.Size;

@Entity
@Table(name = "REGIE")
public class Regie extends BaseUuidEntity {

    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;
}
