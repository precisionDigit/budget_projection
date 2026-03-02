export interface Rubrique {
  id: string;
  code: string;
  libelle: string;
  parent?: string | null;
  id_cadrage: string;
  id_type_rubrique: string;
  id_regie: string;
}
