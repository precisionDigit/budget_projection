package ci.budget.dtos;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO pour afficher une rubrique avec ses projections sur plusieurs années
 */
public class RubriqueProjectionDto {
    public String id;
    public String code;
    public String libelle;
    public LocalDateTime derniereProjection;
    public String regieCode;
    public String regieLibelle;
    public List<ProjectionAnneeDto> projections;

    public static class ProjectionAnneeDto {
        public Integer annee;
        public BigDecimal montantProjete;
        public BigDecimal montantSaisi;
        public Double fiabilite;
        public String statut;
        public String observations;
        public String hypotheseId;
        public BigDecimal montantConsolide;
    }
}
