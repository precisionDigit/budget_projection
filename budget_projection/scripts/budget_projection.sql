-- Adminer 4.8.1 MySQL 8.0.42 dump

SET NAMES utf8;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `CADRAGE`;
CREATE TABLE `CADRAGE` (
  `id` varchar(36) NOT NULL,
  `code` varchar(10) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `id_exercice` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK5e6ex3q1fcvdr9x3ag7r6nsgs` (`id_exercice`),
  CONSTRAINT `FK5e6ex3q1fcvdr9x3ag7r6nsgs` FOREIGN KEY (`id_exercice`) REFERENCES `EXERCICE_BUDGETAIRE` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `EXERCICE_BUDGETAIRE`;
CREATE TABLE `EXERCICE_BUDGETAIRE` (
  `id` varchar(36) NOT NULL,
  `code` varchar(10) NOT NULL,
  `libelle` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `FACTEUR`;
CREATE TABLE `FACTEUR` (
  `id` varchar(36) NOT NULL,
  `code` varchar(10) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `unite_de_mesure` varchar(255) NOT NULL,
  `id_rubrique` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKiqtw50bl80j9br5qdg7rcgltc` (`id_rubrique`),
  CONSTRAINT `FKiqtw50bl80j9br5qdg7rcgltc` FOREIGN KEY (`id_rubrique`) REFERENCES `RUBRIQUE` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `FACTEUR_VALEUR`;
CREATE TABLE `FACTEUR_VALEUR` (
  `id` varchar(36) NOT NULL,
  `annee` int NOT NULL,
  `valeur` decimal(50,0) NOT NULL,
  `id_facteur` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_fv_facteur` (`id_facteur`),
  CONSTRAINT `fk_fv_facteur` FOREIGN KEY (`id_facteur`) REFERENCES `FACTEUR` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `HYPOTHESE`;
CREATE TABLE `HYPOTHESE` (
  `id` varchar(36) NOT NULL,
  `ecart` decimal(50,0) DEFAULT NULL,
  `index_année` int NOT NULL,
  `statut` varchar(255) NOT NULL,
  `valeur_projetee` decimal(50,0) NOT NULL,
  `valeur_projetee_saisie` decimal(50,0) DEFAULT NULL,
  `valeur_realisee` decimal(50,0) DEFAULT NULL,
  `id_rubrique` varchar(36) NOT NULL,
  `observations` varchar(500) DEFAULT NULL,
  `fiabilite` double DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK24lr6nn2fku9k965kll2uxo7p` (`id_rubrique`),
  CONSTRAINT `FK24lr6nn2fku9k965kll2uxo7p` FOREIGN KEY (`id_rubrique`) REFERENCES `RUBRIQUE` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `RECETTE_HISTORIQUE`;
CREATE TABLE `RECETTE_HISTORIQUE` (
  `id` varchar(36) NOT NULL,
  `annee` int NOT NULL,
  `montant` decimal(50,0) NOT NULL,
  `id_rubrique` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rh_rubrique` (`id_rubrique`),
  CONSTRAINT `fk_rh_rubrique` FOREIGN KEY (`id_rubrique`) REFERENCES `RUBRIQUE` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `REGIE`;
CREATE TABLE `REGIE` (
  `id` varchar(36) NOT NULL,
  `code` varchar(10) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `RUBRIQUE`;
CREATE TABLE `RUBRIQUE` (
  `id` varchar(36) NOT NULL,
  `code` varchar(10) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  `id_cadrage` varchar(36) NOT NULL,
  `parent` varchar(36) DEFAULT NULL,
  `id_regie` varchar(36) NOT NULL,
  `id_type_rubrique` varchar(36) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKd52x0d4mflyciqqiptjsqg93h` (`id_cadrage`),
  KEY `FKt45higvuoe3mprqvorlimy73x` (`parent`),
  KEY `FKcvx4f6nisww3qvxp1qmbrjxbg` (`id_regie`),
  KEY `FKg1mvmg1s301q2y7dtxmbrny4v` (`id_type_rubrique`),
  CONSTRAINT `FKcvx4f6nisww3qvxp1qmbrjxbg` FOREIGN KEY (`id_regie`) REFERENCES `REGIE` (`id`),
  CONSTRAINT `FKd52x0d4mflyciqqiptjsqg93h` FOREIGN KEY (`id_cadrage`) REFERENCES `CADRAGE` (`id`),
  CONSTRAINT `FKg1mvmg1s301q2y7dtxmbrny4v` FOREIGN KEY (`id_type_rubrique`) REFERENCES `TYPE_RUBRIQUE` (`id`),
  CONSTRAINT `FKt45higvuoe3mprqvorlimy73x` FOREIGN KEY (`parent`) REFERENCES `RUBRIQUE` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `TYPE_RUBRIQUE`;
CREATE TABLE `TYPE_RUBRIQUE` (
  `id` varchar(36) NOT NULL,
  `code` varchar(36) NOT NULL,
  `libelle` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- 2026-02-07 02:41:55
