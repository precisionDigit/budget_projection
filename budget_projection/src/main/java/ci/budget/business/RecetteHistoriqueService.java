package ci.budget.business;

import ci.budget.entities.RecetteHistorique;

import javax.enterprise.context.ApplicationScoped;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.util.List;

@ApplicationScoped
public class RecetteHistoriqueService {

    @PersistenceContext
    EntityManager em;

    public List<RecetteHistorique> findHistoriquePourRubrique(String rubriqueId, int anneeBase) {
        String jpql = "select rh from RecetteHistorique rh " +
                "where rh.rubrique.id = :rubriqueId " +
                "and rh.annee < :anneeBase " +
                "order by rh.annee asc";

        return em.createQuery(jpql, RecetteHistorique.class)
                .setParameter("rubriqueId", rubriqueId)
                .setParameter("anneeBase", anneeBase)
                .getResultList();
    }

    /**
     * Cherche les recettes historiques par CODE de rubrique (toutes cadrages
     * confondus).
     * Utile pour les projections : la rubrique peut exister dans plusieurs
     * cadrages,
     * mais les données historiques sont liées à un seul rubrique ID.
     */
    public List<RecetteHistorique> findHistoriqueParCode(String rubriqueCode, int anneeBase) {
        String jpql = "select rh from RecetteHistorique rh " +
                "where rh.rubrique.code = :code " +
                "and rh.annee < :anneeBase " +
                "order by rh.annee asc";

        return em.createQuery(jpql, RecetteHistorique.class)
                .setParameter("code", rubriqueCode)
                .setParameter("anneeBase", anneeBase)
                .getResultList();
    }
}
