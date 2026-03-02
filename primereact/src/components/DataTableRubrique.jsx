import React, { useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toolbar } from 'primereact/toolbar';
import { Toast } from 'primereact/toast';
import { classNames } from 'primereact/utils';
import { RubriqueService } from '../service/RubriqueService';

const DataTableRubrique = () => {

    const emptyRubrique = {
        id: null,
        code: '',
        libelle: '',
        parent: null,
        id_cadrage: '',
        id_type_rubrique: '',
        id_regie: ''
    };

    const [rubriques, setRubriques] = useState([]);
    const [rubriqueDialog, setRubriqueDialog] = useState(false);
    const [deleteRubriqueDialog, setDeleteRubriqueDialog] = useState(false);
    const [selectedRubriques, setSelectedRubriques] = useState(null);
    const [rubrique, setRubrique] = useState(emptyRubrique);
    const [submitted, setSubmitted] = useState(false);

    const toast = useRef(null);
    const dt = useRef(null);
    const rubriqueService = new RubriqueService();

    useEffect(() => {
        rubriqueService.getRubriques().then(data => setRubriques(data));
    }, []);

    const openNew = () => {
        setRubrique(emptyRubrique);
        setSubmitted(false);
        setRubriqueDialog(true);
    };

    const hideDialog = () => {
        setRubriqueDialog(false);
        setSubmitted(false);
    };

    const saveRubrique = () => {
        setSubmitted(true);

        if (rubrique.code.trim() && rubrique.libelle.trim()) {
            let _rubriques = [...rubriques];
            let _rubrique = { ...rubrique };

            if (_rubrique.id) {
                const index = _rubriques.findIndex(r => r.id === _rubrique.id);
                _rubriques[index] = _rubrique;
                toast.current.show({
                    severity: 'success',
                    summary: 'Succès',
                    detail: 'Rubrique mise à jour',
                    life: 3000
                });
            } else {
                _rubrique.id = crypto.randomUUID(); // UUID AUTO
                _rubriques.push(_rubrique);
                toast.current.show({
                    severity: 'success',
                    summary: 'Succès',
                    detail: 'Rubrique créée',
                    life: 3000
                });
            }

            setRubriques(_rubriques);
            setRubriqueDialog(false);
            setRubrique(emptyRubrique);
        }
    };

    const editRubrique = (rubrique) => {
        setRubrique({ ...rubrique });
        setRubriqueDialog(true);
    };

    const confirmDeleteRubrique = (rubrique) => {
        setRubrique(rubrique);
        setDeleteRubriqueDialog(true);
    };

    const deleteRubrique = () => {
        let _rubriques = rubriques.filter(r => r.id !== rubrique.id);
        setRubriques(_rubriques);
        setDeleteRubriqueDialog(false);
        setRubrique(emptyRubrique);
        toast.current.show({
            severity: 'success',
            summary: 'Succès',
            detail: 'Rubrique supprimée',
            life: 3000
        });
    };

    const onInputChange = (e, name) => {
        const val = e.target.value || '';
        let _rubrique = { ...rubrique };
        _rubrique[name] = val;
        setRubrique(_rubrique);
    };

    const leftToolbarTemplate = () => (
        <React.Fragment>
            <Button label="Nouvelle Rubrique" icon="pi pi-plus"
                className="p-button-success p-mr-2" onClick={openNew} />
        </React.Fragment>
    );

    const actionBodyTemplate = (rowData) => (
        <React.Fragment>
            <Button icon="pi pi-pencil"
                className="p-button-rounded p-button-text p-button-success p-mr-2"
                onClick={() => editRubrique(rowData)} />
            <Button icon="pi pi-trash"
                className="p-button-rounded p-button-text p-button-danger"
                onClick={() => confirmDeleteRubrique(rowData)} />
        </React.Fragment>
    );

    const rubriqueDialogFooter = (
        <React.Fragment>
            <Button label="Annuler" icon="pi pi-times"
                className="p-button-text" onClick={hideDialog} />
            <Button label="Enregistrer" icon="pi pi-check"
                className="p-button-text" onClick={saveRubrique} />
        </React.Fragment>
    );

    const deleteRubriqueDialogFooter = (
        <React.Fragment>
            <Button label="Non" icon="pi pi-times"
                className="p-button-text" onClick={() => setDeleteRubriqueDialog(false)} />
            <Button label="Oui" icon="pi pi-check"
                className="p-button-text" onClick={deleteRubrique} />
        </React.Fragment>
    );

    return (
        <div className="card">
            <Toast ref={toast} />

            <Toolbar className="p-mb-4" left={leftToolbarTemplate} />

            <DataTable ref={dt} value={rubriques}
                selection={selectedRubriques}
                onSelectionChange={(e) => setSelectedRubriques(e.value)}
                dataKey="id" paginator rows={10}
                responsiveLayout="scroll">

                <Column field="code" header="Code" sortable />
                <Column field="libelle" header="Libellé" sortable />
                <Column field="id_cadrage" header="Cadrage" />
                <Column field="id_type_rubrique" header="Type Rubrique" />
                <Column field="id_regie" header="Régie" />
                <Column body={actionBodyTemplate} headerStyle={{ width: '8rem' }} />
            </DataTable>

            <Dialog visible={rubriqueDialog} style={{ width: '450px' }}
                header="Rubrique" modal footer={rubriqueDialogFooter}
                onHide={hideDialog}>

                <div className="p-field">
                    <label>Code</label>
                    <InputText value={rubrique.code}
                        onChange={(e) => onInputChange(e, 'code')}
                        className={classNames({ 'p-invalid': submitted && !rubrique.code })}
                        maxLength={10} />
                </div>

                <div className="p-field">
                    <label>Libellé</label>
                    <InputText value={rubrique.libelle}
                        onChange={(e) => onInputChange(e, 'libelle')}
                        className={classNames({ 'p-invalid': submitted && !rubrique.libelle })} />
                </div>

                <div className="p-field">
                    <label>Identifiant du Parent</label>
                    <InputTextarea value={rubrique.parent || ''}
                        onChange={(e) => onInputChange(e, 'parent')}
                        placeholder="UUID parent (optionnel)" />
                </div>

                <div className="p-field">
                    <label>ID Cadrage</label>
                    <InputText value={rubrique.id_cadrage}
                        onChange={(e) => onInputChange(e, 'id_cadrage')} />
                </div>

                <div className="p-field">
                    <label>ID Type Rubrique</label>
                    <InputText value={rubrique.id_type_rubrique}
                        onChange={(e) => onInputChange(e, 'id_type_rubrique')} />
                </div>

                <div className="p-field">
                    <label>ID Régie</label>
                    <InputText value={rubrique.id_regie}
                        onChange={(e) => onInputChange(e, 'id_regie')} />
                </div>

            </Dialog>

            <Dialog visible={deleteRubriqueDialog} style={{ width: '450px' }}
                header="Confirmation" modal footer={deleteRubriqueDialogFooter}
                onHide={() => setDeleteRubriqueDialog(false)}>
                <span>Confirmer la suppression de la rubrique ?</span>
            </Dialog>
        </div>
    );
};

export default DataTableRubrique;
