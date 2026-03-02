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
