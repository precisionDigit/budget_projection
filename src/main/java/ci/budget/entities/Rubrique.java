package ci.budget.entities;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.validation.constraints.Size;

@Entity
@Table(name = "RUBRIQUE")
public class Rubrique extends BaseUuidEntity {

    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;

    @ManyToOne
    @JoinColumn(name = "parent")
    public Rubrique parent;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_cadrage", nullable = false)
    public Cadrage cadrage;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_type_rubrique", nullable = false)
    public TypeRubrique typeRubrique;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_regie", nullable = false)
    public Regie regie;
}
