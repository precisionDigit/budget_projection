import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import api from '../service/api';
import { useLanguage } from '../context/LanguageContext';
import { exportToExcel } from '../service/ExcelExportService';

interface TypeRubrique {
    id?: number;
    code: string;
    libelle: string;
}

export default function TypeRubriquePage() {
    const [items, setItems] = useState<TypeRubrique[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<TypeRubrique>({ code: '', libelle: '' });
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/types-rubriques');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const openNew = () => { setItem({ code: '', libelle: '' }); setSubmitted(false); setVisible(true); };
    const hideDialog = () => { setSubmitted(false); setVisible(false); };

    const saveItem = async () => {
        setSubmitted(true);
        if (item.code.trim() && item.libelle.trim()) {
            try {
                if (item.id) {
                    await api.put(`/admin/types-rubriques/${item.id}`, item);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineTypeUpdated'), life: 3000 });
                } else {
                    await api.post('/admin/types-rubriques', item);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineTypeCreated'), life: 3000 });
                }
                setVisible(false); setItem({ code: '', libelle: '' }); loadData();
            } catch (error) {
                toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Erreur lors de la sauvegarde', life: 3000 });
            }
        }
    };

    const editItem = (rowData: TypeRubrique) => { setItem({ ...rowData }); setVisible(true); };

    const confirmDelete = (rowData: TypeRubrique) => {
        confirmDialog({
            message: `${t('deleteConfirmGeneric')} "${rowData.libelle}" ?`,
            header: t('confirmation'), icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'), rejectLabel: t('no'), acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/admin/types-rubriques/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('budgetLineTypeDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const actionBodyTemplate = (rowData: TypeRubrique) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'code', header: 'Code' },
        { field: 'libelle', header: 'Libellé' }
    ];

    const handleExport = () => {
        exportToExcel(items, exportColumns, 'types_rubrique');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-tags mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuBudgetLineType')}</h2>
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
            <Toast ref={toast} /><ConfirmDialog />
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} header={header} emptyMessage="Aucun type trouvé." className="p-datatable-striped" rowHover stripedRows>
                <Column field="id" header="ID" sortable style={{ minWidth: '6rem' }} />
                <Column field="code" header={t('code')} sortable style={{ minWidth: '12rem' }} />
                <Column field="libelle" header={t('libelleColumn')} sortable style={{ minWidth: '20rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '10rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '32rem' }} header={t('detailsBudgetLineType')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4"><label className="font-bold block mb-2">Code</label><InputText value={item.code} onChange={(e) => setItem({ ...item, code: e.target.value })} required autoFocus className={submitted && !item.code ? 'p-invalid' : ''} />{submitted && !item.code && <small className="p-error">Le code est requis.</small>}</div>
                <div className="field mb-4"><label className="font-bold block mb-2">{t('libelleFormLabel')}</label><InputText value={item.libelle} onChange={(e) => setItem({ ...item, libelle: e.target.value })} required className={submitted && !item.libelle ? 'p-invalid' : ''} />{submitted && !item.libelle && <small className="p-error">Le libellé est requis.</small>}</div>
                <div className="flex justify-content-end gap-2 mt-5"><Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} /><Button label={t('save')} icon="pi pi-check" onClick={saveItem} /></div>
            </Dialog>
        </div>
    );
}
