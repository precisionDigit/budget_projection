/* =========================================================
   INIT DATA V2 - CADRAGES 2016..2025 + CADRAGE 2026-2030
   + REGIES CLASSIQUES + AGRI/ENE/MINES
   + RUBRIQUES (variables selon cadrage)
   + FACTEURS + HISTORIQUE 10 ANS (2016-2025)
   Compatible MySQL 8
   ========================================================= */

SET FOREIGN_KEY_CHECKS = 0;

/* ---------- NETTOYAGE (si tu relances le script) ---------- */
DELETE FROM FACTEUR_VALEUR;
DELETE FROM RECETTE_HISTORIQUE;

DELETE FROM HYPOTHESE;
DELETE FROM FACTEUR;
DELETE FROM RUBRIQUE;
DELETE FROM TYPE_RUBRIQUE;
DELETE FROM REGIE;
DELETE FROM CADRAGE;
DELETE FROM EXERCICE_BUDGETAIRE;

SET FOREIGN_KEY_CHECKS = 1;

/* ---------- TABLES HISTORIQUES (si pas déjà créées) ---------- */
CREATE TABLE IF NOT EXISTS RECETTE_HISTORIQUE (
  id varchar(36) NOT NULL,
  annee int NOT NULL,
  montant decimal(50,0) NOT NULL,
  id_rubrique varchar(36) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_rh_rubrique (id_rubrique),
  CONSTRAINT fk_rh_rubrique FOREIGN KEY (id_rubrique) REFERENCES RUBRIQUE(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS FACTEUR_VALEUR (
  id varchar(36) NOT NULL,
  annee int NOT NULL,
  valeur decimal(50,0) NOT NULL,
  id_facteur varchar(36) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_fv_facteur (id_facteur),
  CONSTRAINT fk_fv_facteur FOREIGN KEY (id_facteur) REFERENCES FACTEUR(id)
) ENGINE=InnoDB;

/* =========================================================
   1) EXERCICES BUDGETAIRES 2016..2030
   ========================================================= */
INSERT INTO EXERCICE_BUDGETAIRE (id, code, libelle) VALUES
('EX-2016','EX2016',2016), ('EX-2017','EX2017',2017), ('EX-2018','EX2018',2018),
('EX-2019','EX2019',2019), ('EX-2020','EX2020',2020), ('EX-2021','EX2021',2021),
('EX-2022','EX2022',2022), ('EX-2023','EX2023',2023), ('EX-2024','EX2024',2024),
('EX-2025','EX2025',2025),
('EX-2026','EX2026',2026), ('EX-2027','EX2027',2027), ('EX-2028','EX2028',2028),
('EX-2029','EX2029',2029), ('EX-2030','EX2030',2030);

/* =========================================================
   2) CADRAGES PASSES (2016..2025) + CADRAGE 2026-2030
   - chaque cadrage est lié à son exercice
   ========================================================= */
INSERT INTO CADRAGE (id, code, libelle, id_exercice) VALUES
('CAD-2016','CAD16','Cadrage budgétaire 2016','EX-2016'),
('CAD-2017','CAD17','Cadrage budgétaire 2017','EX-2017'),
('CAD-2018','CAD18','Cadrage budgétaire 2018','EX-2018'),
('CAD-2019','CAD19','Cadrage budgétaire 2019','EX-2019'),
('CAD-2020','CAD20','Cadrage budgétaire 2020','EX-2020'),
('CAD-2021','CAD21','Cadrage budgétaire 2021','EX-2021'),
('CAD-2022','CAD22','Cadrage budgétaire 2022','EX-2022'),
('CAD-2023','CAD23','Cadrage budgétaire 2023','EX-2023'),
('CAD-2024','CAD24','Cadrage budgétaire 2024','EX-2024'),
('CAD-2025','CAD25','Cadrage budgétaire 2025','EX-2025'),

/* cadrage de projection 2026-2030 rattaché au départ 2026 */
('CAD-2026-2030','CAD26','Cadrage budgétaire 2026-2030','EX-2026');

/* =========================================================
   3) REGIES (classiques + agricoles + énergie/mines)
   ========================================================= */
INSERT INTO REGIE (id, code, libelle) VALUES
('REG-IMP',  'IMP',  'Direction Générale des Impôts'),
('REG-DOU',  'DOU',  'Direction Générale des Douanes'),
('REG-PORT', 'PORT', 'Ports Autonomes'),
('REG-TRES', 'TRES', 'Trésor Public'),

/* nouvelles régies */
('REG-AGR',  'AGR',  'Régies Agricoles'),
('REG-ENE',  'ENE',  'Régies Énergétiques'),
('REG-MIN',  'MIN',  'Régies Minières');

/* =========================================================
   4) TYPES RUBRIQUES
   ========================================================= */
INSERT INTO TYPE_RUBRIQUE (id, code, libelle) VALUES
('TR-FISC', 'FISC', 'Recettes fiscales'),
('TR-DOU',  'DOUA', 'Recettes douanières'),
('TR-PARA', 'PARA', 'Recettes parafiscales'),
('TR-NONF', 'NONF', 'Recettes non fiscales'),
('TR-AGR',  'AGRI', 'Recettes agricoles'),
('TR-ENE',  'ENER', 'Recettes énergétiques'),
('TR-MIN',  'MINE', 'Recettes minières');

/* =========================================================
   5) RUBRIQUES "STABLES" DU CADRAGE 2026-2030 (comme avant)
   ========================================================= */
/* --- IMPOTS --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-IMP',     'IMPOTS', 'Recettes fiscales – Impôts', NULL,   'CAD-2026-2030', 'TR-FISC', 'REG-IMP'),
('R26-IMP-IS',  'IS',     'Impôt sur les sociétés',     'R26-IMP','CAD-2026-2030', 'TR-FISC', 'REG-IMP'),
('R26-IMP-IR',  'IR',     'Impôt sur le revenu',        'R26-IMP','CAD-2026-2030', 'TR-FISC', 'REG-IMP'),
('R26-IMP-TVA', 'TVA',    'Taxe sur la valeur ajoutée', 'R26-IMP','CAD-2026-2030', 'TR-FISC', 'REG-IMP');

/* --- DOUANES --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-DOU',     'DOUANE', 'Recettes douanières',     NULL,     'CAD-2026-2030', 'TR-DOU', 'REG-DOU'),
('R26-DOU-DD',  'DD',     'Droits de douane',       'R26-DOU', 'CAD-2026-2030', 'TR-DOU', 'REG-DOU'),
('R26-DOU-TC',  'TC',     'Taxes à l’importation',  'R26-DOU', 'CAD-2026-2030', 'TR-DOU', 'REG-DOU');

/* --- PORTS --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-PORT',     'PORTS', 'Recettes portuaires',          NULL,       'CAD-2026-2030', 'TR-NONF', 'REG-PORT'),
('R26-PORT-DOM', 'DOM',   'Droits de manutention',        'R26-PORT',  'CAD-2026-2030', 'TR-NONF', 'REG-PORT'),
('R26-PORT-ACC', 'ACC',   'Accostage et stationnement',   'R26-PORT',  'CAD-2026-2030', 'TR-NONF', 'REG-PORT');

/* --- TRESOR --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-TRES',      'TRESOR', 'Recettes du Trésor',     NULL,      'CAD-2026-2030', 'TR-PARA', 'REG-TRES'),
('R26-TRES-AM',   'AM',     'Amendes et pénalités',   'R26-TRES', 'CAD-2026-2030', 'TR-PARA', 'REG-TRES'),
('R26-TRES-PROD', 'PROD',   'Produits divers',        'R26-TRES', 'CAD-2026-2030', 'TR-PARA', 'REG-TRES');

/* --- AGRI (projection 2026-2030) --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-AGR',        'AGRI',   'Recettes agricoles', NULL,        'CAD-2026-2030','TR-AGR','REG-AGR'),
('R26-AGR-CAC',    'CACAO',  'Recettes cacao',     'R26-AGR',   'CAD-2026-2030','TR-AGR','REG-AGR'),
('R26-AGR-CAF',    'CAFE',   'Recettes café',      'R26-AGR',   'CAD-2026-2030','TR-AGR','REG-AGR'),
('R26-AGR-BAN',    'BAN',    'Recettes bananes',   'R26-AGR',   'CAD-2026-2030','TR-AGR','REG-AGR');

/* --- ENERGIE/MINES (projection 2026-2030) --- */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R26-ENE',        'ENER',   'Recettes énergétiques', NULL,       'CAD-2026-2030','TR-ENE','REG-ENE'),
('R26-ENE-PET',    'PET',    'Recettes pétrole',      'R26-ENE',  'CAD-2026-2030','TR-ENE','REG-ENE'),
('R26-MIN',        'MINES',  'Recettes minières',     NULL,       'CAD-2026-2030','TR-MIN','REG-MIN'),
('R26-MIN-OR',     'OR',     'Recettes or',           'R26-MIN',  'CAD-2026-2030','TR-MIN','REG-MIN');

/* =========================================================
   6) RUBRIQUES "VARIABLES" PAR CADRAGE PASSE (2016..2025)
   => réalisme : certaines rubriques n'existent pas tous les ans
   Règles choisies :
   - CACAO et CAFE : présents 2016..2025
   - BANANES : présent à partir de 2019
   - PETROLE : présent à partir de 2018
   - OR : présent à partir de 2017
   ========================================================= */

/* ====== CACAO / CAFE 2016..2025 ====== */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R16-CAC','CACAO','Recettes cacao',NULL,'CAD-2016','TR-AGR','REG-AGR'),
('R17-CAC','CACAO','Recettes cacao',NULL,'CAD-2017','TR-AGR','REG-AGR'),
('R18-CAC','CACAO','Recettes cacao',NULL,'CAD-2018','TR-AGR','REG-AGR'),
('R19-CAC','CACAO','Recettes cacao',NULL,'CAD-2019','TR-AGR','REG-AGR'),
('R20-CAC','CACAO','Recettes cacao',NULL,'CAD-2020','TR-AGR','REG-AGR'),
('R21-CAC','CACAO','Recettes cacao',NULL,'CAD-2021','TR-AGR','REG-AGR'),
('R22-CAC','CACAO','Recettes cacao',NULL,'CAD-2022','TR-AGR','REG-AGR'),
('R23-CAC','CACAO','Recettes cacao',NULL,'CAD-2023','TR-AGR','REG-AGR'),
('R24-CAC','CACAO','Recettes cacao',NULL,'CAD-2024','TR-AGR','REG-AGR'),
('R25-CAC','CACAO','Recettes cacao',NULL,'CAD-2025','TR-AGR','REG-AGR'),

('R16-CAF','CAFE','Recettes café',NULL,'CAD-2016','TR-AGR','REG-AGR'),
('R17-CAF','CAFE','Recettes café',NULL,'CAD-2017','TR-AGR','REG-AGR'),
('R18-CAF','CAFE','Recettes café',NULL,'CAD-2018','TR-AGR','REG-AGR'),
('R19-CAF','CAFE','Recettes café',NULL,'CAD-2019','TR-AGR','REG-AGR'),
('R20-CAF','CAFE','Recettes café',NULL,'CAD-2020','TR-AGR','REG-AGR'),
('R21-CAF','CAFE','Recettes café',NULL,'CAD-2021','TR-AGR','REG-AGR'),
('R22-CAF','CAFE','Recettes café',NULL,'CAD-2022','TR-AGR','REG-AGR'),
('R23-CAF','CAFE','Recettes café',NULL,'CAD-2023','TR-AGR','REG-AGR'),
('R24-CAF','CAFE','Recettes café',NULL,'CAD-2024','TR-AGR','REG-AGR'),
('R25-CAF','CAFE','Recettes café',NULL,'CAD-2025','TR-AGR','REG-AGR');

/* ====== BANANES 2019..2025 ====== */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R19-BAN','BAN','Recettes bananes',NULL,'CAD-2019','TR-AGR','REG-AGR'),
('R20-BAN','BAN','Recettes bananes',NULL,'CAD-2020','TR-AGR','REG-AGR'),
('R21-BAN','BAN','Recettes bananes',NULL,'CAD-2021','TR-AGR','REG-AGR'),
('R22-BAN','BAN','Recettes bananes',NULL,'CAD-2022','TR-AGR','REG-AGR'),
('R23-BAN','BAN','Recettes bananes',NULL,'CAD-2023','TR-AGR','REG-AGR'),
('R24-BAN','BAN','Recettes bananes',NULL,'CAD-2024','TR-AGR','REG-AGR'),
('R25-BAN','BAN','Recettes bananes',NULL,'CAD-2025','TR-AGR','REG-AGR');

/* ====== PETROLE 2018..2025 ====== */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R18-PET','PET','Recettes pétrole',NULL,'CAD-2018','TR-ENE','REG-ENE'),
('R19-PET','PET','Recettes pétrole',NULL,'CAD-2019','TR-ENE','REG-ENE'),
('R20-PET','PET','Recettes pétrole',NULL,'CAD-2020','TR-ENE','REG-ENE'),
('R21-PET','PET','Recettes pétrole',NULL,'CAD-2021','TR-ENE','REG-ENE'),
('R22-PET','PET','Recettes pétrole',NULL,'CAD-2022','TR-ENE','REG-ENE'),
('R23-PET','PET','Recettes pétrole',NULL,'CAD-2023','TR-ENE','REG-ENE'),
('R24-PET','PET','Recettes pétrole',NULL,'CAD-2024','TR-ENE','REG-ENE'),
('R25-PET','PET','Recettes pétrole',NULL,'CAD-2025','TR-ENE','REG-ENE');

/* ====== OR 2017..2025 ====== */
INSERT INTO RUBRIQUE (id, code, libelle, parent, id_cadrage, id_type_rubrique, id_regie) VALUES
('R17-OR','OR','Recettes or',NULL,'CAD-2017','TR-MIN','REG-MIN'),
('R18-OR','OR','Recettes or',NULL,'CAD-2018','TR-MIN','REG-MIN'),
('R19-OR','OR','Recettes or',NULL,'CAD-2019','TR-MIN','REG-MIN'),
('R20-OR','OR','Recettes or',NULL,'CAD-2020','TR-MIN','REG-MIN'),
('R21-OR','OR','Recettes or',NULL,'CAD-2021','TR-MIN','REG-MIN'),
('R22-OR','OR','Recettes or',NULL,'CAD-2022','TR-MIN','REG-MIN'),
('R23-OR','OR','Recettes or',NULL,'CAD-2023','TR-MIN','REG-MIN'),
('R24-OR','OR','Recettes or',NULL,'CAD-2024','TR-MIN','REG-MIN'),
('R25-OR','OR','Recettes or',NULL,'CAD-2025','TR-MIN','REG-MIN');

/* =========================================================
   7) FACTEURS (projection 2026-2030 + cadrages passés)
   - on crée aussi des facteurs "passés" mais pas sur tous les cadrages
   Choix réalisme :
   - CACAO : PLUVIO + PRIX_MDE + PROD_T
   - CAFE  : PLUVIO + PRIX_MDE
   - BAN   : PLUVIO + PROD_T (à partir 2019)
   - PET   : BRENT_USD + PROD_BBL (à partir 2018)
   - OR    : COURS_USD + PROD_KG (à partir 2017)
   ========================================================= */

/* ===== Facteurs CACAO (cadre 2026-2030) ===== */
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
('F26-CAC-PLUV','PLUV','Pluviométrie', 'mm', 'R26-AGR-CAC'),
('F26-CAC-PRIX','PRIX','Prix international cacao', 'USD/T', 'R26-AGR-CAC'),
('F26-CAC-PROD','PROD','Production cacao', 'tonnes', 'R26-AGR-CAC');

/* ===== Facteurs CAFE (cadre 2026-2030) ===== */
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
('F26-CAF-PLUV','PLUV','Pluviométrie', 'mm', 'R26-AGR-CAF'),
('F26-CAF-PRIX','PRIX','Prix international café', 'USD/T', 'R26-AGR-CAF');

/* ===== Facteurs BANANE (cadre 2026-2030) ===== */
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
('F26-BAN-PLUV','PLUV','Pluviométrie', 'mm', 'R26-AGR-BAN'),
('F26-BAN-PROD','PROD','Production bananes', 'tonnes', 'R26-AGR-BAN');

/* ===== Facteurs PETROLE (cadre 2026-2030) ===== */
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
('F26-PET-BRENT','BRENT','Cours Brent', 'USD/baril', 'R26-ENE-PET'),
('F26-PET-PROD','PROD','Production pétrole', 'barils', 'R26-ENE-PET');

/* ===== Facteurs OR (cadre 2026-2030) ===== */
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
('F26-OR-COURS','COURS','Cours de l’or', 'USD/oz', 'R26-MIN-OR'),
('F26-OR-PROD','PROD','Production or', 'kg', 'R26-MIN-OR');

/* === Facteurs pour rubriques PASSÉES (on en crée sur UNE rubrique par cadrage) ===
   Pour simplifier : on met 1 facteur "PRIX" sur CACAO/CAFE,
   et on met les facteurs complets sur une seule rubrique de référence par produit.
   Les HISTORIQUES (FACTEUR_VALEUR) seront saisis sur ces facteurs "références".
*/
INSERT INTO FACTEUR (id, code, libelle, unite_de_mesure, id_rubrique) VALUES
/* CACAO (référence: R16-CAC) */
('F-CAC-PLUV','PLUV','Pluviométrie', 'mm','R16-CAC'),
('F-CAC-PRIX','PRIX','Prix international cacao','USD/T','R16-CAC'),
('F-CAC-PROD','PROD','Production cacao','tonnes','R16-CAC'),

/* CAFE (référence: R16-CAF) */
('F-CAF-PLUV','PLUV','Pluviométrie', 'mm','R16-CAF'),
('F-CAF-PRIX','PRIX','Prix international café','USD/T','R16-CAF'),

/* BANANE (référence: R19-BAN, car existe à partir 2019) */
('F-BAN-PLUV','PLUV','Pluviométrie', 'mm','R19-BAN'),
('F-BAN-PROD','PROD','Production bananes','tonnes','R19-BAN'),

/* PETROLE (référence: R18-PET, car existe à partir 2018) */
('F-PET-BRENT','BRENT','Cours Brent','USD/baril','R18-PET'),
('F-PET-PROD','PROD','Production pétrole','barils','R18-PET'),

/* OR (référence: R17-OR, car existe à partir 2017) */
('F-OR-COURS','COURS','Cours de l’or','USD/oz','R17-OR'),
('F-OR-PROD','PROD','Production or','kg','R17-OR');

/* =========================================================
   8) HISTORIQUE RECETTES 10 ANS (2016..2025)
   - pour tes rubriques "stables" de 2026-2030 (pour projeter)
   - + pour rubriques passées variables (réalisme)
   ========================================================= */

/* ======= RECETTES pour rubriques "stables" 2026-2030 (comme avant, mais ids adaptés) ======= */
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
/* IS */
('RH-IS-2016',2016,320000000000,'R26-IMP-IS'),
('RH-IS-2017',2017,335000000000,'R26-IMP-IS'),
('RH-IS-2018',2018,350000000000,'R26-IMP-IS'),
('RH-IS-2019',2019,365000000000,'R26-IMP-IS'),
('RH-IS-2020',2020,340000000000,'R26-IMP-IS'),
('RH-IS-2021',2021,370000000000,'R26-IMP-IS'),
('RH-IS-2022',2022,395000000000,'R26-IMP-IS'),
('RH-IS-2023',2023,420000000000,'R26-IMP-IS'),
('RH-IS-2024',2024,445000000000,'R26-IMP-IS'),
('RH-IS-2025',2025,470000000000,'R26-IMP-IS'),

/* IR */
('RH-IR-2016',2016,180000000000,'R26-IMP-IR'),
('RH-IR-2017',2017,188000000000,'R26-IMP-IR'),
('RH-IR-2018',2018,195000000000,'R26-IMP-IR'),
('RH-IR-2019',2019,205000000000,'R26-IMP-IR'),
('RH-IR-2020',2020,198000000000,'R26-IMP-IR'),
('RH-IR-2021',2021,210000000000,'R26-IMP-IR'),
('RH-IR-2022',2022,222000000000,'R26-IMP-IR'),
('RH-IR-2023',2023,235000000000,'R26-IMP-IR'),
('RH-IR-2024',2024,248000000000,'R26-IMP-IR'),
('RH-IR-2025',2025,262000000000,'R26-IMP-IR'),

/* TVA */
('RH-TVA-2016',2016,420000000000,'R26-IMP-TVA'),
('RH-TVA-2017',2017,438000000000,'R26-IMP-TVA'),
('RH-TVA-2018',2018,455000000000,'R26-IMP-TVA'),
('RH-TVA-2019',2019,475000000000,'R26-IMP-TVA'),
('RH-TVA-2020',2020,450000000000,'R26-IMP-TVA'),
('RH-TVA-2021',2021,490000000000,'R26-IMP-TVA'),
('RH-TVA-2022',2022,520000000000,'R26-IMP-TVA'),
('RH-TVA-2023',2023,550000000000,'R26-IMP-TVA'),
('RH-TVA-2024',2024,585000000000,'R26-IMP-TVA'),
('RH-TVA-2025',2025,620000000000,'R26-IMP-TVA'),

/* Douane DD */
('RH-DD-2016',2016,210000000000,'R26-DOU-DD'),
('RH-DD-2017',2017,220000000000,'R26-DOU-DD'),
('RH-DD-2018',2018,230000000000,'R26-DOU-DD'),
('RH-DD-2019',2019,242000000000,'R26-DOU-DD'),
('RH-DD-2020',2020,225000000000,'R26-DOU-DD'),
('RH-DD-2021',2021,250000000000,'R26-DOU-DD'),
('RH-DD-2022',2022,265000000000,'R26-DOU-DD'),
('RH-DD-2023',2023,280000000000,'R26-DOU-DD'),
('RH-DD-2024',2024,295000000000,'R26-DOU-DD'),
('RH-DD-2025',2025,312000000000,'R26-DOU-DD'),

/* Douane TC */
('RH-TC-2016',2016,150000000000,'R26-DOU-TC'),
('RH-TC-2017',2017,158000000000,'R26-DOU-TC'),
('RH-TC-2018',2018,165000000000,'R26-DOU-TC'),
('RH-TC-2019',2019,172000000000,'R26-DOU-TC'),
('RH-TC-2020',2020,160000000000,'R26-DOU-TC'),
('RH-TC-2021',2021,178000000000,'R26-DOU-TC'),
('RH-TC-2022',2022,188000000000,'R26-DOU-TC'),
('RH-TC-2023',2023,198000000000,'R26-DOU-TC'),
('RH-TC-2024',2024,209000000000,'R26-DOU-TC'),
('RH-TC-2025',2025,221000000000,'R26-DOU-TC'),

/* Ports DOM */
('RH-DOM-2016',2016,45000000000,'R26-PORT-DOM'),
('RH-DOM-2017',2017,47000000000,'R26-PORT-DOM'),
('RH-DOM-2018',2018,49000000000,'R26-PORT-DOM'),
('RH-DOM-2019',2019,51500000000,'R26-PORT-DOM'),
('RH-DOM-2020',2020,48000000000,'R26-PORT-DOM'),
('RH-DOM-2021',2021,53000000000,'R26-PORT-DOM'),
('RH-DOM-2022',2022,56000000000,'R26-PORT-DOM'),
('RH-DOM-2023',2023,59000000000,'R26-PORT-DOM'),
('RH-DOM-2024',2024,62500000000,'R26-PORT-DOM'),
('RH-DOM-2025',2025,66000000000,'R26-PORT-DOM'),

/* Ports ACC */
('RH-ACC-2016',2016,28000000000,'R26-PORT-ACC'),
('RH-ACC-2017',2017,29500000000,'R26-PORT-ACC'),
('RH-ACC-2018',2018,31000000000,'R26-PORT-ACC'),
('RH-ACC-2019',2019,32500000000,'R26-PORT-ACC'),
('RH-ACC-2020',2020,30000000000,'R26-PORT-ACC'),
('RH-ACC-2021',2021,33500000000,'R26-PORT-ACC'),
('RH-ACC-2022',2022,35500000000,'R26-PORT-ACC'),
('RH-ACC-2023',2023,37500000000,'R26-PORT-ACC'),
('RH-ACC-2024',2024,39800000000,'R26-PORT-ACC'),
('RH-ACC-2025',2025,42000000000,'R26-PORT-ACC'),

/* Trésor AM */
('RH-AM-2016',2016,22000000000,'R26-TRES-AM'),
('RH-AM-2017',2017,23500000000,'R26-TRES-AM'),
('RH-AM-2018',2018,24500000000,'R26-TRES-AM'),
('RH-AM-2019',2019,25500000000,'R26-TRES-AM'),
('RH-AM-2020',2020,23000000000,'R26-TRES-AM'),
('RH-AM-2021',2021,26500000000,'R26-TRES-AM'),
('RH-AM-2022',2022,28000000000,'R26-TRES-AM'),
('RH-AM-2023',2023,29500000000,'R26-TRES-AM'),
('RH-AM-2024',2024,31000000000,'R26-TRES-AM'),
('RH-AM-2025',2025,33000000000,'R26-TRES-AM'),

/* Trésor PROD */
('RH-PROD-2016',2016,16000000000,'R26-TRES-PROD'),
('RH-PROD-2017',2017,16800000000,'R26-TRES-PROD'),
('RH-PROD-2018',2018,17500000000,'R26-TRES-PROD'),
('RH-PROD-2019',2019,18200000000,'R26-TRES-PROD'),
('RH-PROD-2020',2020,17000000000,'R26-TRES-PROD'),
('RH-PROD-2021',2021,19000000000,'R26-TRES-PROD'),
('RH-PROD-2022',2022,20000000000,'R26-TRES-PROD'),
('RH-PROD-2023',2023,21000000000,'R26-TRES-PROD'),
('RH-PROD-2024',2024,22200000000,'R26-TRES-PROD'),
('RH-PROD-2025',2025,23500000000,'R26-TRES-PROD');

/* ======= RECETTES AGRI/ENE/MINES "passées" (variables selon année) ======= */

/* CACAO (2016..2025) : on met une série simple et stable (FCFA) */
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-CAC-2016',2016,160000000000,'R16-CAC'),
('RH-CAC-2017',2017,170000000000,'R17-CAC'),
('RH-CAC-2018',2018,175000000000,'R18-CAC'),
('RH-CAC-2019',2019,190000000000,'R19-CAC'),
('RH-CAC-2020',2020,178000000000,'R20-CAC'),
('RH-CAC-2021',2021,200000000000,'R21-CAC'),
('RH-CAC-2022',2022,215000000000,'R22-CAC'),
('RH-CAC-2023',2023,228000000000,'R23-CAC'),
('RH-CAC-2024',2024,240000000000,'R24-CAC'),
('RH-CAC-2025',2025,255000000000,'R25-CAC'),

/* CAFE (2016..2025) */
('RH-CAF-2016',2016,42000000000,'R16-CAF'),
('RH-CAF-2017',2017,44000000000,'R17-CAF'),
('RH-CAF-2018',2018,45500000000,'R18-CAF'),
('RH-CAF-2019',2019,47000000000,'R19-CAF'),
('RH-CAF-2020',2020,45000000000,'R20-CAF'),
('RH-CAF-2021',2021,48500000000,'R21-CAF'),
('RH-CAF-2022',2022,50500000000,'R22-CAF'),
('RH-CAF-2023',2023,52000000000,'R23-CAF'),
('RH-CAF-2024',2024,54500000000,'R24-CAF'),
('RH-CAF-2025',2025,57000000000,'R25-CAF');

/* BANANES (2019..2025 seulement) */
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-BAN-2019',2019,18000000000,'R19-BAN'),
('RH-BAN-2020',2020,16500000000,'R20-BAN'),
('RH-BAN-2021',2021,19000000000,'R21-BAN'),
('RH-BAN-2022',2022,20500000000,'R22-BAN'),
('RH-BAN-2023',2023,21500000000,'R23-BAN'),
('RH-BAN-2024',2024,23000000000,'R24-BAN'),
('RH-BAN-2025',2025,24500000000,'R25-BAN');

/* PETROLE (2018..2025 seulement) */
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-PET-2018',2018,60000000000,'R18-PET'),
('RH-PET-2019',2019,65000000000,'R19-PET'),
('RH-PET-2020',2020,42000000000,'R20-PET'),
('RH-PET-2021',2021,70000000000,'R21-PET'),
('RH-PET-2022',2022,82000000000,'R22-PET'),
('RH-PET-2023',2023,78000000000,'R23-PET'),
('RH-PET-2024',2024,83000000000,'R24-PET'),
('RH-PET-2025',2025,88000000000,'R25-PET');

/* OR (2017..2025 seulement) */
INSERT INTO RECETTE_HISTORIQUE (id, annee, montant, id_rubrique) VALUES
('RH-OR-2017',2017,25000000000,'R17-OR'),
('RH-OR-2018',2018,27000000000,'R18-OR'),
('RH-OR-2019',2019,29000000000,'R19-OR'),
('RH-OR-2020',2020,31000000000,'R20-OR'),
('RH-OR-2021',2021,33000000000,'R21-OR'),
('RH-OR-2022',2022,36000000000,'R22-OR'),
('RH-OR-2023',2023,34000000000,'R23-OR'),
('RH-OR-2024',2024,38000000000,'R24-OR'),
('RH-OR-2025',2025,41000000000,'R25-OR');

/* =========================================================
   9) HISTORIQUE FACTEURS 10 ANS (2016..2025) réaliste
   NOTE : on stocke les valeurs sur les facteurs "références" :
   - CACAO => F-CAC-*
   - CAFE  => F-CAF-*
   - BAN   => F-BAN-* (à partir 2019)
   - PET   => F-PET-* (à partir 2018)
   - OR    => F-OR-*  (à partir 2017)
   ========================================================= */

/* CACAO : PLUV mm, PRIX USD/T, PROD tonnes */
INSERT INTO FACTEUR_VALEUR (id, annee, valeur, id_facteur) VALUES
('FV-CAC-PLUV-2016',2016,1100,'F-CAC-PLUV'),
('FV-CAC-PLUV-2017',2017,1120,'F-CAC-PLUV'),
('FV-CAC-PLUV-2018',2018,1080,'F-CAC-PLUV'),
('FV-CAC-PLUV-2019',2019,1150,'F-CAC-PLUV'),
('FV-CAC-PLUV-2020',2020,1020,'F-CAC-PLUV'),
('FV-CAC-PLUV-2021',2021,1180,'F-CAC-PLUV'),
('FV-CAC-PLUV-2022',2022,1210,'F-CAC-PLUV'),
('FV-CAC-PLUV-2023',2023,1190,'F-CAC-PLUV'),
('FV-CAC-PLUV-2024',2024,1230,'F-CAC-PLUV'),
('FV-CAC-PLUV-2025',2025,1250,'F-CAC-PLUV'),

('FV-CAC-PRIX-2016',2016,2800,'F-CAC-PRIX'),
('FV-CAC-PRIX-2017',2017,2900,'F-CAC-PRIX'),
('FV-CAC-PRIX-2018',2018,2750,'F-CAC-PRIX'),
('FV-CAC-PRIX-2019',2019,3000,'F-CAC-PRIX'),
('FV-CAC-PRIX-2020',2020,2500,'F-CAC-PRIX'),
('FV-CAC-PRIX-2021',2021,2650,'F-CAC-PRIX'),
('FV-CAC-PRIX-2022',2022,2850,'F-CAC-PRIX'),
('FV-CAC-PRIX-2023',2023,3100,'F-CAC-PRIX'),
('FV-CAC-PRIX-2024',2024,3400,'F-CAC-PRIX'),
('FV-CAC-PRIX-2025',2025,3600,'F-CAC-PRIX'),

('FV-CAC-PROD-2016',2016,1650000,'F-CAC-PROD'),
('FV-CAC-PROD-2017',2017,1700000,'F-CAC-PROD'),
('FV-CAC-PROD-2018',2018,1680000,'F-CAC-PROD'),
('FV-CAC-PROD-2019',2019,1750000,'F-CAC-PROD'),
('FV-CAC-PROD-2020',2020,1600000,'F-CAC-PROD'),
('FV-CAC-PROD-2021',2021,1780000,'F-CAC-PROD'),
('FV-CAC-PROD-2022',2022,1820000,'F-CAC-PROD'),
('FV-CAC-PROD-2023',2023,1800000,'F-CAC-PROD'),
('FV-CAC-PROD-2024',2024,1850000,'F-CAC-PROD'),
('FV-CAC-PROD-2025',2025,1900000,'F-CAC-PROD');

/* CAFE : PLUV mm, PRIX USD/T */
INSERT INTO FACTEUR_VALEUR (id, annee, valeur, id_facteur) VALUES
('FV-CAF-PLUV-2016',2016,980,'F-CAF-PLUV'),
('FV-CAF-PLUV-2017',2017,995,'F-CAF-PLUV'),
('FV-CAF-PLUV-2018',2018,970,'F-CAF-PLUV'),
('FV-CAF-PLUV-2019',2019,1010,'F-CAF-PLUV'),
('FV-CAF-PLUV-2020',2020,940,'F-CAF-PLUV'),
('FV-CAF-PLUV-2021',2021,1030,'F-CAF-PLUV'),
('FV-CAF-PLUV-2022',2022,1050,'F-CAF-PLUV'),
('FV-CAF-PLUV-2023',2023,1040,'F-CAF-PLUV'),
('FV-CAF-PLUV-2024',2024,1070,'F-CAF-PLUV'),
('FV-CAF-PLUV-2025',2025,1085,'F-CAF-PLUV'),

('FV-CAF-PRIX-2016',2016,1800,'F-CAF-PRIX'),
('FV-CAF-PRIX-2017',2017,1750,'F-CAF-PRIX'),
('FV-CAF-PRIX-2018',2018,1900,'F-CAF-PRIX'),
('FV-CAF-PRIX-2019',2019,1950,'F-CAF-PRIX'),
('FV-CAF-PRIX-2020',2020,1700,'F-CAF-PRIX'),
('FV-CAF-PRIX-2021',2021,1850,'F-CAF-PRIX'),
('FV-CAF-PRIX-2022',2022,2100,'F-CAF-PRIX'),
('FV-CAF-PRIX-2023',2023,2050,'F-CAF-PRIX'),
('FV-CAF-PRIX-2024',2024,2200,'F-CAF-PRIX'),
('FV-CAF-PRIX-2025',2025,2300,'F-CAF-PRIX');

/* BANANES : (à partir 2019) PLUV mm, PROD tonnes */
INSERT INTO FACTEUR_VALEUR (id, annee, valeur, id_facteur) VALUES
('FV-BAN-PLUV-2019',2019,1200,'F-BAN-PLUV'),
('FV-BAN-PLUV-2020',2020,1100,'F-BAN-PLUV'),
('FV-BAN-PLUV-2021',2021,1250,'F-BAN-PLUV'),
('FV-BAN-PLUV-2022',2022,1270,'F-BAN-PLUV'),
('FV-BAN-PLUV-2023',2023,1260,'F-BAN-PLUV'),
('FV-BAN-PLUV-2024',2024,1290,'F-BAN-PLUV'),
('FV-BAN-PLUV-2025',2025,1310,'F-BAN-PLUV'),

('FV-BAN-PROD-2019',2019,420000,'F-BAN-PROD'),
('FV-BAN-PROD-2020',2020,390000,'F-BAN-PROD'),
('FV-BAN-PROD-2021',2021,440000,'F-BAN-PROD'),
('FV-BAN-PROD-2022',2022,460000,'F-BAN-PROD'),
('FV-BAN-PROD-2023',2023,455000,'F-BAN-PROD'),
('FV-BAN-PROD-2024',2024,480000,'F-BAN-PROD'),
('FV-BAN-PROD-2025',2025,500000,'F-BAN-PROD');

/* PETROLE : (à partir 2018) BRENT USD/baril, PROD barils */
INSERT INTO FACTEUR_VALEUR (id, annee, valeur, id_facteur) VALUES
('FV-PET-BRENT-2018',2018,71,'F-PET-BRENT'),
('FV-PET-BRENT-2019',2019,64,'F-PET-BRENT'),
('FV-PET-BRENT-2020',2020,41,'F-PET-BRENT'),
('FV-PET-BRENT-2021',2021,70,'F-PET-BRENT'),
('FV-PET-BRENT-2022',2022,99,'F-PET-BRENT'),
('FV-PET-BRENT-2023',2023,82,'F-PET-BRENT'),
('FV-PET-BRENT-2024',2024,84,'F-PET-BRENT'),
('FV-PET-BRENT-2025',2025,86,'F-PET-BRENT'),

('FV-PET-PROD-2018',2018,12000000,'F-PET-PROD'),
('FV-PET-PROD-2019',2019,12500000,'F-PET-PROD'),
('FV-PET-PROD-2020',2020,11000000,'F-PET-PROD'),
('FV-PET-PROD-2021',2021,13000000,'F-PET-PROD'),
('FV-PET-PROD-2022',2022,13500000,'F-PET-PROD'),
('FV-PET-PROD-2023',2023,13200000,'F-PET-PROD'),
('FV-PET-PROD-2024',2024,13800000,'F-PET-PROD'),
('FV-PET-PROD-2025',2025,14200000,'F-PET-PROD');

/* OR : (à partir 2017) COURS USD/oz, PROD kg */
INSERT INTO FACTEUR_VALEUR (id, annee, valeur, id_facteur) VALUES
('FV-OR-COURS-2017',2017,1257,'F-OR-COURS'),
('FV-OR-COURS-2018',2018,1269,'F-OR-COURS'),
('FV-OR-COURS-2019',2019,1393,'F-OR-COURS'),
('FV-OR-COURS-2020',2020,1769,'F-OR-COURS'),
('FV-OR-COURS-2021',2021,1799,'F-OR-COURS'),
('FV-OR-COURS-2022',2022,1801,'F-OR-COURS'),
('FV-OR-COURS-2023',2023,1940,'F-OR-COURS'),
('FV-OR-COURS-2024',2024,2050,'F-OR-COURS'),
('FV-OR-COURS-2025',2025,2100,'F-OR-COURS'),

('FV-OR-PROD-2017',2017,32000,'F-OR-PROD'),
('FV-OR-PROD-2018',2018,33500,'F-OR-PROD'),
('FV-OR-PROD-2019',2019,35000,'F-OR-PROD'),
('FV-OR-PROD-2020',2020,36000,'F-OR-PROD'),
('FV-OR-PROD-2021',2021,37500,'F-OR-PROD'),
('FV-OR-PROD-2022',2022,39000,'F-OR-PROD'),
('FV-OR-PROD-2023',2023,38500,'F-OR-PROD'),
('FV-OR-PROD-2024',2024,40500,'F-OR-PROD'),
('FV-OR-PROD-2025',2025,42000,'F-OR-PROD');

/* =========================================================
   FIN
   ========================================================= */

