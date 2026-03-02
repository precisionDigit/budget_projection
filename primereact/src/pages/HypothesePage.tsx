import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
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

interface Hypothese {
    id?: string;
    valeurProjetee: number;
    valeurProjeteeSaisie: number;
    valeurRealisee: number;
    ecart: number;
    indexAnnee: number;
    statut: string;
    observations?: string;
    rubrique: Rubrique | null;
}

export default function HypothesePage() {
    const emptyItem: Hypothese = { valeurProjetee: 0, valeurProjeteeSaisie: 0, valeurRealisee: 0, ecart: 0, indexAnnee: 0, statut: 'GENERE', observations: '', rubrique: null };
    const [items, setItems] = useState<Hypothese[]>([]);
    const [rubriques, setRubriques] = useState<Rubrique[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<Hypothese>(emptyItem);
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
            const response = await api.get('/projection/hypotheses');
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
        if (selectedRubriqueId) {
            try {
                const payload = {
                    ...item,
                    rubrique: { id: selectedRubriqueId }
                };
                if (item.id) {
                    await api.put(`/projection/hypotheses/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Hypothèse mise à jour', life: 3000 });
                } else {
                    await api.post('/projection/hypotheses', payload);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Hypothèse créée', life: 3000 });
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

    const editItem = (rowData: Hypothese) => {
        setItem({ ...rowData });
        setSelectedRubriqueId(rowData.rubrique?.id || null);
        setVisible(true);
    };

    const confirmDelete = (rowData: Hypothese) => {
        confirmDialog({
            message: t('deleteConfirmHypothesis'),
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/projection/hypotheses/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('hypothesisDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const formatCurrency = (value: number) => value?.toLocaleString('fr-FR') + ' FCFA';
    const rubriqueBodyTemplate = (rowData: Hypothese) => rowData.rubrique?.libelle || '-';

    const actionBodyTemplate = (rowData: Hypothese) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exportColumns = [
        { field: 'valeurProjetee', header: 'Valeur Projetée' },
        { field: 'valeurRealisee', header: 'Valeur Réalisée' },
        { field: 'ecart', header: 'Écart' },
        { field: 'indexAnnee', header: 'Année' },
        { field: 'statut', header: 'Statut' },
        { field: 'rubrique', header: 'Rubrique' }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            ...item,
            rubrique: item.rubrique?.libelle || ''
        }));
        exportToExcel(exportData, exportColumns, 'hypotheses');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-chart-line mr-2" style={{ fontSize: '1.5rem' }}></i>{t('menuHypothesis')}</h2>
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['id', 'rubrique.code', 'rubrique.libelle', 'valeurProjetee', 'valeurRealisee', 'ecart', 'indexAnnee', 'statut']} header={header} emptyMessage="Aucune hypothèse trouvée." className="p-datatable-striped" rowHover stripedRows>
                <Column field="id" header="ID" sortable style={{ minWidth: '5rem' }} />
                <Column field="valeurProjetee" header={t('projectedValueColumn')} sortable body={(row) => formatCurrency(row.valeurProjetee)} style={{ minWidth: '10rem' }} />
                <Column field="valeurRealisee" header={t('realizedValueColumn')} sortable body={(row) => formatCurrency(row.valeurRealisee)} style={{ minWidth: '10rem' }} />
                <Column field="ecart" header="Écart" sortable body={(row) => formatCurrency(row.ecart)} style={{ minWidth: '8rem' }} />
                <Column field="indexAnnee" header={t('yearColumnCrud')} sortable style={{ minWidth: '6rem' }} />
                <Column field="statut" header={t('statusColumn')} sortable style={{ minWidth: '8rem' }} />
                <Column header={t('budgetLineColumnCrud')} body={rubriqueBodyTemplate} sortable style={{ minWidth: '12rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '8rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '700px' }} header={t('detailsHypothesis')} modal className="p-fluid" onHide={hideDialog}>
                <div className="grid">
                    <div className="col-12">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Rubrique</label>
                            <Dropdown
                                value={selectedRubriqueId}
                                onChange={(e) => setSelectedRubriqueId(e.value)}
                                options={rubriques.map(r => ({ label: `${r.code} - ${r.libelle}`, value: r.id }))}
                                placeholder="Sélectionner une rubrique"
                                className={submitted && !selectedRubriqueId ? 'p-invalid' : ''}
                                filter
                                showClear
                                style={{ width: '100%' }}
                            />
                            {submitted && !selectedRubriqueId && <small className="p-error">La rubrique est requise.</small>}
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Valeur Projetée</label>
                            <InputNumber value={item.valeurProjetee} onValueChange={(e) => setItem({ ...item, valeurProjetee: e.value || 0 })} mode="decimal" />
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Valeur Projetée Saisie</label>
                            <InputNumber value={item.valeurProjeteeSaisie} onValueChange={(e) => setItem({ ...item, valeurProjeteeSaisie: e.value || 0 })} mode="decimal" />
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Valeur Réalisée</label>
                            <InputNumber value={item.valeurRealisee} onValueChange={(e) => setItem({ ...item, valeurRealisee: e.value || 0 })} mode="decimal" />
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Écart</label>
                            <InputNumber value={item.ecart} onValueChange={(e) => setItem({ ...item, ecart: e.value || 0 })} mode="decimal" />
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Index Année</label>
                            <InputNumber value={item.indexAnnee} onValueChange={(e) => setItem({ ...item, indexAnnee: e.value || 0 })} useGrouping={false} />
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Statut</label>
                            <Dropdown
                                value={item.statut}
                                onChange={(e) => setItem({ ...item, statut: e.value })}
                                options={[
                                    { label: 'Généré', value: 'GENERE' },
                                    { label: 'Validé', value: 'VALIDE' },
                                    { label: 'Saisi', value: 'SAISI' }
                                ]}
                                placeholder="Sélectionner un statut"
                            />
                        </div>
                    </div>
                    <div className="col-12">
                        <div className="field mb-4">
                            <label className="font-bold block mb-2">Observations</label>
                            <InputText value={item.observations || ''} onChange={(e) => setItem({ ...item, observations: e.target.value })} />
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
