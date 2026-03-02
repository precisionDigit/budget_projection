import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import api from '../service/api';
import { useLanguage } from '../context/LanguageContext';
import { exportToExcel } from '../service/ExcelExportService';

interface ExerciceBudgetaire {
    id?: string;
    code: string;
    libelle: string;
    statut: string;
}



export default function ExerciceBudgetairePage() {
    const [items, setItems] = useState<ExerciceBudgetaire[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<ExerciceBudgetaire>({ code: '', libelle: '', statut: 'ELABORATION' });
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    const statutOptions = [
        { label: t('elaboration'), value: 'ELABORATION' },
        { label: t('closed'), value: 'CLOTURE' }
    ];

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/exercices');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const openNew = () => {
        setItem({ code: '', libelle: '', statut: 'ELABORATION' });
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => {
        setSubmitted(false);
        setVisible(false);
    };

    // Validation: libelle doit contenir uniquement des chiffres
    const isValidLibelle = (value: string) => /^\d+$/.test(value);

    const saveItem = async () => {
        setSubmitted(true);
        if (item.libelle.toString().trim() && isValidLibelle(item.libelle.toString())) {
            try {
                const payload = { ...item };
                // Auto-generate code from libelle if empty
                if (!payload.code || !payload.code.trim()) {
                    payload.code = 'EX' + payload.libelle;
                }
                if (item.id) {
                    await api.put(`/admin/exercices/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Exercice budgétaire mis à jour', life: 3000 });
                } else {
                    await api.post('/admin/exercices', payload);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Exercice budgétaire créé', life: 3000 });
                }
                setVisible(false);
                setItem({ code: '', libelle: '', statut: 'ELABORATION' });
                loadData();
            } catch (error: any) {
                const msg = error?.response?.data?.message || t('error');
                toast.current?.show({ severity: 'error', summary: t('error'), detail: msg, life: 4000 });
            }
        }
    };

    const editItem = (rowData: ExerciceBudgetaire) => {
        setItem({ ...rowData });
        setVisible(true);
    };

    const confirmDelete = (rowData: ExerciceBudgetaire) => {
        confirmDialog({
            message: `Êtes-vous sûr de vouloir supprimer l'exercice "${rowData.libelle}" ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/admin/exercices/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Exercice budgétaire supprimé', life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const statutBodyTemplate = (rowData: ExerciceBudgetaire) => {
        const severity = rowData.statut === 'CLOTURE' ? 'danger' : 'success';
        const label = rowData.statut === 'CLOTURE' ? t('closed') : t('elaboration');
        return <Tag value={label} severity={severity} />;
    };

    const actionBodyTemplate = (rowData: ExerciceBudgetaire) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'code', header: 'Code' },
        { field: 'libelle', header: 'Année' },
        { field: 'statut', header: 'Statut' }
    ];

    const handleExport = () => {
        exportToExcel(items, exportColumns, 'exercices_budgetaires');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-calendar mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuFiscalYear')}</h2>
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading}
                globalFilter={globalFilter} header={header}
                emptyMessage="Aucun exercice budgétaire trouvé."
                className="p-datatable-striped" rowHover stripedRows>
                <Column field="code" header={t('code')} sortable style={{ minWidth: '8rem' }} />
                <Column field="libelle" header={t('yearColumnCrud')} sortable style={{ minWidth: '8rem' }} />
                <Column field="statut" header={t('status')} body={statutBodyTemplate} sortable style={{ minWidth: '10rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '10rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '32rem' }} header={t('detailsFiscalYear')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label htmlFor="libelle" className="font-bold block mb-2">Année (chiffres uniquement)</label>
                    <InputText
                        id="libelle"
                        value={item.libelle.toString()}
                        onChange={(e) => setItem({ ...item, libelle: e.target.value })}
                        required
                        autoFocus
                        keyfilter="int"
                        maxLength={4}
                        className={submitted && (!item.libelle || !isValidLibelle(item.libelle.toString())) ? 'p-invalid' : ''}
                    />
                    {submitted && !item.libelle && <small className="p-error">L'année est requise.</small>}
                    {submitted && item.libelle && !isValidLibelle(item.libelle.toString()) && <small className="p-error">L'année doit contenir uniquement des chiffres (ex: 2024).</small>}
                </div>
                <div className="field mb-4">
                    <label htmlFor="statut" className="font-bold block mb-2">{t('status')}</label>
                    <Dropdown
                        id="statut"
                        value={item.statut}
                        options={statutOptions}
                        onChange={(e) => setItem({ ...item, statut: e.value })}
                        placeholder="Sélectionner un statut"
                    />
                </div>
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
                    <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
                </div>
            </Dialog>
        </div>
    );
}
