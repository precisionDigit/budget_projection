export class RubriqueService {
    getRubriques() {
        return Promise.resolve([
            {
                id: crypto.randomUUID(),
                code: 'TX001',
                libelle: 'Taxe sur les entreprises',
                parent: null,
                id_cadrage: 'CAD-2025',
                id_type_rubrique: 'TYPE-RECETTE',
                id_regie: 'REG-DGI'
            },
            {
                id: crypto.randomUUID(),
                code: 'SB001',
                libelle: 'Subvention de l’État',
                parent: null,
                id_cadrage: 'CAD-2025',
                id_type_rubrique: 'TYPE-RECETTE',
                id_regie: 'REG-TRESOR'
            }
        ]);
    }
}
