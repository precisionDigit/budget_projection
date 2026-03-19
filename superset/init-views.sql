-- =============================================
-- SQL Views for Apache Superset Analytics
-- Database: budget_projection
-- Corrected column names from JPA entities
-- =============================================

-- 1. Revenue by Year (Historical)
CREATE OR REPLACE VIEW v_revenue_by_year AS
SELECT 
    rh.annee AS year,
    SUM(rh.montant) AS total_revenue,
    COUNT(DISTINCT r.id) AS num_budget_lines,
    reg.libelle AS agency_name,
    reg.code AS agency_code
FROM RECETTE_HISTORIQUE rh
JOIN RUBRIQUE r ON rh.id_rubrique = r.id
LEFT JOIN REGIE reg ON r.id_regie = reg.id
GROUP BY rh.annee, reg.libelle, reg.code
ORDER BY rh.annee;

-- 2. Revenue by Agency (aggregated)
CREATE OR REPLACE VIEW v_revenue_by_agency AS
SELECT 
    reg.code AS agency_code,
    reg.libelle AS agency_name,
    rh.annee AS year,
    SUM(rh.montant) AS total_revenue,
    COUNT(DISTINCT r.id) AS num_budget_lines
FROM RECETTE_HISTORIQUE rh
JOIN RUBRIQUE r ON rh.id_rubrique = r.id
JOIN REGIE reg ON r.id_regie = reg.id
GROUP BY reg.code, reg.libelle, rh.annee
ORDER BY reg.code, rh.annee;

-- 3. Projections vs Historical comparison
CREATE OR REPLACE VIEW v_projections_vs_history AS
SELECT 
    r.code AS budget_line_code,
    r.libelle AS budget_line_name,
    reg.libelle AS agency_name,
    'HISTORICAL' AS data_type,
    rh.annee AS year,
    rh.montant AS amount,
    NULL AS reliability,
    NULL AS status
FROM RECETTE_HISTORIQUE rh
JOIN RUBRIQUE r ON rh.id_rubrique = r.id
LEFT JOIN REGIE reg ON r.id_regie = reg.id
UNION ALL
SELECT 
    r.code AS budget_line_code,
    r.libelle AS budget_line_name,
    reg.libelle AS agency_name,
    'PROJECTION' AS data_type,
    h.annee AS year,
    h.valeur_projetee AS amount,
    h.fiabilite AS reliability,
    h.statut AS status
FROM HYPOTHESE h
JOIN RUBRIQUE r ON h.id_rubrique = r.id
LEFT JOIN REGIE reg ON r.id_regie = reg.id;

-- 4. Budget Line Statistics
CREATE OR REPLACE VIEW v_rubrique_stats AS
SELECT 
    r.code AS budget_line_code,
    r.libelle AS budget_line_name,
    reg.libelle AS agency_name,
    reg.code AS agency_code,
    tr.libelle AS budget_line_type,
    (SELECT COUNT(*) FROM RECETTE_HISTORIQUE rh WHERE rh.id_rubrique = r.id) AS history_count,
    (SELECT COUNT(*) FROM HYPOTHESE h WHERE h.id_rubrique = r.id) AS projection_count,
    (SELECT AVG(h.fiabilite) FROM HYPOTHESE h WHERE h.id_rubrique = r.id AND h.fiabilite IS NOT NULL) AS avg_reliability,
    (SELECT MAX(rh.montant) FROM RECETTE_HISTORIQUE rh WHERE rh.id_rubrique = r.id) AS max_historical_revenue,
    (SELECT MIN(rh.montant) FROM RECETTE_HISTORIQUE rh WHERE rh.id_rubrique = r.id) AS min_historical_revenue,
    (SELECT SUM(h.valeur_projetee) FROM HYPOTHESE h WHERE h.id_rubrique = r.id AND h.statut = 'CONSOLIDEE') AS total_consolidated_projection
FROM RUBRIQUE r
LEFT JOIN REGIE reg ON r.id_regie = reg.id
LEFT JOIN TYPE_RUBRIQUE tr ON r.id_type_rubrique = tr.id;

-- 5. Factor Value Trends
CREATE OR REPLACE VIEW v_factor_trends AS
SELECT 
    f.code AS factor_code,
    f.libelle AS factor_name,
    f.unite_de_mesure AS unit,
    r.code AS budget_line_code,
    r.libelle AS budget_line_name,
    fv.annee AS year,
    fv.index_annee AS year_index,
    fv.valeur AS value,
    'DATA' AS source
FROM FACTEUR_VALEUR fv
JOIN FACTEUR f ON fv.id_facteur = f.id
LEFT JOIN RUBRIQUE r ON fv.id_rubrique = r.id
ORDER BY f.code, fv.annee;

-- 6. Consolidation Status
CREATE OR REPLACE VIEW v_consolidation_status AS
SELECT 
    r.code AS budget_line_code,
    r.libelle AS budget_line_name,
    reg.libelle AS agency_name,
    h.annee AS year,
    h.valeur_projetee AS projected_value,
    h.valeur_realisee AS realized_value,
    h.fiabilite AS reliability,
    h.statut AS status,
    CASE 
        WHEN h.statut = 'CONSOLIDEE' THEN 'Consolidated'
        WHEN h.statut = 'PROJETEE' THEN 'Projected'
        ELSE h.statut
    END AS status_label
FROM HYPOTHESE h
JOIN RUBRIQUE r ON h.id_rubrique = r.id
LEFT JOIN REGIE reg ON r.id_regie = reg.id
ORDER BY r.code, h.annee;

-- 7. Year-over-Year Growth Analysis
CREATE OR REPLACE VIEW v_growth_analysis AS
SELECT 
    curr.budget_line_code,
    curr.budget_line_name,
    curr.agency_name,
    curr.year AS current_year,
    curr.amount AS current_amount,
    prev.amount AS previous_amount,
    CASE 
        WHEN prev.amount IS NOT NULL AND prev.amount != 0 
        THEN ROUND(((curr.amount - prev.amount) / prev.amount) * 100, 2)
        ELSE NULL
    END AS growth_rate_pct
FROM (
    SELECT r.code AS budget_line_code, r.libelle AS budget_line_name, 
           reg.libelle AS agency_name, rh.annee AS year, rh.montant AS amount
    FROM RECETTE_HISTORIQUE rh
    JOIN RUBRIQUE r ON rh.id_rubrique = r.id
    LEFT JOIN REGIE reg ON r.id_regie = reg.id
) curr
LEFT JOIN (
    SELECT r.code AS budget_line_code, rh.annee AS year, rh.montant AS amount
    FROM RECETTE_HISTORIQUE rh
    JOIN RUBRIQUE r ON rh.id_rubrique = r.id
) prev ON curr.budget_line_code = prev.budget_line_code AND curr.year = prev.year + 1
ORDER BY curr.budget_line_code, curr.year;

-- 8. Agency Performance Summary
CREATE OR REPLACE VIEW v_agency_performance AS
SELECT 
    reg.code AS agency_code,
    reg.libelle AS agency_name,
    COUNT(DISTINCT r.id) AS total_budget_lines,
    (SELECT COUNT(DISTINCT rh.id_rubrique) FROM RECETTE_HISTORIQUE rh 
     JOIN RUBRIQUE r2 ON rh.id_rubrique = r2.id WHERE r2.id_regie = reg.id) AS lines_with_history,
    (SELECT COUNT(DISTINCT h.id_rubrique) FROM HYPOTHESE h 
     JOIN RUBRIQUE r3 ON h.id_rubrique = r3.id WHERE r3.id_regie = reg.id) AS lines_with_projections,
    (SELECT SUM(rh.montant) FROM RECETTE_HISTORIQUE rh 
     JOIN RUBRIQUE r4 ON rh.id_rubrique = r4.id WHERE r4.id_regie = reg.id) AS total_historical_revenue,
    (SELECT AVG(h.fiabilite) FROM HYPOTHESE h 
     JOIN RUBRIQUE r5 ON h.id_rubrique = r5.id WHERE r5.id_regie = reg.id AND h.fiabilite IS NOT NULL) AS avg_reliability
FROM REGIE reg
LEFT JOIN RUBRIQUE r ON r.id_regie = reg.id
GROUP BY reg.code, reg.libelle, reg.id;
