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

interface Facteur {
    id: string;
    code: string;
    libelle: string;
}

interface Rubrique {
    id: string;
    code: string;
    libelle: string;
}

interface ExerciceBudgetaire {
    id: string;
    code: string;
    libelle: number;
}

interface FacteurValeur {
    id?: string;
    annee: ExerciceBudgetaire | null;
    indexAnnee: number | null;
    valeur: number;
    facteur: Facteur | null;
    rubrique: Rubrique | null;
}

export default function FacteurValeurPage() {
    const currentYear = new Date().getFullYear();
    const emptyItem: FacteurValeur = { annee: null, indexAnnee: null, valeur: 0, facteur: null, rubrique: null };
    const [items, setItems] = useState<FacteurValeur[]>([]);
    const [facteurs, setFacteurs] = useState<Facteur[]>([]);
    const [rubriques, setRubriques] = useState<Rubrique[]>([]);
    const [exercices, setExercices] = useState<ExerciceBudgetaire[]>([]);
    const [visible, setVisible] = useState(false);
    const [item, setItem] = useState<FacteurValeur>(emptyItem);
    const [selectedFacteurId, setSelectedFacteurId] = useState<string | null>(null);
    const [selectedRubriqueId, setSelectedRubriqueId] = useState<string | null>(null);
    const [selectedAnnee, setSelectedAnnee] = useState<number | null>(currentYear);
    const [submitted, setSubmitted] = useState(false);
    const [globalFilter, setGlobalFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const toast = useRef<Toast>(null);
    const { t } = useLanguage();

    useEffect(() => {
        loadData();
        loadFacteurs();
        loadRubriques();
        loadExercices();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/regie/data/facteurs/valeurs');
            setItems(response.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les données', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const loadFacteurs = async () => {
        try {
            const response = await api.get('/regie/param/facteurs');
            setFacteurs(response.data);
        } catch (error) {
            console.error('Erreur chargement facteurs:', error);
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
        setSelectedFacteurId(null);
        setSelectedRubriqueId(null);
        setSelectedAnnee(currentYear);
        setSubmitted(false);
        setVisible(true);
    };

    const hideDialog = () => { setSubmitted(false); setVisible(false); };

    const saveItem = async () => {
        setSubmitted(true);
        if (selectedFacteurId && item.valeur !== undefined) {
            try {
                const payload: any = {
                    facteurId: selectedFacteurId,
                    annee: selectedAnnee,
                    valeur: item.valeur,
                    rubriqueId: selectedRubriqueId || null,
                    indexAnnee: item.indexAnnee
                };
                if (item.id) {
                    await api.put(`/regie/data/facteurs/valeurs/${item.id}`, payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorValueUpdated'), life: 3000 });
                } else {
                    await api.post('/regie/data/facteurs/valeurs', payload);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorValueCreated'), life: 3000 });
                }
                setVisible(false);
                setItem(emptyItem);
                setSelectedFacteurId(null);
                setSelectedRubriqueId(null);
                setSelectedAnnee(currentYear);
                loadData();
            } catch (error: any) {
                const msg = error?.response?.data?.message || 'Erreur lors de la sauvegarde';
                toast.current?.show({ severity: 'error', summary: t('error'), detail: msg, life: 4000 });
            }
        }
    };

    const editItem = (rowData: FacteurValeur) => {
        setItem({ ...rowData });
        setSelectedFacteurId(rowData.facteur?.id || null);
        setSelectedRubriqueId(rowData.rubrique?.id || null);
        setSelectedAnnee(rowData.annee?.libelle || null);
        setVisible(true);
    };

    const confirmDelete = (rowData: FacteurValeur) => {
        confirmDialog({
            message: `Êtes-vous sûr de vouloir supprimer cette valeur ?`,
            header: t('confirmation'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yes'),
            rejectLabel: t('no'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    await api.delete(`/regie/data/facteurs/valeurs/${rowData.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorValueDeleted'), life: 3000 });
                    loadData();
                } catch (error) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('deleteFailed'), life: 3000 });
                }
            }
        });
    };

    const formatNumber = (value: number) => value?.toLocaleString('fr-FR');
    const facteurBodyTemplate = (rowData: FacteurValeur) => rowData.facteur ? `${rowData.facteur.code} - ${rowData.facteur.libelle}` : '-';
    const rubriqueBodyTemplate = (rowData: FacteurValeur) => rowData.rubrique ? `${rowData.rubrique.code} - ${rowData.rubrique.libelle}` : '-';
    const anneeBodyTemplate = (rowData: FacteurValeur) => rowData.annee?.libelle ?? '-';
    const valeurBodyTemplate = (rowData: FacteurValeur) => formatNumber(rowData.valeur);

    const actionBodyTemplate = (rowData: FacteurValeur) => (
        <div className="flex gap-2">
            <Button icon="pi pi-pencil" rounded text onClick={() => editItem(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
        </div>
    );

    const exerciceOptions = exercices.map(e => ({ label: String(e.libelle), value: e.libelle }));
    const rubriqueOptions = rubriques.map(r => ({ label: `${r.code} - ${r.libelle}`, value: r.id }));

    const exportColumns = [
        { field: 'facteur', header: 'Facteur' },
        { field: 'rubrique', header: 'Rubrique' },
        { field: 'annee', header: 'Année' },
        { field: 'indexAnnee', header: 'Index Année' },
        { field: 'valeur', header: 'Valeur' }
    ];

    const handleExport = () => {
        const exportData = items.map(item => ({
            facteur: item.facteur ? `${item.facteur.code} - ${item.facteur.libelle}` : '',
            rubrique: item.rubrique ? `${item.rubrique.code} - ${item.rubrique.libelle}` : '',
            annee: item.annee?.libelle || '',
            indexAnnee: item.indexAnnee ?? '',
            valeur: item.valeur
        }));
        exportToExcel(exportData, exportColumns, 'facteurs_valeurs');
        toast.current?.show({ severity: 'success', summary: 'Export', detail: 'Données exportées avec succès', life: 3000 });
    };

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h2 className="m-0 text-2xl"><i className="pi pi-chart-bar mr-2" style={{ fontSize: '1.5rem' }}></i>{t('factorValuesTitle')}</h2>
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
            <DataTable value={items} paginator rows={10} dataKey="id" loading={loading} globalFilter={globalFilter} globalFilterFields={['facteur.code', 'facteur.libelle', 'rubrique.code', 'rubrique.libelle', 'annee.libelle', 'indexAnnee', 'valeur']} header={header} emptyMessage="Aucune valeur trouvée." className="p-datatable-striped" rowHover stripedRows>
                <Column header={t('factor')} body={facteurBodyTemplate} sortable style={{ minWidth: '12rem' }} />
                <Column header={t('budgetLineColumnCrud')} body={rubriqueBodyTemplate} sortable style={{ minWidth: '12rem' }} />
                <Column header={t('yearColumnCrud')} body={anneeBodyTemplate} sortable style={{ minWidth: '6rem' }} />
                <Column field="indexAnnee" header={t('indexColumn')} sortable style={{ minWidth: '5rem' }} />
                <Column header={t('value')} body={valeurBodyTemplate} sortable style={{ minWidth: '10rem' }} />
                <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '8rem' }} />
            </DataTable>
            <Dialog visible={visible} style={{ width: '36rem' }} header={t('detailsFactorValue')} modal className="p-fluid" onHide={hideDialog}>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Facteur *</label>
                    <Dropdown
                        value={selectedFacteurId}
                        onChange={(e) => setSelectedFacteurId(e.value)}
                        options={facteurs}
                        optionLabel="libelle"
                        optionValue="id"
                        placeholder="Sélectionner un facteur"
                        className={submitted && !selectedFacteurId ? 'p-invalid' : ''}
                        filter
                        showClear
                    />
                    {submitted && !selectedFacteurId && <small className="p-error">Le facteur est requis.</small>}
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Rubrique</label>
                    <Dropdown
                        value={selectedRubriqueId}
                        onChange={(e) => setSelectedRubriqueId(e.value)}
                        options={rubriqueOptions}
                        placeholder="Sélectionner une rubrique (optionnel)"
                        filter
                        showClear
                        style={{ width: '100%' }}
                    />
                </div>
                <div className="formgrid grid">
                    <div className="field col-6 mb-4">
                        <label className="font-bold block mb-2">Année</label>
                        <Dropdown
                            value={selectedAnnee}
                            onChange={(e) => setSelectedAnnee(e.value)}
                            options={exerciceOptions}
                            placeholder="Sélectionner une année"
                            filter
                            showClear
                        />
                    </div>
                    <div className="field col-6 mb-4">
                        <label className="font-bold block mb-2">Index Année</label>
                        <InputNumber
                            value={item.indexAnnee}
                            onValueChange={(e) => setItem({ ...item, indexAnnee: e.value ?? null })}
                            useGrouping={false}
                            placeholder="Ex: 0, 1, 2..."
                        />
                    </div>
                </div>
                <div className="field mb-4">
                    <label className="font-bold block mb-2">Valeur *</label>
                    <InputNumber value={item.valeur} onValueChange={(e) => setItem({ ...item, valeur: e.value || 0 })} mode="decimal" locale="fr-FR" />
                </div>
                <div className="flex justify-content-end gap-2 mt-5">
                    <Button label={t('cancel')} icon="pi pi-times" text onClick={hideDialog} />
                    <Button label={t('save')} icon="pi pi-check" onClick={saveItem} />
                </div>
            </Dialog>
        </div>
    );
}
