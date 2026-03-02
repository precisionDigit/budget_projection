import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import api from '../service/api';
import { useLanguage } from '../context/LanguageContext';
import { exportToExcel } from '../service/ExcelExportService';

interface BaseEntity {
  id: string;
  code: string;
  libelle: string;
}

interface Rubrique {
  id?: string;
  code: string;
  libelle: string;
  parent: Rubrique | null;
  cadrage: BaseEntity | null;
  typeRubrique: BaseEntity | null;
  regie: BaseEntity | null;
}

export default function RubriquePage() {
  const emptyItem: Rubrique = { code: '', libelle: '', parent: null, cadrage: null, typeRubrique: null, regie: null };
  const [items, setItems] = useState<Rubrique[]>([]);
  const [cadrages, setCadrages] = useState<BaseEntity[]>([]);
  const [typesRubrique, setTypesRubrique] = useState<BaseEntity[]>([]);
  const [regies, setRegies] = useState<BaseEntity[]>([]);
  const [visible, setVisible] = useState(false);
  const [item, setItem] = useState<Rubrique>(emptyItem);

  // IDs sélectionnés pour les dropdowns
  const [selectedCadrageId, setSelectedCadrageId] = useState<string | null>(null);
  const [selectedTypeRubriqueId, setSelectedTypeRubriqueId] = useState<string | null>(null);
  const [selectedRegieId, setSelectedRegieId] = useState<string | null>(null);
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [globalFilter, setGlobalFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const toast = useRef<Toast>(null);
    const { t } = useLanguage();

  useEffect(() => {
    loadData();
    loadRelatedData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/regie/param/rubriques');
      setItems(response.data);
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedData = async () => {
    try {
      const [cadragesRes, typesRes, regiesRes] = await Promise.all([
        api.get('/admin/cadrages'),
        api.get('/admin/types-rubriques'),
        api.get('/admin/regies')
      ]);
      setCadrages(cadragesRes.data);
      setTypesRubrique(typesRes.data);
      setRegies(regiesRes.data);
    } catch (error) {
      console.error('Erreur chargement données liées:', error);
    }
  };

  const openNew = () => {
    setItem(emptyItem);
    setSelectedCadrageId(null);
    setSelectedTypeRubriqueId(null);
    setSelectedRegieId(null);
    setSelectedParentId(null);
    setSubmitted(false);
    setVisible(true);
  };

  const hideDialog = () => { setSubmitted(false); setVisible(false); };

  const saveItem = async () => {
    setSubmitted(true);
    if (item.code.trim() && item.libelle.trim() && selectedCadrageId && selectedTypeRubriqueId && selectedRegieId) {
      try {
        const payload = {
          code: item.code,
          libelle: item.libelle,
          cadrageId: selectedCadrageId,
          typeRubriqueId: selectedTypeRubriqueId,
          regieId: selectedRegieId,
          parentId: selectedParentId || null
        };

        if (item.id) {
          await api.put(`/regie/param/rubriques/${item.id}`, payload);
          toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineUpdated'), life: 3000 });
        } else {
          await api.post('/regie/param/rubriques', payload);
          toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineCreated'), life: 3000 });
        }
        setVisible(false);
        setItem(emptyItem);
        setSelectedCadrageId(null);
        setSelectedTypeRubriqueId(null);
        setSelectedRegieId(null);
        setSelectedParentId(null);
        loadData();
      } catch (error: any) {
        const msg = error?.response?.data?.message || 'Erreur lors de la sauvegarde';
        toast.current?.show({ severity: 'error', summary: t('error'), detail: msg, life: 4000 });
      }
    }
  };

  const editItem = (rowData: Rubrique) => {
    setItem({ ...rowData });
    setSelectedCadrageId(rowData.cadrage?.id || null);
    setSelectedTypeRubriqueId(rowData.typeRubrique?.id || null);
    setSelectedRegieId(rowData.regie?.id || null);
    setSelectedParentId(rowData.parent?.id || null);
    setVisible(true);
  };

  const confirmDelete = (rowData: Rubrique) => {
    confirmDialog({
      message: `${t('deleteConfirmGeneric')} "${rowData.libelle}" ?`,
      header: t('confirmation'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: t('yes'),
      rejectLabel: t('no'),
      acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await api.delete(`/regie/param/rubriques/${rowData.id}`);
          toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineDeleted'), life: 3000 });
          loadData();
        } catch (error) {
          toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
        }
      }
    });
  };

  // Templates pour afficher les libellés
  const cadrageBodyTemplate = (rowData: Rubrique) => rowData.cadrage?.libelle || '-';
  const typeRubriqueBodyTemplate = (rowData: Rubrique) => rowData.typeRubrique?.libelle || '-';
  const regieBodyTemplate = (rowData: Rubrique) => rowData.regie?.libelle || '-';
  const parentBodyTemplate = (rowData: Rubrique) => rowData.parent?.libelle || '-';

  const actionBodyTemplate = (rowData: Rubrique) => (
    <div className="flex gap-2">
      <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
      <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
    </div>
  );

  const exportColumns = [
    { field: 'code', header: 'Code' },
    { field: 'libelle', header: t('libelleColumn') },
    { field: 'cadrage', header: 'Cadrage' },
    { field: 'type', header: 'Type' },
    { field: 'regie', header: 'Régie' }
  ];

  const handleExport = () => {
    const exportData = items.map(item => ({
      ...item,
      cadrage: item.cadrage?.libelle || '',
      type: item.typeRubrique?.libelle || '',
      regie: item.regie?.libelle || ''
    }));
    exportToExcel(exportData, exportColumns, 'rubriques');
    toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
  };

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h2 className="m-0 text-2xl"><i className="pi pi-list mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuBudgetLine')}</h2>
      <div className="flex gap-3 align-items-center">
        <div className="p-inputgroup" style={{ maxWidth: '300px' }}>
          <span className="p-inputgroup-addon">
            <i className="pi pi-search" />
          </span>
          <InputText value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} placeholder={t('searchPlaceholder')} />
        </div>
        <Button label="Export" icon="pi pi-file-excel" severity="help" onClick={handleExport} />
        <Button label={t('new')} icon="pi pi-plus" severity="success" onClick={openNew} />
      </div>
    </div>
  );

  return (
    <div className="p-4">
      <Toast ref={toast} />
      <ConfirmDialog />
      <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['id', 'code', 'libelle', 'cadrage.libelle', 'typeRubrique.libelle', 'regie.libelle', 'parent.libelle']} header={header} emptyMessage="Aucune rubrique trouvée." className="p-datatable-striped" rowHover stripedRows>
        <Column field="id" header="ID" sortable style={{ minWidth: '5rem' }} />
        <Column field="code" header={t('code')} sortable style={{ minWidth: '8rem' }} />
        <Column field="libelle" header={t('libelleColumn')} sortable style={{ minWidth: '14rem' }} />
        <Column header={t('framework')} body={cadrageBodyTemplate} sortable style={{ minWidth: '10rem' }} />
        <Column header={t('type')} body={typeRubriqueBodyTemplate} sortable style={{ minWidth: '10rem' }} />
        <Column header="Régie" body={regieBodyTemplate} sortable style={{ minWidth: '10rem' }} />
        <Column header="Parent" body={parentBodyTemplate} sortable style={{ minWidth: '10rem' }} />
        <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '8rem' }} />
      </DataTable>
      <Dialog visible={visible} style={{ width: '700px' }} header={t('detailsBudgetLine')} modal className="p-fluid" onHide={hideDialog}>
        <div className="grid">
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">Code</label>
              <InputText value={item.code} onChange={(e) => setItem({ ...item, code: e.target.value })} required autoFocus maxLength={20} className={submitted && !item.code ? 'p-invalid' : ''} />
              {submitted && !item.code && <small className="p-error">Le code est requis.</small>}
            </div>
          </div>
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">{t('libelleFormLabel')}</label>
              <InputText value={item.libelle} onChange={(e) => setItem({ ...item, libelle: e.target.value })} required className={submitted && !item.libelle ? 'p-invalid' : ''} />
              {submitted && !item.libelle && <small className="p-error">{t('libelleRequired')}</small>}
            </div>
          </div>
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">{t('framework')}</label>
              <Dropdown
                value={selectedCadrageId}
                onChange={(e) => setSelectedCadrageId(e.value)}
                options={cadrages}
                optionLabel="libelle"
                optionValue="id"
                placeholder="Sélectionner un cadrage"
                className={submitted && !selectedCadrageId ? 'p-invalid' : ''}
                filter
                showClear
              />
              {submitted && !selectedCadrageId && <small className="p-error">Le cadrage est requis.</small>}
            </div>
          </div>
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">Type de Rubrique</label>
              <Dropdown
                value={selectedTypeRubriqueId}
                onChange={(e) => setSelectedTypeRubriqueId(e.value)}
                options={typesRubrique}
                optionLabel="libelle"
                optionValue="id"
                placeholder="Sélectionner un type"
                className={submitted && !selectedTypeRubriqueId ? 'p-invalid' : ''}
                filter
                showClear
              />
              {submitted && !selectedTypeRubriqueId && <small className="p-error">Le type est requis.</small>}
            </div>
          </div>
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">Régie</label>
              <Dropdown
                value={selectedRegieId}
                onChange={(e) => setSelectedRegieId(e.value)}
                options={regies}
                optionLabel="libelle"
                optionValue="id"
                placeholder="Sélectionner une régie"
                className={submitted && !selectedRegieId ? 'p-invalid' : ''}
                filter
                showClear
              />
              {submitted && !selectedRegieId && <small className="p-error">La régie est requise.</small>}
            </div>
          </div>
          <div className="col-6">
            <div className="field mb-4">
              <label className="font-bold block mb-2">Rubrique Parent</label>
              <Dropdown
                value={selectedParentId}
                onChange={(e) => setSelectedParentId(e.value)}
                options={items.filter(i => i.id !== item.id)}
                optionLabel="libelle"
                optionValue="id"
                placeholder="Sélectionner un parent"
                filter
                showClear
              />
            </div>
          </div>
        </div>
        <div className="flex justify-content-end gap-2 mt-5">
          <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
          <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
        </div>
      </Dialog>
    </div>
  );
}
