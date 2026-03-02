-- ============================================================
-- VALEURS RÉALISTES DES FACTEURS POUR LA CÔTE D'IVOIRE
-- Période historique: 2017-2024
-- ============================================================

-- Note: Ces valeurs sont basées sur les données économiques réelles
-- de la Côte d'Ivoire et les tendances observées

-- ============================================================
-- 1. PIB (Taux de croissance %)
-- ============================================================
-- Sources: Banque Mondiale, FMI
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 7.4),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 6.9),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 6.2),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 1.8),  -- COVID
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 7.0),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 6.7),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 6.2),
(UUID(), 'F-PIB', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 6.5);

-- ============================================================
-- 2. PLUVIOMÉTRIE (Moyenne nationale en mm)
-- ============================================================
-- Source: SODEXAM, Direction de la Météorologie Nationale
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 1180),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 1220),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 1050), -- Sécheresse
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 1340),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 1275),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 1160),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 1290),
(UUID(), 'F-BAN-PLUV', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 1240);

-- ============================================================
-- 3. PRODUCTION CACAO (en milliers de tonnes)
-- ============================================================
-- Source: Conseil Café-Cacao
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 1964),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 2156),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 2207),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 2230),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 2209),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 2252),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 2300),
(UUID(), 'F-BAN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 2350);

-- ============================================================
-- 4. PRIX CACAO (USD/tonne)
-- ============================================================
-- Source: Bourse de Londres (LIFFE)
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 2030),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 2280),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 2350),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 2450),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 2550),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 2410),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 3350),
(UUID(), 'F-BAN-PRIX', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 4200);

-- ============================================================
-- 5. PRODUCTION OR (en tonnes)
-- ============================================================
-- Source: Ministère des Mines et de la Géologie
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 23.5),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 25.2),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 28.4),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 32.8),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 35.6),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 38.2),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 42.1),
(UUID(), 'F-MIN-PROD', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 45.0);

-- ============================================================
-- 6. COURS DE L'OR (USD/once)
-- ============================================================
-- Source: London Bullion Market
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 1257),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 1268),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 1393),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 1770),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 1798),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 1800),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 1943),
(UUID(), 'F-MIN-COURS', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 2050);

-- ============================================================
-- 7. PÉTROLE BRENT (USD/baril)
-- ============================================================
-- Source: ICE Brent Crude
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 54.8),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 71.3),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 64.2),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 41.8),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 70.7),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 101.2),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 82.6),
(UUID(), 'F-PET-BRENT', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 78.5);

-- ============================================================
-- 8. TAUX D'INFLATION (%)
-- ============================================================
-- Source: BCEAO, INS
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 0.7),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 0.4),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 0.8),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 2.4),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 4.2),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 5.3),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 4.2),
(UUID(), 'F-ECO-INFL', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 3.5);

-- ============================================================
-- 9. TAUX DE CHANGE USD/XOF (moyenne annuelle)
-- ============================================================
-- Source: BCEAO
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 580),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 555),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 585),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 574),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 554),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 623),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 606),
(UUID(), 'F-ECO-TXCH', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 615);

-- ============================================================
-- 10. POPULATION (en millions)
-- ============================================================
-- Source: INS, Banque Mondiale
INSERT INTO FACTEUR_VALEUR (id, id_facteur, id_annee, annee, index_annee, id_rubrique, valeur) VALUES
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2017), 2017, 0, NULL, 24.9),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2018), 2018, 0, NULL, 25.5),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2019), 2019, 0, NULL, 26.1),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2020), 2020, 0, NULL, 26.8),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2021), 2021, 0, NULL, 27.5),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2022), 2022, 0, NULL, 28.2),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2023), 2023, 0, NULL, 28.9),
(UUID(), 'F-DEM-POP', (SELECT id FROM EXERCICE_BUDGETAIRE WHERE libelle = 2024), 2024, 0, NULL, 29.6);

-- ============================================================
-- FIN DU SCRIPT
-- Total: 80 valeurs de facteurs (10 facteurs × 8 années)
-- ============================================================
