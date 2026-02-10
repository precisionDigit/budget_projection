/* ===========================================================
   DATA INIT - Budget Projection (multi-régies, multi-rubriques)
   Historique >= 5 ans (2019..2024), cadrage 2025-2028 (h=3)
   Compatible IA : RECETTE_HISTORIQUE + FACTEUR_VALEUR
   =========================================================== */

SET sql_safe_updates = 0;

-- =========================
-- 0) Nettoyage (OPTIONNEL)
-- =========================
-- Décommente si tu veux repartir à zéro
 DELETE FROM HYPOTHESE;
 DELETE FROM FACTEUR_VALEUR;
 DELETE FROM RECETTE_HISTORIQUE;
 UPDATE RUBRIQUE SET parent = NULL WHERE parent IS NOT NULL;
 DELETE FROM RUBRIQUE;
 DELETE FROM CADRAGE;
 DELETE FROM EXERCICE_BUDGETAIRE;
 DELETE FROM FACTEUR;
 DELETE FROM TYPE_RUBRIQUE;
 DELETE FROM REGIE;

-- =========================
-- 1) REGIES
-- =========================
INSERT INTO REGIE (id, code, libelle) VALUES
('REG-IMP', 'IMPOTS', 'Direction Générale des Impôts'),
('REG-DOU', 'DOUANES', 'Direction Générale des Douanes'),
('REG-AGR', 'AGRI', 'Régies Agricoles'),
('REG-ENE', 'ENERGIE', 'Régies Énergétiques'),
('REG-MIN', 'MINES', 'Régies Minières'),
('REG-PRT', 'PORTS', 'Ports Autonomes');

-- =========================
-- 2) TYPES RUBRIQUES
-- =========================
INSERT INTO TYPE_RUBRIQUE (id, code, libelle) VALUES
('TR-FISC', 'FISC', 'Recettes fiscales'),
('TR-DOU',  'DOU',  'Recettes douanières'),
('TR-AGR',  'AGR',  'Recettes agricoles'),
('TR-ENE',  'ENE',  'Recettes énergétiques'),
('TR-MIN',  'MIN',  'Recettes minières'),
('TR-PRT',  'PRT',  'Recettes portuaires');

-- =========================
-- 3) FACTEURS (référentiel pur)
-- =========================
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure) VALUES
('F-PLUVIO',  'PLUVIO',  'Pluviométrie moyenne annuelle', 'mm'),
('F-TEMP',    'TEMP',    'Température moyenne annuelle', '°C'),
('F-TXCH',    'TXCH',    'Taux de change USD/FCFA',      'FCFA'),
('F-PIB',     'PIB',     'Produit Intérieur Brut',       'Mds FCFA'),
('F-PR_CAC',  'PRIX_CACAO',  'Prix cacao (USD/tonne)',   'USD/tonne'),
('F-PR_CAF',  'PRIX_CAFE',   'Prix café (USD/tonne)',    'USD/tonne'),
('F-PR_PET',  'PRIX_PETROLE','Prix pétrole (USD/baril)', 'USD/baril'),
('F-PR_OR',   'PRIX_OR',     'Prix or (USD/once)',       'USD/once'),
('F-PR_BAN',  'PRIX_BANANE', 'Prix banane (USD/tonne)',  'USD/tonne'),
('F-IMP_CROIS','CROISSANCE', 'Taux de croissance économique', '%'),
('F-IMPORT',  'IMPORT',  'Valeur des importations',      'Mds FCFA'),
('F-TRAF',    'TRAFIC',  'Trafic portuaire',             'tonnes');

-- =========================
-- 4) EXERCICES BUDGETAIRES
--    2019..2024 clôturés, 2025 en élaboration (actif)
-- =========================
INSERT INTO EXERCICE_BUDGETAIRE (id, code, libelle, statut) VALUES
('EX-2019', 'EX2019', 2019, 'CLOTURE'),
('EX-2020', 'EX2020', 2020, 'CLOTURE'),
('EX-2021', 'EX2021', 2021, 'CLOTURE'),
('EX-2022', 'EX2022', 2022, 'CLOTURE'),
('EX-2023', 'EX2023', 2023, 'CLOTURE'),
('EX-2024', 'EX2024', 2024, 'CLOTURE'),
('EX-2025', 'EX2025', 2025, 'ELABORATION'),
('EX-2026', 'EX2026', 2026, 'ARRETE'),
('EX-2027', 'EX2027', 2027, 'ARRETE'),
('EX-2028', 'EX2028', 2028, 'ARRETE');

-- =========================
-- 5) CADRAGE 2025-2028
-- =========================
INSERT INTO CADRAGE (id, code, libelle, id_exercice) VALUES
('CAD-2025-2028', 'C2025', 'Cadrage 2025-2028', 'EX-2025');

-- =========================
-- 6) RUBRIQUES (multi-régies)
-- =========================
-- Impôts
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-TVA',     'TVA',     'Taxe sur la Valeur Ajoutée', NULL, 'CAD-2025-2028', 'TR-FISC', 'REG-IMP'),
('R-2025-IS',      'IS',      'Impôt sur les sociétés',     NULL, 'CAD-2025-2028', 'TR-FISC', 'REG-IMP');

-- Douanes
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-DD',      'DD',      'Droits de douane',           NULL, 'CAD-2025-2028', 'TR-DOU',  'REG-DOU');

-- Agriculture
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-CACAO',   'CACAO',   'Recettes cacao',             NULL, 'CAD-2025-2028', 'TR-AGR',  'REG-AGR'),
('R-2025-CAFE',    'CAFE',    'Recettes café',              NULL, 'CAD-2025-2028', 'TR-AGR',  'REG-AGR'),
('R-2025-BANANE',  'BANANE',  'Recettes banane',            NULL, 'CAD-2025-2028', 'TR-AGR',  'REG-AGR');

-- Energie
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-PETROLE', 'PETROLE', 'Recettes pétrole',            NULL, 'CAD-2025-2028', 'TR-ENE',  'REG-ENE');

-- Mines
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-OR',      'OR',      'Recettes or',                NULL, 'CAD-2025-2028', 'TR-MIN',  'REG-MIN');

-- Ports
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R-2025-PORT',    'PORT',    'Recettes portuaires',        NULL, 'CAD-2025-2028', 'TR-PRT',  'REG-PRT');

-- =========================
-- 7) RECETTE_HISTORIQUE (2019..2024) >= 5 ans
--    Montants en FCFA (ex: milliards => met des 000...)
-- =========================
-- TVA
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-TVA-2019', 2019,  950000000000, 'R-2025-TVA'),
('RH-TVA-2020', 2020,  980000000000, 'R-2025-TVA'),
('RH-TVA-2021', 2021, 1020000000000, 'R-2025-TVA'),
('RH-TVA-2022', 2022, 1080000000000, 'R-2025-TVA'),
('RH-TVA-2023', 2023, 1120000000000, 'R-2025-TVA'),
('RH-TVA-2024', 2024, 1180000000000, 'R-2025-TVA');

-- IS
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-IS-2019', 2019, 380000000000, 'R-2025-IS'),
('RH-IS-2020', 2020, 360000000000, 'R-2025-IS'),
('RH-IS-2021', 2021, 410000000000, 'R-2025-IS'),
('RH-IS-2022', 2022, 430000000000, 'R-2025-IS'),
('RH-IS-2023', 2023, 450000000000, 'R-2025-IS'),
('RH-IS-2024', 2024, 470000000000, 'R-2025-IS');

-- Droits de douane
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-DD-2019', 2019, 520000000000, 'R-2025-DD'),
('RH-DD-2020', 2020, 500000000000, 'R-2025-DD'),
('RH-DD-2021', 2021, 540000000000, 'R-2025-DD'),
('RH-DD-2022', 2022, 570000000000, 'R-2025-DD'),
('RH-DD-2023', 2023, 590000000000, 'R-2025-DD'),
('RH-DD-2024', 2024, 620000000000, 'R-2025-DD');

-- Cacao
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-CACAO-2019', 2019, 1800000000000, 'R-2025-CACAO'),
('RH-CACAO-2020', 2020, 1750000000000, 'R-2025-CACAO'),
('RH-CACAO-2021', 2021, 1900000000000, 'R-2025-CACAO'),
('RH-CACAO-2022', 2022, 2050000000000, 'R-2025-CACAO'),
('RH-CACAO-2023', 2023, 2150000000000, 'R-2025-CACAO'),
('RH-CACAO-2024', 2024, 2200000000000, 'R-2025-CACAO');

-- Café
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-CAFE-2019', 2019, 240000000000, 'R-2025-CAFE'),
('RH-CAFE-2020', 2020, 230000000000, 'R-2025-CAFE'),
('RH-CAFE-2021', 2021, 255000000000, 'R-2025-CAFE'),
('RH-CAFE-2022', 2022, 270000000000, 'R-2025-CAFE'),
('RH-CAFE-2023', 2023, 265000000000, 'R-2025-CAFE'),
('RH-CAFE-2024', 2024, 280000000000, 'R-2025-CAFE');

-- Banane
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-BANANE-2019', 2019,  90000000000, 'R-2025-BANANE'),
('RH-BANANE-2020', 2020,  95000000000, 'R-2025-BANANE'),
('RH-BANANE-2021', 2021,  98000000000, 'R-2025-BANANE'),
('RH-BANANE-2022', 2022, 100000000000, 'R-2025-BANANE'),
('RH-BANANE-2023', 2023, 103000000000, 'R-2025-BANANE'),
('RH-BANANE-2024', 2024, 107000000000, 'R-2025-BANANE');

-- Pétrole
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-PETROLE-2019', 2019, 650000000000, 'R-2025-PETROLE'),
('RH-PETROLE-2020', 2020, 580000000000, 'R-2025-PETROLE'),
('RH-PETROLE-2021', 2021, 620000000000, 'R-2025-PETROLE'),
('RH-PETROLE-2022', 2022, 700000000000, 'R-2025-PETROLE'),
('RH-PETROLE-2023', 2023, 720000000000, 'R-2025-PETROLE'),
('RH-PETROLE-2024', 2024, 740000000000, 'R-2025-PETROLE');

-- Or
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-OR-2019', 2019, 210000000000, 'R-2025-OR'),
('RH-OR-2020', 2020, 200000000000, 'R-2025-OR'),
('RH-OR-2021', 2021, 230000000000, 'R-2025-OR'),
('RH-OR-2022', 2022, 260000000000, 'R-2025-OR'),
('RH-OR-2023', 2023, 255000000000, 'R-2025-OR'),
('RH-OR-2024', 2024, 275000000000, 'R-2025-OR');

-- Ports
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-PORT-2019', 2019, 180000000000, 'R-2025-PORT'),
('RH-PORT-2020', 2020, 160000000000, 'R-2025-PORT'),
('RH-PORT-2021', 2021, 175000000000, 'R-2025-PORT'),
('RH-PORT-2022', 2022, 190000000000, 'R-2025-PORT'),
('RH-PORT-2023', 2023, 200000000000, 'R-2025-PORT'),
('RH-PORT-2024', 2024, 210000000000, 'R-2025-PORT');

-- =========================
-- 8) FACTEUR_VALEUR
--    Historique (index_annee=0, id_annee=EX-2019..EX-2024)
--    Hypothèses cadrage (id_annee=EX-2025, index_annee=0..3) + ancrage 2025
-- =========================

/* --- Variables macro (logique) :
   - Historiques : id_annee = EX-2019..EX-2024 et index_annee=0
   - Futur : id_annee=EX-2025 et index_annee=0..3 (2025..2028)
*/

-- === FACTEURS MACRO (TXCH, PIB, CROISSANCE) pour TVA / IS
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
-- TVA - TXCH (historique)
('FV-TVA-TXCH-2019', 'EX-2019', 0, 560, 'F-TXCH', 'R-2025-TVA'),
('FV-TVA-TXCH-2020', 'EX-2020', 0, 575, 'F-TXCH', 'R-2025-TVA'),
('FV-TVA-TXCH-2021', 'EX-2021', 0, 590, 'F-TXCH', 'R-2025-TVA'),
('FV-TVA-TXCH-2022', 'EX-2022', 0, 605, 'F-TXCH', 'R-2025-TVA'),
('FV-TVA-TXCH-2023', 'EX-2023', 0, 615, 'F-TXCH', 'R-2025-TVA'),
('FV-TVA-TXCH-2024', 'EX-2024', 0, 610, 'F-TXCH', 'R-2025-TVA'),

-- TVA - PIB (historique)
('FV-TVA-PIB-2019', 'EX-2019', 0, 54000, 'F-PIB', 'R-2025-TVA'),
('FV-TVA-PIB-2020', 'EX-2020', 0, 53000, 'F-PIB', 'R-2025-TVA'),
('FV-TVA-PIB-2021', 'EX-2021', 0, 56000, 'F-PIB', 'R-2025-TVA'),
('FV-TVA-PIB-2022', 'EX-2022', 0, 59000, 'F-PIB', 'R-2025-TVA'),
('FV-TVA-PIB-2023', 'EX-2023', 0, 61000, 'F-PIB', 'R-2025-TVA'),
('FV-TVA-PIB-2024', 'EX-2024', 0, 64000, 'F-PIB', 'R-2025-TVA'),

-- IS - CROISSANCE (historique)
('FV-IS-CROIS-2019', 'EX-2019', 0, 6.3, 'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2020', 'EX-2020', 0, 1.8, 'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2021', 'EX-2021', 0, 6.7, 'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2022', 'EX-2022', 0, 6.5, 'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2023', 'EX-2023', 0, 6.2, 'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2024', 'EX-2024', 0, 6.1, 'F-IMP_CROIS', 'R-2025-IS');

-- === Douanes : IMPORT + TXCH (historique)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-DD-IMPORT-2019', 'EX-2019', 0, 10800, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2020', 'EX-2020', 0, 10200, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2021', 'EX-2021', 0, 11050, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2022', 'EX-2022', 0, 11400, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2023', 'EX-2023', 0, 11650, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2024', 'EX-2024', 0, 12000, 'F-IMPORT', 'R-2025-DD'),

('FV-DD-TXCH-2019', 'EX-2019', 0, 560, 'F-TXCH', 'R-2025-DD'),
('FV-DD-TXCH-2020', 'EX-2020', 0, 575, 'F-TXCH', 'R-2025-DD'),
('FV-DD-TXCH-2021', 'EX-2021', 0, 590, 'F-TXCH', 'R-2025-DD'),
('FV-DD-TXCH-2022', 'EX-2022', 0, 605, 'F-TXCH', 'R-2025-DD'),
('FV-DD-TXCH-2023', 'EX-2023', 0, 615, 'F-TXCH', 'R-2025-DD'),
('FV-DD-TXCH-2024', 'EX-2024', 0, 610, 'F-TXCH', 'R-2025-DD');

-- === Agriculture : CACAO (PLUVIO, PRIX_CACAO)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-CACAO-PLUVIO-2019', 'EX-2019', 0, 1210, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2020', 'EX-2020', 0, 1185, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2021', 'EX-2021', 0, 1220, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2022', 'EX-2022', 0, 1195, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2023', 'EX-2023', 0, 1205, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2024', 'EX-2024', 0, 1230, 'F-PLUVIO', 'R-2025-CACAO'),

('FV-CACAO-PRIX-2019', 'EX-2019', 0, 2400, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2020', 'EX-2020', 0, 2250, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2021', 'EX-2021', 0, 2500, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2022', 'EX-2022', 0, 2650, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2023', 'EX-2023', 0, 2800, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2024', 'EX-2024', 0, 2950, 'F-PR_CAC', 'R-2025-CACAO');

-- === Agriculture : CAFE (PLUVIO, PRIX_CAFE)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-CAFE-PLUVIO-2019', 'EX-2019', 0, 1200, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2020', 'EX-2020', 0, 1170, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2021', 'EX-2021', 0, 1210, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2022', 'EX-2022', 0, 1180, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2023', 'EX-2023', 0, 1190, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2024', 'EX-2024', 0, 1220, 'F-PLUVIO', 'R-2025-CAFE'),

('FV-CAFE-PRIX-2019', 'EX-2019', 0, 1800, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2020', 'EX-2020', 0, 1700, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2021', 'EX-2021', 0, 1850, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2022', 'EX-2022', 0, 1950, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2023', 'EX-2023', 0, 1900, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2024', 'EX-2024', 0, 2050, 'F-PR_CAF', 'R-2025-CAFE');

-- === Agriculture : BANANE (PLUVIO, PRIX_BANANE)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-BAN-PLUVIO-2019', 'EX-2019', 0, 1190, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2020', 'EX-2020', 0, 1180, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2021', 'EX-2021', 0, 1200, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2022', 'EX-2022', 0, 1210, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2023', 'EX-2023', 0, 1205, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2024', 'EX-2024', 0, 1220, 'F-PLUVIO', 'R-2025-BANANE'),

('FV-BAN-PRIX-2019', 'EX-2019', 0,  900, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2020', 'EX-2020', 0,  920, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2021', 'EX-2021', 0,  940, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2022', 'EX-2022', 0,  960, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2023', 'EX-2023', 0,  950, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2024', 'EX-2024', 0,  980, 'F-PR_BAN', 'R-2025-BANANE');

-- === Energie : PETROLE (PRIX_PETROLE + TXCH)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-PET-PRIX-2019', 'EX-2019', 0,  62, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2020', 'EX-2020', 0,  42, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2021', 'EX-2021', 0,  68, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2022', 'EX-2022', 0,  95, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2023', 'EX-2023', 0,  82, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2024', 'EX-2024', 0,  78, 'F-PR_PET', 'R-2025-PETROLE'),

('FV-PET-TXCH-2019', 'EX-2019', 0, 560, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2020', 'EX-2020', 0, 575, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2021', 'EX-2021', 0, 590, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2022', 'EX-2022', 0, 605, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2023', 'EX-2023', 0, 615, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2024', 'EX-2024', 0, 610, 'F-TXCH', 'R-2025-PETROLE');

-- === Mines : OR (PRIX_OR + TXCH)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-OR-PRIX-2019', 'EX-2019', 0, 1400, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2020', 'EX-2020', 0, 1770, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2021', 'EX-2021', 0, 1790, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2022', 'EX-2022', 0, 1800, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2023', 'EX-2023', 0, 1920, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2024', 'EX-2024', 0, 1980, 'F-PR_OR', 'R-2025-OR'),

('FV-OR-TXCH-2019', 'EX-2019', 0, 560, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2020', 'EX-2020', 0, 575, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2021', 'EX-2021', 0, 590, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2022', 'EX-2022', 0, 605, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2023', 'EX-2023', 0, 615, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2024', 'EX-2024', 0, 610, 'F-TXCH', 'R-2025-OR');

-- === Ports : TRAFIC (TRAFIC)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-PORT-TRAF-2019', 'EX-2019', 0, 20500000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2020', 'EX-2020', 0, 19000000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2021', 'EX-2021', 0, 20000000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2022', 'EX-2022', 0, 21200000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2023', 'EX-2023', 0, 22000000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2024', 'EX-2024', 0, 22800000, 'F-TRAF', 'R-2025-PORT');

-- =========================
-- 9) FACTEUR_VALEUR - Hypothèses futures du cadrage (2025..2028)
--     id_annee = EX-2025, index_annee = 0..3
-- =========================

-- TVA : PIB, TXCH, CROISSANCE (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-TVA-PIB-2025',  'EX-2025', 0, 67000, 'F-PIB',      'R-2025-TVA'),
('FV-TVA-PIB-2026',  'EX-2025', 1, 69500, 'F-PIB',      'R-2025-TVA'),
('FV-TVA-PIB-2027',  'EX-2025', 2, 72000, 'F-PIB',      'R-2025-TVA'),
('FV-TVA-PIB-2028',  'EX-2025', 3, 74500, 'F-PIB',      'R-2025-TVA'),

('FV-TVA-TXCH-2025', 'EX-2025', 0, 610,   'F-TXCH',     'R-2025-TVA'),
('FV-TVA-TXCH-2026', 'EX-2025', 1, 615,   'F-TXCH',     'R-2025-TVA'),
('FV-TVA-TXCH-2027', 'EX-2025', 2, 620,   'F-TXCH',     'R-2025-TVA'),
('FV-TVA-TXCH-2028', 'EX-2025', 3, 625,   'F-TXCH',     'R-2025-TVA'),

('FV-IS-CROIS-2025', 'EX-2025', 0, 6.1,   'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2026', 'EX-2025', 1, 6.0,   'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2027', 'EX-2025', 2, 5.9,   'F-IMP_CROIS', 'R-2025-IS'),
('FV-IS-CROIS-2028', 'EX-2025', 3, 6.0,   'F-IMP_CROIS', 'R-2025-IS');

-- Douanes : IMPORT + TXCH (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-DD-IMPORT-2025', 'EX-2025', 0, 12300, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2026', 'EX-2025', 1, 12850, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2027', 'EX-2025', 2, 13300, 'F-IMPORT', 'R-2025-DD'),
('FV-DD-IMPORT-2028', 'EX-2025', 3, 13800, 'F-IMPORT', 'R-2025-DD'),

('FV-DD-TXCH-2025',   'EX-2025', 0, 610,   'F-TXCH',   'R-2025-DD'),
('FV-DD-TXCH-2026',   'EX-2025', 1, 615,   'F-TXCH',   'R-2025-DD'),
('FV-DD-TXCH-2027',   'EX-2025', 2, 620,   'F-TXCH',   'R-2025-DD'),
('FV-DD-TXCH-2028',   'EX-2025', 3, 625,   'F-TXCH',   'R-2025-DD');

-- Cacao : PLUVIO + PRIX_CACAO (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-CACAO-PLUVIO-2025', 'EX-2025', 0, 1235, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2026', 'EX-2025', 1, 1225, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2027', 'EX-2025', 2, 1240, 'F-PLUVIO', 'R-2025-CACAO'),
('FV-CACAO-PLUVIO-2028', 'EX-2025', 3, 1250, 'F-PLUVIO', 'R-2025-CACAO'),

('FV-CACAO-PRIX-2025',   'EX-2025', 0, 3100, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2026',   'EX-2025', 1, 3250, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2027',   'EX-2025', 2, 3350, 'F-PR_CAC', 'R-2025-CACAO'),
('FV-CACAO-PRIX-2028',   'EX-2025', 3, 3450, 'F-PR_CAC', 'R-2025-CACAO');

-- Café : PLUVIO + PRIX_CAFE (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-CAFE-PLUVIO-2025', 'EX-2025', 0, 1225, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2026', 'EX-2025', 1, 1215, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2027', 'EX-2025', 2, 1230, 'F-PLUVIO', 'R-2025-CAFE'),
('FV-CAFE-PLUVIO-2028', 'EX-2025', 3, 1240, 'F-PLUVIO', 'R-2025-CAFE'),

('FV-CAFE-PRIX-2025',   'EX-2025', 0, 2100, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2026',   'EX-2025', 1, 2200, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2027',   'EX-2025', 2, 2150, 'F-PR_CAF', 'R-2025-CAFE'),
('FV-CAFE-PRIX-2028',   'EX-2025', 3, 2250, 'F-PR_CAF', 'R-2025-CAFE');

-- Banane : PLUVIO + PRIX_BANANE (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-BAN-PLUVIO-2025', 'EX-2025', 0, 1220, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2026', 'EX-2025', 1, 1210, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2027', 'EX-2025', 2, 1225, 'F-PLUVIO', 'R-2025-BANANE'),
('FV-BAN-PLUVIO-2028', 'EX-2025', 3, 1235, 'F-PLUVIO', 'R-2025-BANANE'),

('FV-BAN-PRIX-2025',   'EX-2025', 0, 1000, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2026',   'EX-2025', 1, 1020, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2027',   'EX-2025', 2, 1040, 'F-PR_BAN', 'R-2025-BANANE'),
('FV-BAN-PRIX-2028',   'EX-2025', 3, 1060, 'F-PR_BAN', 'R-2025-BANANE');

-- Pétrole : PRIX_PETROLE + TXCH (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-PET-PRIX-2025', 'EX-2025', 0, 80, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2026', 'EX-2025', 1, 78, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2027', 'EX-2025', 2, 82, 'F-PR_PET', 'R-2025-PETROLE'),
('FV-PET-PRIX-2028', 'EX-2025', 3, 84, 'F-PR_PET', 'R-2025-PETROLE'),

('FV-PET-TXCH-2025', 'EX-2025', 0, 610, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2026', 'EX-2025', 1, 615, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2027', 'EX-2025', 2, 620, 'F-TXCH', 'R-2025-PETROLE'),
('FV-PET-TXCH-2028', 'EX-2025', 3, 625, 'F-TXCH', 'R-2025-PETROLE');

-- Or : PRIX_OR + TXCH (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-OR-PRIX-2025', 'EX-2025', 0, 2000, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2026', 'EX-2025', 1, 2050, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2027', 'EX-2025', 2, 2100, 'F-PR_OR', 'R-2025-OR'),
('FV-OR-PRIX-2028', 'EX-2025', 3, 2150, 'F-PR_OR', 'R-2025-OR'),

('FV-OR-TXCH-2025', 'EX-2025', 0, 610, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2026', 'EX-2025', 1, 615, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2027', 'EX-2025', 2, 620, 'F-TXCH', 'R-2025-OR'),
('FV-OR-TXCH-2028', 'EX-2025', 3, 625, 'F-TXCH', 'R-2025-OR');

-- Ports : TRAFIC (2025..2028)
INSERT INTO FACTEUR_VALEUR (id, id_annee, index_annee, valeur, id_facteur, id_rubrique) VALUES
('FV-PORT-TRAF-2025', 'EX-2025', 0, 23500000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2026', 'EX-2025', 1, 24200000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2027', 'EX-2025', 2, 24800000, 'F-TRAF', 'R-2025-PORT'),
('FV-PORT-TRAF-2028', 'EX-2025', 3, 25500000, 'F-TRAF', 'R-2025-PORT');

-- ===========================================================
-- FIN
-- ===========================================================

