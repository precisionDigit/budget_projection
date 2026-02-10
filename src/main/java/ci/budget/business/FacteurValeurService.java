package ci.budget.business;

import ci.budget.entities.FacteurValeur;

import javax.enterprise.context.ApplicationScoped;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.util.*;

@ApplicationScoped
public class FacteurValeurService {

    @PersistenceContext
    EntityManager em;

    /**
     * Historique des facteurs pour une rubrique.
     * Ici : indexAnnee = 0 signifie "valeurs observées" (base).
     */
    public List<FacteurValeur> findHistoriqueFacteurs(String rubriqueId) {
        String jpql =
                "select fv from FacteurValeur fv " +
                "join fetch fv.facteur f " +
                "join fetch fv.annee a " +
                "where fv.rubrique.id = :rubriqueId " +
                "and fv.indexAnnee = 0 " +
                "order by a.libelle asc";

        return em.createQuery(jpql, FacteurValeur.class)
                .setParameter("rubriqueId", rubriqueId)
                .getResultList();
    }

    /**
     * Hypothèses futures des facteurs pour une rubrique,
     * relatives à l'exercice de base (anneeBase) :
     * indexAnnee = 1..horizon
     */
    public List<FacteurValeur> findFacteursFuturs(String rubriqueId, int anneeBase, int horizon) {
        String jpql =
                "select fv from FacteurValeur fv " +
                "join fetch fv.facteur f " +
                "join fetch fv.annee a " +
                "where fv.rubrique.id = :rubriqueId " +
                "and a.libelle between :minYear and :maxYear " +
                "and fv.indexAnnee between 1 and :horizon " +
                "order by a.libelle asc";

        return em.createQuery(jpql, FacteurValeur.class)
                .setParameter("rubriqueId", rubriqueId)
                .setParameter("minYear", anneeBase + 1)
                .setParameter("maxYear", anneeBase + horizon)
                .setParameter("horizon", horizon)
                .getResultList();
    }

    public static boolean isValid(BigDecimal v) {
        return v != null;
    }
}
