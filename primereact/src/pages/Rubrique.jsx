import { useEffect, useRef, useState } from 'react';
import api from '../services/api';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { Toolbar } from 'primereact/toolbar';

const emptyRubrique = {
  id: null,
  code: '',
  libelle: '',
};

export default function Rubrique() {
  const [rubriques, setRubriques] = useState([]);
  const [rubrique, setRubrique] = useState(emptyRubrique);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toast = useRef(null);

  useEffect(() => {
    loadRubriques();
  }, []);

  const loadRubriques = async () => {
    const res = await api.get('/rubriques');
    setRubriques(res.data);
  };

  const openNew = () => {
    setRubrique(emptyRubrique);
    setSubmitted(false);
    setDialogVisible(true);
  };

  const hideDialog = () => {
    setDialogVisible(false);
    setSubmitted(false);
  };

  const saveRubrique = async () => {
    setSubmitted(true);

    if (!rubrique.code || !rubrique.libelle) return;

    if (rubrique.id) {
      await api.put(`/rubriques/${rubrique.id}`, rubrique);
      toast.current.show({ severity: 'success', summary: 'Succès', detail: 'Rubrique modifiée' });
    } else {
      await api.post('/rubriques', rubrique);
      toast.current.show({ severity: 'success', summary: 'Succès', detail: 'Rubrique créée' });
    }

    setDialogVisible(false);
    loadRubriques();
  };

  const editRubrique = (rowData) => {
    setRubrique({ ...rowData });
    setDialogVisible(true);
  };

  const deleteRubrique = async (rowData) => {
    await api.delete(`/rubriques/${rowData.id}`);
    toast.current.show({ severity: 'success', summary: 'Supprimé', detail: 'Rubrique supprimée' });
    loadRubriques();
  };

  const leftToolbarTemplate = () => (
    <Button label="Ajouter" icon="pi pi-plus" severity="success" onClick={openNew} />
  );

  const actionBodyTemplate = (rowData) => (
    <>
      <Button icon="pi pi-pencil" rounded outlined className="mr-2"
        onClick={() => editRubrique(rowData)} />
      <Button icon="pi pi-trash" rounded outlined severity="danger"
        onClick={() => deleteRubrique(rowData)} />
    </>
  );

  const dialogFooter = (
    <>
      <Button label="Annuler" icon="pi pi-times" outlined onClick={hideDialog} />
      <Button label="Enregistrer" icon="pi pi-check" onClick={saveRubrique} />
    </>
  );

  return (
    <div className="p-4">
      <Toast ref={toast} />

      <h2 className="mb-4">Gestion des Rubriques</h2>

      <Toolbar className="mb-4" left={leftToolbarTemplate} />

      <DataTable value={rubriques} paginator rows={10} dataKey="id"
        emptyMessage="Aucune rubrique trouvée">
        <Column field="code" header="Code" />
        <Column field="libelle" header="Libellé" />
        <Column body={actionBodyTemplate} header="Actions" style={{ width: '10rem' }} />
      </DataTable>

      <Dialog visible={dialogVisible} style={{ width: '450px' }}
        header="Rubrique" modal footer={dialogFooter} onHide={hideDialog}>

        <div className="field mb-3">
          <label>Code</label>
          <InputText value={rubrique.code}
            onChange={(e) => setRubrique({ ...rubrique, code: e.target.value })}
            className={submitted && !rubrique.code ? 'p-invalid' : ''} />
        </div>

        <div className="field">
          <label>Libellé</label>
          <InputText value={rubrique.libelle}
            onChange={(e) => setRubrique({ ...rubrique, libelle: e.target.value })}
            className={submitted && !rubrique.libelle ? 'p-invalid' : ''} />
        </div>
      </Dialog>
    </div>
  );
}
