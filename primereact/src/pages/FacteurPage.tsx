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

interface Rubrique {
    id: string;
    code: string;
    libelle: string;
}

interface Facteur {
    id?: string;
    code: string;
    libelle: string;
    uniteDeMesure: string;
    rubrique: Rubrique | null;
}

export default function FacteurPage() {
    const emptyItem: Facteur = { code: '', libelle: '', uniteDeMesure: '', rubrique: null };
    const [items, setItems] = useState<Facteur[]>([]);
    const [rubriques, setRubriques] = useState<Rubrique[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<Facteur>(emptyItem);
    const [selectedRubriqueId, setSelectedRubriqueId] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    useEffect(() => {
        loadData();
        loadRubriques();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/regie/param/facteurs');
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
            setRubriques(unique);
        } catch (error) {
            console.error('Erreur chargement rubriques:', error);
        }
    };

    const openNew = () => {
        setItem(emptyItem);
        setSelectedRubriqueId(null);
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => { setSubmitted(false); setVisible(false); };

    const saveItem = async () => {
        setSubmitted(true);
        if (item.code.trim() && item.libelle.trim()) {
            try {
                const payload = {
                    ...item,
                    rubrique: selectedRubriqueId ? { id: selectedRubriqueId } : null
                };
                if (item.id) {
                    await api.put(`/regie/param/facteurs/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorUpdated'), life: 3000 });
                } else {
                    await api.post('/regie/param/facteurs', payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorCreated'), life: 3000 });
                }
                setVisible(false);
                setItem(emptyItem);
                setSelectedRubriqueId(null);
                loadData();
            } catch (error) {
                toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Erreur lors de la sauvegarde', life: 3000 });
            }
        }
    };

    const editItem = (rowData: Facteur) => {
        setItem({ ...rowData });
        setSelectedRubriqueId(rowData.rubrique?.id || null);
        setVisible(true);
    };

    const confirmDelete = (rowData: Facteur) => {
        confirmDialog({
            message: `Êtes-vous sûr de vouloir supprimer "${rowData.libelle}" ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/regie/param/facteurs/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const rubriqueBodyTemplate = (rowData: Facteur) => rowData.rubrique?.libelle || '-';

    const actionBodyTemplate = (rowData: Facteur) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'code', header: 'Code' },
        { field: 'libelle', header: 'Libellé' },
        { field: 'uniteDeMesure', header: 'Unité de mesure' },
        { field: 'rubrique', header: 'Rubrique' }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            ...item,
            rubrique: item.rubrique?.libelle || ''
        }));
        exportToExcel(exportData, exportColumns, 'facteurs');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-chart-bar mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuFactor')}</h2>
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['id', 'code', 'libelle', 'uniteDeMesure', 'rubrique.code', 'rubrique.libelle']} header={header} emptyMessage="Aucun facteur trouvé." className="p-datatable-striped" rowHover stripedRows>
                <Column field="id" header="ID" sortable style={{ minWidth: '6rem' }} />
                <Column field="code" header={t('code')} sortable style={{ minWidth: '10rem' }} />
                <Column field="libelle" header={t('libelleColumn')} sortable style={{ minWidth: '16rem' }} />
                <Column field="uniteDeMesure" header={t('unitColumnCrud')} sortable style={{ minWidth: '10rem' }} />
                <Column header={t('budgetLineColumnCrud')} body={rubriqueBodyTemplate} sortable style={{ minWidth: '12rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '10rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '32rem' }} header={t('detailsFactor')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Code</label>
                    <InputText value={item.code} onChange={(e) => setItem({ ...item, code: e.target.value })} required autoFocus maxLength={20} className={submitted && !item.code ? 'p-invalid' : ''} />
                    {submitted && !item.code && <small className="p-error">Le code est requis.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">{t('libelleFormLabel')}</label>
                    <InputText value={item.libelle} onChange={(e) => setItem({ ...item, libelle: e.target.value })} required className={submitted && !item.libelle ? 'p-invalid' : ''} />
                    {submitted && !item.libelle && <small className="p-error">Le libellé est requis.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Unité de mesure</label>
                    <InputText value={item.uniteDeMesure} onChange={(e) => setItem({ ...item, uniteDeMesure: e.target.value })} />
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Rubrique</label>
                    <Dropdown
                        value={selectedRubriqueId}
                        onChange={(e) => setSelectedRubriqueId(e.value)}
                        options={rubriques.map(r => ({ label: `${r.code} - ${r.libelle}`, value: r.id }))}
                        placeholder="Sélectionner une rubrique"
                        filter
                        showClear
                        style={{ width: '100%' }}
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
