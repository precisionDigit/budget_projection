package ci.budget.dtos;

import java.math.BigDecimal;

public class ProjectionDetailDto {
    public String regieCode;
    public String regieLibelle;

    public String rubriqueCode;
    public String rubriqueLibelle;

    public Integer indexAnnee;

    public BigDecimal valeurProjetee;
    public BigDecimal valeurProjeteeSaisie;

    public String statut;
}
