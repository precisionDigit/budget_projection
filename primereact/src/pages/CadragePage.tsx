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

interface ExerciceBudgetaire {
    id: string;
    code: string;
    libelle: string;
}

interface Cadrage {
    id?: string;
    code: string;
    libelle: string;
    exercice: ExerciceBudgetaire | null;
}

export default function CadragePage() {
    const emptyItem: Cadrage = { code: '', libelle: '', exercice: null };
    const [items, setItems] = useState<Cadrage[]>([]);
    const [exercices, setExercices] = useState<ExerciceBudgetaire[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<Cadrage>(emptyItem);
    const [selectedExerciceId, setSelectedExerciceId] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    useEffect(() => {
        loadData();
        loadExercices();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/cadrages');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const loadExercices = async () => {
        try {
            const response = await api.get('/admin/exercices');
            setExercices(response.data);
        } catch (error) {
            console.error('Erreur chargement exercices:', error);
        }
    };

    const openNew = () => {
        setItem(emptyItem);
        setSelectedExerciceId(null);
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => {
        setSubmitted(false);
        setVisible(false);
    };

    const saveItem = async () => {
        setSubmitted(true);
        if (item.code.trim() && item.libelle.trim() && selectedExerciceId) {
            try {
                const payload = {
                    ...item,
                    exercice: { id: selectedExerciceId }
                };
                if (item.id) {
                    await api.put(`/admin/cadrages/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('frameworkUpdatedCrud'), life: 3000 });
                } else {
                    await api.post('/admin/cadrages', payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('frameworkCreated'), life: 3000 });
                }
                setVisible(false);
                setItem(emptyItem);
                setSelectedExerciceId(null);
                loadData();
            } catch (error: any) {
                const msg = error?.response?.data?.message || 'Erreur lors de la sauvegarde';
                toast.current?.show({ severity: 'error', summary: t('error'), detail: msg, life: 4000 });
            }
        }
    };

    const editItem = (rowData: Cadrage) => {
        setItem({ ...rowData });
        setSelectedExerciceId(rowData.exercice?.id || null);
        setVisible(true);
    };

    const confirmDelete = (rowData: Cadrage) => {
        confirmDialog({
            message: `Êtes-vous sûr de vouloir supprimer "${rowData.libelle}" ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/admin/cadrages/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('frameworkDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const exerciceBodyTemplate = (rowData: Cadrage) => {
        return rowData.exercice?.libelle || '-';
    };

    const actionBodyTemplate = (rowData: Cadrage) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'code', header: 'Code' },
        { field: 'libelle', header: 'Libellé' },
        { field: 'exercice', header: 'Exercice' }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            ...item,
            exercice: item.exercice?.libelle || ''
        }));
        exportToExcel(exportData, exportColumns, 'cadrages');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-compass mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuFramework')}</h2>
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['id', 'code', 'libelle', 'exercice.libelle', 'statut', 'horizon']} header={header} emptyMessage="Aucun cadrage trouvé." className="p-datatable-striped" rowHover stripedRows>
                <Column field="id" header="ID" sortable style={{ minWidth: '6rem' }} />
                <Column field="code" header={t('code')} sortable style={{ minWidth: '10rem' }} />
                <Column field="libelle" header={t('libelleColumn')} sortable style={{ minWidth: '16rem' }} />
                <Column header={t('fiscalYear')} body={exerciceBodyTemplate} sortable style={{ minWidth: '10rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '10rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '32rem' }} header={t('detailsFramework')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Code</label>
                    <InputText value={item.code} onChange={(e) => setItem({ ...item, code: e.target.value })} required autoFocus maxLength={20} className={submitted && !item.code ? 'p-invalid' : ''} />
                    {submitted && !item.code && <small className="p-error">Le code est requis.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('libelleFormLabel')}</label>
                    <InputText value={item.libelle} onChange={(e) => setItem({ ...item, libelle: e.target.value })} required maxLength={100} className={submitted && !item.libelle ? 'p-invalid' : ''} />
                    {submitted && !item.libelle && <small className="p-error">Le libellé est requis.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Exercice Budgétaire</label>
                    <Dropdown
                        value={selectedExerciceId}
                        onChange={(e) => setSelectedExerciceId(e.value)}
                        options={exercices}
                        optionLabel="libelle"
                        optionValue="id"
                        placeholder="Sélectionner un exercice"
                        className={submitted && !selectedExerciceId ? 'p-invalid' : ''}
                        filter
                        showClear
                    />
                    {submitted && !selectedExerciceId && <small className="p-error">L'exercice est requis.</small>}
                </div>
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
                    <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
                </div>
            </Dialog>
        </div>
    );
}

