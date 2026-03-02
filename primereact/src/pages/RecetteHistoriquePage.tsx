import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import api from '../service/api';
import { useLanguage } from '../context/LanguageContext';
import { exportToExcel } from '../service/ExcelExportService';

interface ExerciceBudgetaire {
    id: string;
    libelle: number;
}

interface Rubrique {
    id: string;
    code: string;
    libelle: string;
}

interface RecetteHistorique {
    id?: string;
    annee: number;
    montant: number;
    rubrique: Rubrique | null;
}

export default function RecetteHistoriquePage() {
    const currentYear = new Date().getFullYear();
    const emptyItem: RecetteHistorique = { annee: currentYear, montant: 0, rubrique: null };
    const [items, setItems] = useState<RecetteHistorique[]>([]);
    const [uniqueRubriques, setUniqueRubriques] = useState<Rubrique[]>([]);
    const [exercices, setExercices] = useState<ExerciceBudgetaire[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<RecetteHistorique>(emptyItem);
    const [selectedRubriqueCode, setSelectedRubriqueCode] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    useEffect(() => {
        loadData();
        loadRubriques();
        loadExercices();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/regie/data/recettes');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const loadRubriques = async () => {
        try {
            const response = await api.get('/regie/param/rubriques');
            // Dédupliquer par code : garder la première occurrence de chaque code
            const seen = new Set<string>();
            const unique = response.data.filter((r: Rubrique) => {
                if (seen.has(r.code)) return false;
                seen.add(r.code);
                return true;
            });
            setUniqueRubriques(unique);
        } catch (error) {
            console.error('Erreur chargement rubriques:', error);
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

    const anneeOptions = exercices.map(e => ({ label: String(e.libelle), value: e.libelle }));

    const openNew = () => {
        setItem(emptyItem);
        setSelectedRubriqueCode(null);
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => { setSubmitted(false); setVisible(false); };

    const saveItem = async () => {
        setSubmitted(true);
        if (selectedRubriqueCode && item.annee && item.montant !== undefined) {
            try {
                const payload = {
                    rubriqueCode: selectedRubriqueCode,
                    annee: item.annee,
                    montant: item.montant
                };
                if (item.id) {
                    await api.put(`/regie/data/recettes/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('historicalRevenueUpdated'), life: 3000 });
                } else {
                    await api.post('/regie/data/recettes', payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('historicalRevenueCreated'), life: 3000 });
                }
                setVisible(false);
                setItem(emptyItem);
                setSelectedRubriqueCode(null);
                loadData();
            } catch (error: any) {
                const msg = error?.response?.data?.message || 'Erreur lors de la sauvegarde';
                toast.current?.show({ severity: 'error', summary: t('error'), detail: msg, life: 4000 });
            }
        }
    };

    const editItem = (rowData: RecetteHistorique) => {
        setItem({ ...rowData });
        setSelectedRubriqueCode(rowData.rubrique?.code || null);
        setVisible(true);
    };

    const confirmDelete = (rowData: RecetteHistorique) => {
        confirmDialog({
            message: `${t('deleteConfirmRevenue')} (${rowData.annee}) ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/regie/data/recettes/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('historicalRevenueDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const formatCurrency = (value: number) => value?.toLocaleString('fr-FR') + ' FCFA';
    const rubriqueBodyTemplate = (rowData: RecetteHistorique) => rowData.rubrique ? `${rowData.rubrique.code} - ${rowData.rubrique.libelle}` : '-';
    const montantBodyTemplate = (rowData: RecetteHistorique) => formatCurrency(rowData.montant);

    const actionBodyTemplate = (rowData: RecetteHistorique) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'annee', header: 'Année' },
        { field: 'montant', header: 'Montant' },
        { field: 'rubrique', header: 'Rubrique' }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            ...item,
            rubrique: item.rubrique?.libelle || ''
        }));
        exportToExcel(exportData, exportColumns, 'recettes_historiques');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-history mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuHistoricalRevenue')}</h2>
            <div className="flex gap-3 align-items-center">
                <div className="p-inputgroup" style={{ maxWidth: '300px' }}>
                    <span className="p-inputgroup-addon">
                        <i className="pi pi-search" />
                    </span>
                    <input
                        type="text"
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        className="p-inputtext p-component"
                    />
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['rubrique.code', 'rubrique.libelle', 'annee', 'montant']} header={header} emptyMessage="Aucune recette trouvée." className="p-datatable-striped" rowHover stripedRows>
                <Column field="id" header="ID" sortable style={{ minWidth: '5rem' }} />
                <Column header={t('budgetLine')} body={rubriqueBodyTemplate} sortable style={{ minWidth: '14rem' }} />
                <Column field="annee" header="Année" sortable style={{ minWidth: '8rem' }} />
                <Column header={t('amount')} body={montantBodyTemplate} sortable style={{ minWidth: '12rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '8rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '32rem' }} header={t('detailsHistoricalRevenue')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Rubrique</label>
                    <Dropdown
                        value={selectedRubriqueCode}
                        onChange={(e) => setSelectedRubriqueCode(e.value)}
                        options={uniqueRubriques.map(r => ({ label: `${r.code} - ${r.libelle}`, value: r.code }))}
                        placeholder="Sélectionner une rubrique"
                        className={submitted && !selectedRubriqueCode ? 'p-invalid' : ''}
                        filter
                        showClear
                        style={{ width: '100%' }}
                    />
                    {submitted && !selectedRubriqueCode && <small className="p-error">La rubrique est requise.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Année *</label>
                    <Dropdown
                        value={item.annee}
                        onChange={(e) => setItem({ ...item, annee: e.value })}
                        options={anneeOptions}
                        placeholder="Sélectionner une année"
                        className={submitted && !item.annee ? 'p-invalid' : ''}
                        filter
                        showClear
                        style={{ width: '100%' }}
                    />
                    {submitted && !item.annee && <small className="p-error">L'année est requise.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Montant *</label>
                    <InputNumber value={item.montant} onValueChange={(e) => setItem({ ...item, montant: e.value || 0 })} mode="decimal" locale="fr-FR" className={submitted && (item.montant === undefined || item.montant === null) ? 'p-invalid' : ''} />
                    {submitted && (item.montant === undefined || item.montant === null) && <small className="p-error">Le montant est requis.</small>}
                </div>
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
                    <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
                </div>
            </Dialog>
        </div>
    );
}
