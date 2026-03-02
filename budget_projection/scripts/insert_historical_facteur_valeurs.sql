-- ============================================================
-- VALEURS HISTORIQUES DES FACTEURS POUR LA CÔTE D'IVOIRE
-- Période historique: 2017-2025
-- Pour les facteurs actuels (F26-*)
-- ============================================================

-- 1. PÉTROLE BRENT (USD/baril) - F26-PET-BRENT
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F26-PET-BRENT', 'EX-2017', 2017, 0, NULL, 54.8),
(UUID(), 'F26-PET-BRENT', 'EX-2018', 2018, 0, NULL, 71.3),
(UUID(), 'F26-PET-BRENT', 'EX-2019', 2019, 0, NULL, 64.2),
(UUID(), 'F26-PET-BRENT', 'EX-2020', 2020, 0, NULL, 41.8),
(UUID(), 'F26-PET-BRENT', 'EX-2021', 2021, 0, NULL, 70.7),
(UUID(), 'F26-PET-BRENT', 'EX-2022', 2022, 0, NULL, 101.2),
(UUID(), 'F26-PET-BRENT', 'EX-2023', 2023, 0, NULL, 82.6),
(UUID(), 'F26-PET-BRENT', 'EX-2024', 2024, 0, NULL, 78.5),
(UUID(), 'F26-PET-BRENT', 'EX-2025', 2025, 0, NULL, 75.0);

-- 2. PLUVIOMÉTRIE (mm) - F26-BAN-PLUV
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F26-BAN-PLUV', 'EX-2017', 2017, 0, NULL, 1180),
(UUID(), 'F26-BAN-PLUV', 'EX-2018', 2018, 0, NULL, 1220),
(UUID(), 'F26-BAN-PLUV', 'EX-2019', 2019, 0, NULL, 1050),
(UUID(), 'F26-BAN-PLUV', 'EX-2020', 2020, 0, NULL, 1340),
(UUID(), 'F26-BAN-PLUV', 'EX-2021', 2021, 0, NULL, 1275),
(UUID(), 'F26-BAN-PLUV', 'EX-2022', 2022, 0, NULL, 1160),
(UUID(), 'F26-BAN-PLUV', 'EX-2023', 2023, 0, NULL, 1290),
(UUID(), 'F26-BAN-PLUV', 'EX-2024', 2024, 0, NULL, 1240),
(UUID(), 'F26-BAN-PLUV', 'EX-2025', 2025, 0, NULL, 1260);

-- 3. PRIX CACAO (USD/tonne) - F26-CAC-PRIX
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F26-CAC-PRIX', 'EX-2017', 2017, 0, NULL, 2030),
(UUID(), 'F26-CAC-PRIX', 'EX-2018', 2018, 0, NULL, 2280),
(UUID(), 'F26-CAC-PRIX', 'EX-2019', 2019, 0, NULL, 2350),
(UUID(), 'F26-CAC-PRIX', 'EX-2020', 2020, 0, NULL, 2450),
(UUID(), 'F26-CAC-PRIX', 'EX-2021', 2021, 0, NULL, 2550),
(UUID(), 'F26-CAC-PRIX', 'EX-2022', 2022, 0, NULL, 2410),
(UUID(), 'F26-CAC-PRIX', 'EX-2023', 2023, 0, NULL, 3350),
(UUID(), 'F26-CAC-PRIX', 'EX-2024', 2024, 0, NULL, 4200),
(UUID(), 'F26-CAC-PRIX', 'EX-2025', 2025, 0, NULL, 4500);

-- 4. PRODUCTION CACAO (milliers de tonnes) - F26-BAN-PROD
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F26-BAN-PROD', 'EX-2017', 2017, 0, NULL, 1964),
(UUID(), 'F26-BAN-PROD', 'EX-2018', 2018, 0, NULL, 2156),
(UUID(), 'F26-BAN-PROD', 'EX-2019', 2019, 0, NULL, 2207),
(UUID(), 'F26-BAN-PROD', 'EX-2020', 2020, 0, NULL, 2230),
(UUID(), 'F26-BAN-PROD', 'EX-2021', 2021, 0, NULL, 2209),
(UUID(), 'F26-BAN-PROD', 'EX-2022', 2022, 0, NULL, 2252),
(UUID(), 'F26-BAN-PROD', 'EX-2023', 2023, 0, NULL, 2300),
(UUID(), 'F26-BAN-PROD', 'EX-2024', 2024, 0, NULL, 2350),
(UUID(), 'F26-BAN-PROD', 'EX-2025', 2025, 0, NULL, 2400);

-- 5. COURS DE L'OR (USD/once) - F26-OR-COURS
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F26-OR-COURS', 'EX-2017', 2017, 0, NULL, 1257),
(UUID(), 'F26-OR-COURS', 'EX-2018', 2018, 0, NULL, 1268),
(UUID(), 'F26-OR-COURS', 'EX-2019', 2019, 0, NULL, 1393),
(UUID(), 'F26-OR-COURS', 'EX-2020', 2020, 0, NULL, 1770),
(UUID(), 'F26-OR-COURS', 'EX-2021', 2021, 0, NULL, 1798),
(UUID(), 'F26-OR-COURS', 'EX-2022', 2022, 0, NULL, 1800),
(UUID(), 'F26-OR-COURS', 'EX-2023', 2023, 0, NULL, 1943),
(UUID(), 'F26-OR-COURS', 'EX-2024', 2024, 0, NULL, 2050),
(UUID(), 'F26-OR-COURS', 'EX-2025', 2025, 0, NULL, 2200);

-- Total: 45 valeurs (5 facteurs × 9 années historiques 2017-2025)
