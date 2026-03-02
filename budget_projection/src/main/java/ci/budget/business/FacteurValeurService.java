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
         * Retourne les valeurs globales (rubrique IS NULL) UNIQUEMENT pour les
         * facteurs assignés à la rubrique (qui ont un marqueur indexAnnee = -1).
         * Cherche les assignations par rubriqueId uniquement.
         * Exclut les marqueurs d'assignation eux-mêmes.
         */
        public List<FacteurValeur> findHistoriqueFacteurs(String rubriqueId) {
                String jpql = "select fv from FacteurValeur fv " +
                                "join fetch fv.facteur f " +
                                "left join fetch fv.annee a " +
                                "where fv.rubrique IS NULL " +
                                "and fv.indexAnnee != -1 " +
                                "and f.id IN (select m.facteur.id from FacteurValeur m " +
                                "  where m.rubrique.id = :rubriqueId and m.indexAnnee = -1) " +
                                "order by f.code asc, a.libelle asc";

                return em.createQuery(jpql, FacteurValeur.class)
                                .setParameter("rubriqueId", rubriqueId)
                                .getResultList();
        }

        /**
         * Valeurs futures des facteurs pour une rubrique, dans la fenêtre de
         * projection.
         * Retourne les valeurs globales UNIQUEMENT pour les facteurs assignés
         * à la rubrique par rubriqueId.
         * Filtre sur l'année (anneeVal) entre anneeBase+1 et anneeBase+horizon.
         */
        public List<FacteurValeur> findFacteursFuturs(String rubriqueId, int anneeBase, int horizon) {
                String jpql = "select fv from FacteurValeur fv " +
                                "join fetch fv.facteur f " +
                                "left join fetch fv.annee a " +
                                "where fv.rubrique IS NULL " +
                                "and fv.anneeVal between :minYear and :maxYear " +
                                "and fv.indexAnnee != -1 " +
                                "and f.id IN (select m.facteur.id from FacteurValeur m " +
                                "  where m.rubrique.id = :rubriqueId and m.indexAnnee = -1) " +
                                "order by f.code asc, fv.anneeVal asc";

                return em.createQuery(jpql, FacteurValeur.class)
                                .setParameter("rubriqueId", rubriqueId)
                                .setParameter("minYear", anneeBase + 1)
                                .setParameter("maxYear", anneeBase + horizon)
                                .getResultList();
        }

        /**
         * Valeurs d'un facteur spécifique pour une rubrique donnée.
         */
        public List<FacteurValeur> findByRubriqueAndFacteur(String rubriqueId, String facteurId) {
                String jpql = "select fv from FacteurValeur fv " +
                                "join fetch fv.facteur f " +
                                "left join fetch fv.annee a " +
                                "where (fv.rubrique.id = :rubriqueId OR fv.rubrique IS NULL) " +
                                "and fv.facteur.id = :facteurId " +
                                "and fv.indexAnnee != -1 " +
                                "order by fv.anneeVal asc";

                return em.createQuery(jpql, FacteurValeur.class)
                                .setParameter("rubriqueId", rubriqueId)
                                .setParameter("facteurId", facteurId)
                                .getResultList();
        }

        public static boolean isValid(BigDecimal v) {
                return v != null;
        }
}
