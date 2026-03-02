import React, { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Toast } from 'primereact/toast';
import { Card } from 'primereact/card';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import api from '../service/api';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const buttonCenterStyle = `
    .p-button.p-button-rounded.p-button-icon-only {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
    }
    .p-button.p-button-rounded.p-button-icon-only .p-button-icon {
        margin: 0 !important;
    }
`;

interface Regie {
    id: string;
    code: string;
    libelle: string;
}

interface ProjectionAnnee {
    annee: number;
    montantProjete: number | null;
    montantSaisi: number | null;
    fiabilite: number | null;
    statut: string | null;
    observations: string | null;
    hypotheseId: string | null;
}

interface RubriqueProjection {
    id: string;
    code: string;
    libelle: string;
    derniereProjection: string | null;
    projections: ProjectionAnnee[];
}

const modeles = [
    { label: 'STATSMODELS', value: 'STATSMODELS' },
    { label: 'PROPHET', value: 'PROPHET' }
];

interface FacteurItem {
    id: string;
    code: string;
    libelle: string;
    uniteDeMesure: string;
    hasValeur: boolean;
    valeur: number | null;
}

interface FacteurValeurItem {
    id: string;
    facteurId: string;
    facteurCode: string;
    facteurLibelle: string;
    annee: number;
    valeur: number;
    indexAnnee: number;
}

export default function ProjectionRegiePage() {
    const { isDarkMode } = useTheme();
    const { t } = useLanguage();
    const { user } = useAuth();
    const toast = useRef<Toast>(null);
    const isAdmin = user?.role === 'ADMINISTRATEUR';

    const [rubriques, setRubriques] = useState<RubriqueProjection[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [horizonGlobal, setHorizonGlobal] = useState<number>(5);

    const [regies, setRegies] = useState<Regie[]>([]);
    const [selectedRegie, setSelectedRegie] = useState<Regie | null>(null);
    const [activeCadrageId, setActiveCadrageId] = useState<string | null>(null);
    const [showRegieDialog, setShowRegieDialog] = useState(false);

    const [selectedRubrique, setSelectedRubrique] = useState<RubriqueProjection | null>(null);
    const [showDetailDialog, setShowDetailDialog] = useState(false);
    const [selectedModele, setSelectedModele] = useState<string>('STATSMODELS');
    const [generatingRubrique, setGeneratingRubrique] = useState(false);
    const [horizonIndividuel, setHorizonIndividuel] = useState<number>(5);

    const [showFacteursScreen, setShowFacteursScreen] = useState(false);
    const [allFacteurs, setAllFacteurs] = useState<FacteurItem[]>([]);
    const [loadingAllFacteurs, setLoadingAllFacteurs] = useState(false);
    const [assignedFacteurs, setAssignedFacteurs] = useState<FacteurItem[]>([]);
    const [loadingAssignedFacteurs, setLoadingAssignedFacteurs] = useState(false);
    const [facteurDetailView, setFacteurDetailView] = useState<FacteurItem | null>(null);
    const [facteurValeurs, setFacteurValeurs] = useState<FacteurValeurItem[]>([]);
    const [loadingFacteurValeurs, setLoadingFacteurValeurs] = useState(false);
    const [editingValeurId, setEditingValeurId] = useState<string | null>(null);
    const [editingValeurValue, setEditingValeurValue] = useState<number | null>(null);
    const [overlayFacteur, setOverlayFacteur] = useState<{ facteur: FacteurItem; valeur: FacteurValeurItem | null; annee: number } | null>(null);
    const [overlayPosition, setOverlayPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
    const [pendingSaisie, setPendingSaisie] = useState<Record<string, number | null>>({});

    const currentYear = new Date().getFullYear();
    const annees = Array.from({ length: horizonGlobal }, (_, i) => currentYear + i);

    useEffect(() => {
        const loadHorizon = async () => {
            try {
                const res = await api.get('/admin/cadrages');
                const actif = res.data.find((c: any) => c.statut === 'EN_ELABORATION');
                if (actif) {
                    setActiveCadrageId(actif.id);
                    if (actif.horizon) {
                        setHorizonGlobal(actif.horizon);
                        setHorizonIndividuel(actif.horizon);
                    }
                }
            } catch (error) {
                console.error('Erreur chargement horizon:', error);
            }
        };
        loadHorizon();
    }, []);

    useEffect(() => {
        loadInitialData();
    }, []);

    useEffect(() => {
        if (selectedRegie) {
            loadRubriques();
        }
    }, [selectedRegie]);

    const loadInitialData = async () => {
        try {
            const regiesRes = await api.get('/admin/regies');
            setRegies(regiesRes.data);
            if (user?.regie) {
                const userRegie = regiesRes.data.find((r: Regie) => r.id === user.regie?.id);
                if (userRegie) {
                    setSelectedRegie(userRegie);
                } else {
                    setShowRegieDialog(true);
                }
            } else {
                setShowRegieDialog(true);
            }
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('unableToLoadData'), life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    const loadRubriques = async (): Promise<RubriqueProjection[]> => {
        if (!selectedRegie) return [];
        try {
            setLoading(true);
            const params = new URLSearchParams({ regieId: selectedRegie.id });
            const response = await api.get(`/projection/rubriques-regie?${params.toString()}`);
            const uniqueRubriques = Array.from(
                new Map((response.data as RubriqueProjection[]).map(r => [r.id, r])).values()
            );
            setRubriques(uniqueRubriques);
            return uniqueRubriques;
        } catch (error: any) {
            console.error('Erreur chargement rubriques:', error);
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || 'Impossible de charger les rubriques', life: 3000 });
            return [];
        } finally {
            setLoading(false);
        }
    };

    const handleSelectRegie = (regie: Regie) => {
        setSelectedRegie(regie);
        setShowRegieDialog(false);
        toast.current?.show({ severity: 'success', summary: t('agencySelected'), detail: regie.libelle, life: 3000 });
    };

    const handleGenerateAll = async () => {
        if (!selectedRegie) return;
        try {
            setGenerating(true);
            const payload = {
                regieId: selectedRegie.id,
                cadrageId: activeCadrageId || '',
                horizonAnnees: horizonGlobal,
                modele: 'STATSMODELS'
            };
            await api.post('/projection/generer-regie', payload);
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('projectionsGenerated'), life: 3000 });
            await loadRubriques();
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('generationError'), life: 3000 });
        } finally {
            setGenerating(false);
        }
    };

    const handleOpenRubrique = (rubrique: RubriqueProjection) => {
        setSelectedRubrique(rubrique);
        const maxAnnee = rubrique.projections?.reduce((max, p) => Math.max(max, p.annee), currentYear) || currentYear;
        const existingHorizon = maxAnnee - currentYear + 1;
        setHorizonIndividuel(Math.max(existingHorizon, horizonGlobal));
        setPendingSaisie({});
        setShowDetailDialog(true);
        loadAssignedFacteurs(rubrique.id);
    };

    const handleGenerateRubrique = async () => {
        if (!selectedRubrique) return;
        try {
            setGeneratingRubrique(true);
            const payload = {
                rubriqueId: selectedRubrique.id,
                horizonAnnees: horizonIndividuel,
                modele: selectedModele
            };
            await api.post('/projection/generer', payload);
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('projectionGenerated'), life: 3000 });
            const updatedRubriques = await loadRubriques();
            const updatedRubrique = updatedRubriques.find(r => r.id === selectedRubrique.id);
            if (updatedRubrique) {
                setSelectedRubrique(updatedRubrique);
            }
        } catch (error: any) {
            const msg = error?.response?.data?.message || error?.response?.data || 'Erreur lors de la génération';
            toast.current?.show({ severity: 'error', summary: t('error'), detail: String(msg), life: 5000 });
        } finally {
            setGeneratingRubrique(false);
        }
    };

    const handleSaisirMontant = async (hypotheseId: string, montant: number | null) => {
        try {
            await api.put('/projection/saisie', {
                hypotheseId: hypotheseId,
                valeurProjeteeSaisie: montant
            });
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('amountRecorded'), life: 2000 });
            const updatedRubriques = await loadRubriques();
            if (selectedRubrique) {
                const updatedRubrique = updatedRubriques.find(r => r.id === selectedRubrique.id);
                if (updatedRubrique) {
                    setSelectedRubrique(updatedRubrique);
                }
            }
        } catch (error: any) {
            console.error('Erreur saisie:', error);
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || 'Erreur lors de la saisie', life: 3000 });
        }
    };

    const confirmDeleteProjections = (rubrique: RubriqueProjection) => {
        confirmDialog({
            message: `Êtes-vous sûr de vouloir supprimer toutes les projections de la rubrique "${rubrique.code} - ${rubrique.libelle}" ?\n\nLa rubrique ne sera pas supprimée, seules ses projections seront effacées.`,
            header: t('deleteProjectionsConfirmTitle'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('yesDeleteProjections'),
            rejectLabel: t('cancel'),
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    const res = await api.delete(`/projection/hypotheses-rubrique/${rubrique.id}`);
                    toast.current?.show({ severity: 'success', summary: t('success'), detail: res.data?.message || t('projectionsDeleted'), life: 3000 });
                    await loadRubriques();
                    if (selectedRubrique?.id === rubrique.id) {
                        setSelectedRubrique({ ...rubrique, projections: [], derniereProjection: null });
                    }
                } catch (error: any) {
                    toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || 'Erreur lors de la suppression', life: 3000 });
                }
            }
        });
    };

    const formatMontant = (val: number | null) => {
        if (val === null || val === undefined) return '-';
        if (val === 0) return '0';
        return new Intl.NumberFormat('fr-FR').format(val);
    };

    const formatFiabilite = (val: number | null) => {
        if (val === null || val === undefined) return '-';
        return `${val.toFixed(2)} %`;
    };

    const formatDate = (date: string | null) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('fr-FR');
    };

    // ==================== FACTEUR CRUD ====================

    const openFacteursScreen = async () => {
        if (!selectedRubrique) return;
        setShowFacteursScreen(true);
        setFacteurDetailView(null);
        await Promise.all([
            loadAllFacteurs(),
            loadAssignedFacteurs(selectedRubrique.id)
        ]);
    };

    const loadAllFacteurs = async () => {
        try {
            setLoadingAllFacteurs(true);
            const res = await api.get('/projection/facteurs-disponibles');
            setAllFacteurs(res.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('factorsLoadError'), life: 3000 });
        } finally {
            setLoadingAllFacteurs(false);
        }
    };

    const loadAssignedFacteurs = async (rubriqueId: string) => {
        try {
            setLoadingAssignedFacteurs(true);
            const res = await api.get('/projection/facteurs-rubrique', {
                params: { rubriqueId }
            });
            setAssignedFacteurs(res.data);
        } catch (error) {
            setAssignedFacteurs([]);
        } finally {
            setLoadingAssignedFacteurs(false);
        }
    };

    const handleViewFacteurDetail = async (facteur: FacteurItem) => {
        if (!selectedRubrique) return;
        setFacteurDetailView(facteur);
        try {
            setLoadingFacteurValeurs(true);
            const res = await api.get('/projection/facteurs-valeurs-rubrique', {
                params: { rubriqueId: selectedRubrique.id, facteurId: facteur.id }
            });
            setFacteurValeurs(res.data);
        } catch (error) {
            setFacteurValeurs([]);
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('valuesLoadError'), life: 3000 });
        } finally {
            setLoadingFacteurValeurs(false);
        }
    };

    const handleAssignerFacteurRubrique = async (facteurId: string) => {
        if (!selectedRubrique || !selectedRegie) return;
        try {
            await api.post('/projection/assigner-facteurs', {
                regieId: selectedRegie.id,
                facteurIds: [facteurId]
            });
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorAdded'), life: 2000 });
            await loadAssignedFacteurs(selectedRubrique.id);
            const facteur = allFacteurs.find(f => f.id === facteurId);
            if (facteur) {
                handleViewFacteurDetail(facteur);
            }
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || t('error'), life: 3000 });
        }
    };

    const handleDesassignerFacteur = async (facteurId: string) => {
        if (!selectedRubrique) return;
        try {
            await api.delete('/projection/desassigner-facteur', {
                params: { rubriqueId: selectedRubrique.id, facteurId }
            });
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('factorRemoved'), life: 2000 });
            loadAssignedFacteurs(selectedRubrique.id);
            if (facteurDetailView?.id === facteurId) {
                setFacteurDetailView(null);
                setFacteurValeurs([]);
            }
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || t('error'), life: 3000 });
        }
    };

    const handleSaveEditValeur = async (valeurId: string) => {
        try {
            await api.put(`/regie/data/facteurs/valeurs/${valeurId}`, {
                valeur: editingValeurValue
            });
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('valueModified'), life: 2000 });
            setEditingValeurId(null);
            if (facteurDetailView && selectedRubrique) {
                handleViewFacteurDetail(facteurDetailView);
            }
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || t('error'), life: 3000 });
        }
    };

    const handleDeleteValeur = async (valeurId: string) => {
        try {
            await api.delete(`/regie/data/facteurs/valeurs/${valeurId}`);
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('valueDeleted'), life: 2000 });
            if (facteurDetailView && selectedRubrique) {
                handleViewFacteurDetail(facteurDetailView);
            }
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error.response?.data?.message || t('error'), life: 3000 });
        }
    };

    const handleFacteurBadgeClick = async (e: React.MouseEvent, facteur: FacteurItem, annee: number) => {
        e.stopPropagation();
        if (!selectedRubrique) return;
        const rect = (e.target as HTMLElement).getBoundingClientRect();
        setOverlayPosition({ top: rect.bottom + 5, left: rect.left });
        try {
            const res = await api.get('/projection/facteurs-valeurs-rubrique', {
                params: { rubriqueId: selectedRubrique.id, facteurId: facteur.id }
            });
            const valeurAnnee = (res.data as FacteurValeurItem[]).find(v => v.annee === annee) || null;
            setOverlayFacteur({ facteur, valeur: valeurAnnee, annee });
        } catch {
            setOverlayFacteur({ facteur, valeur: null, annee });
        }
    };

    const anneesDialogRubrique = Array.from({ length: horizonIndividuel }, (_, i) => currentYear + i);

    const headerStyle: React.CSSProperties = {
        background: isDarkMode ? '#1e3a5f' : '#f8f9fa',
        borderBottom: isDarkMode ? '2px solid #3b82f6' : '2px solid #2196f3',
        padding: '1.5rem',
        marginBottom: '1.5rem',
        borderRadius: '8px'
    };

    const cardStyle: React.CSSProperties = {
        background: isDarkMode ? '#1e3a5f' : '#ffffff',
        border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
        borderRadius: '8px'
    };

    return (
        <div className="p-4">
            <style>{buttonCenterStyle}</style>
            <Toast ref={toast} />
            <ConfirmDialog />

            {/* Header avec informations */}
            <div style={headerStyle}>
                <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: isDarkMode ? '#e0e0e0' : '#333', textAlign: 'center' }}>
                    {t('projectionScreenHeader')}
                </h1>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('exerciseHeaderLabel')}</strong>
                        <span style={{ color: isDarkMode ? '#e0e0e0' : '#333' }}>{currentYear}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('frameworkHeaderLabel')}</strong>
                        <span style={{
                            color: isDarkMode ? '#4fc3f7' : '#1976d2',
                            fontWeight: 'bold',
                            padding: '0.25rem 0.75rem',
                            backgroundColor: isDarkMode ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.1)',
                            borderRadius: '4px'
                        }}>
                            {currentYear} - {currentYear + horizonGlobal - 1}
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('horizonHeaderLabel')}</strong>
                        {isAdmin ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                <Button icon="pi pi-minus" rounded text size="small"
                                    onClick={() => setHorizonGlobal(Math.max(1, horizonGlobal - 1))}
                                    style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                <span style={{ minWidth: '35px', textAlign: 'center', fontWeight: 700, fontSize: '1rem', color: isDarkMode ? '#ffffff' : '#1a1a2e' }}>
                                    {horizonGlobal}
                                </span>
                                <Button icon="pi pi-plus" rounded text size="small"
                                    onClick={() => setHorizonGlobal(Math.min(15, horizonGlobal + 1))}
                                    style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                            </div>
                        ) : (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: isDarkMode ? '#ffffff' : '#1a1a2e' }}>
                                {horizonGlobal}
                                <i className="pi pi-lock" style={{ fontSize: '0.75rem', color: '#FF9800' }} title={t('definedByAdmin')} />
                            </span>
                        )}
                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }}>{t('yearsUnit')}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('agencyHeaderLabel')}</strong>
                        <span style={{ color: isDarkMode ? '#e0e0e0' : '#333' }}>{selectedRegie?.libelle || t('notSelected')}</span>
                        <Button icon="pi pi-sync" rounded text size="small" onClick={() => setShowRegieDialog(true)} tooltip={t('changeAgency')} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('userHeaderLabel')}</strong>
                        <span style={{ color: isDarkMode ? '#e0e0e0' : '#333' }}>{user?.prenoms} {user?.nom}</span>
                    </div>
                </div>
            </div>

            {/* Boutons d'actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginBottom: '1rem' }}>
                <Button
                    label={t('generateAllBtn')}
                    icon={generating ? 'pi pi-spin pi-spinner' : 'pi pi-bolt'}
                    onClick={handleGenerateAll}
                    disabled={!selectedRegie || generating}
                    style={{ fontWeight: 600 }}
                />
            </div>

            {/* Tableau des rubriques */}
            <Card style={cardStyle}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }}></i>
                        <p>{t('loadingText')}</p>
                    </div>
                ) : rubriques.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                        Aucune rubrique trouvée pour cette régie.
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto', maxHeight: '500px', overflowY: 'auto', position: 'relative' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', tableLayout: 'auto' }}>
                            <thead>
                                <tr style={{ background: isDarkMode ? '#1e3a5f' : '#2196f3', color: 'white', position: 'sticky', top: 0, zIndex: 1 }}>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, minWidth: '220px', position: 'sticky', left: 0, zIndex: 2, background: isDarkMode ? '#1e3a5f' : '#2196f3' }}>{t('budgetLineColumn')}</th>
                                    {annees.map(annee => (
                                        <th key={`header-${annee}`} style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, minWidth: '110px' }}>{t('projectionColumnPrefix')} {annee}</th>
                                    ))}
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, minWidth: '150px' }}>{t('actionsColumn')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rubriques.map((rubrique, rowIndex) => (
                                    <tr key={rubrique.id} style={{
                                        background: rowIndex % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                        borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0'
                                    }}>
                                        <td style={{
                                            padding: '10px 16px', color: isDarkMode ? '#e0e0e0' : '#333', fontWeight: 500, minWidth: '220px',
                                            position: 'sticky', left: 0, zIndex: 1,
                                            background: rowIndex % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {rubrique.code} - {rubrique.libelle}
                                        </td>
                                        {annees.map(annee => {
                                            const proj = rubrique.projections?.find(p => p.annee === annee);
                                            const hasSaisie = proj?.montantSaisi !== null && proj?.montantSaisi !== undefined;
                                            const montant = hasSaisie ? proj?.montantSaisi : proj?.montantProjete;
                                            const isConsolide = proj?.statut === 'CONSOLIDÉ';
                                            const isSaisie = hasSaisie && !isConsolide;
                                            return (
                                                <td key={`${rubrique.id}-${annee}`} style={{
                                                    padding: '10px 16px', textAlign: 'right',
                                                    color: isConsolide ? '#FF9800' : isSaisie ? '#2196F3' : (isDarkMode ? '#e0e0e0' : '#333'),
                                                    fontWeight: isConsolide || isSaisie ? 700 : 400
                                                }}>
                                                    {isConsolide ? (
                                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                                                            {montant && montant !== 0 ? new Intl.NumberFormat('fr-FR').format(montant) : '-'}
                                                            <i className="pi pi-lock" style={{ fontSize: '0.7rem', color: '#FF9800' }} />
                                                        </span>
                                                    ) : isSaisie ? (
                                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                                                            {montant && montant !== 0 ? new Intl.NumberFormat('fr-FR').format(montant) : '-'}
                                                            <i className="pi pi-pencil" style={{ fontSize: '0.6rem', color: '#2196F3' }} title={t('manualAmountColumn')} />
                                                        </span>
                                                    ) : (
                                                        montant && montant !== 0
                                                            ? new Intl.NumberFormat('fr-FR').format(montant)
                                                            : '-'
                                                    )}
                                                </td>
                                            );
                                        })}
                                        <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                                                <Button icon="pi pi-eye" rounded text severity="info" tooltip={t('openTooltip')}
                                                    onClick={() => handleOpenRubrique(rubrique)}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                                <Button icon="pi pi-pencil" rounded text severity="warning"
                                                    onClick={() => handleOpenRubrique(rubrique)}
                                                    disabled={rubrique.projections?.some(p => p.statut === 'CONSOLIDÉ')}
                                                    tooltip={rubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? t('consolidatedTooltip') : undefined}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                                <Button icon="pi pi-trash" rounded text severity="danger"
                                                    onClick={() => confirmDeleteProjections(rubrique)}
                                                    disabled={rubrique.projections?.some(p => p.statut === 'CONSOLIDÉ')}
                                                    tooltip={rubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? t('consolidatedTooltip') : t('deleteProjectionsTooltip')}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Dialog sélection de régie */}
            <Dialog visible={showRegieDialog} style={{ width: '500px' }} header={t('selectAgencyDialogHeader')}
                modal closable={!!selectedRegie} onHide={() => selectedRegie && setShowRegieDialog(false)}>
                <p style={{ marginBottom: '1rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>
                    {t('selectAgencyDialogMsg')}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {regies.map(regie => (
                        <Button key={regie.id} label={`${regie.code} - ${regie.libelle}`}
                            className="p-button-outlined" onClick={() => handleSelectRegie(regie)}
                            style={{ justifyContent: 'flex-start' }} />
                    ))}
                </div>
            </Dialog>

            {/* Dialog détail rubrique */}
            <Dialog visible={showDetailDialog} style={{ width: '95%', maxWidth: '1100px' }}
                header={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <i className="pi pi-chart-line" style={{ fontSize: '1.4rem', color: '#2196f3' }} />
                        <span>{t('detailedProjectionHeader')}</span>
                    </div>
                }
                modal onHide={() => setShowDetailDialog(false)}>
                {selectedRubrique && (
                    <div>
                        {/* En-tête avec infos rubrique */}
                        <div style={{
                            padding: '1.25rem', background: isDarkMode ? 'linear-gradient(135deg, #1a2d47, #1e3a5f)' : 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
                            borderRadius: '10px', marginBottom: '1.5rem', border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #90caf9'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: isDarkMode ? '#64b5f6' : '#1565c0', fontWeight: 600, marginBottom: '0.25rem' }}>{t('budgetLineLabel')}</div>
                                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: isDarkMode ? '#e0e0e0' : '#1a237e' }}>
                                        {selectedRubrique.code} — {selectedRubrique.libelle}
                                    </h3>
                                    {selectedRubrique.derniereProjection && (
                                        <p style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#666', margin: '0.5rem 0 0 0', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                            <i className="pi pi-clock" style={{ fontSize: '0.75rem' }} />
                                            {t('lastProjectionLabel')} {formatDate(selectedRubrique.derniereProjection)}
                                        </p>
                                    )}
                                </div>
                                {selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', background: isDarkMode ? 'rgba(255, 152, 0, 0.15)' : 'rgba(255, 152, 0, 0.1)', borderRadius: '20px', border: '1px solid rgba(255, 152, 0, 0.3)' }}>
                                        <i className="pi pi-lock" style={{ color: '#FF9800', fontSize: '0.85rem' }} />
                                        <span style={{ fontSize: '0.85rem', color: '#FF9800', fontWeight: 600 }}>{t('consolidatedBadge')}</span>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', background: isDarkMode ? 'rgba(76, 175, 80, 0.15)' : 'rgba(76, 175, 80, 0.1)', borderRadius: '20px', border: '1px solid rgba(76, 175, 80, 0.3)' }}>
                                        <i className="pi pi-chart-bar" style={{ color: '#4CAF50', fontSize: '0.85rem' }} />
                                        <span style={{ fontSize: '0.85rem', color: '#4CAF50', fontWeight: 600 }}>
                                            {selectedRubrique.projections?.filter(p => p.statut === 'GENEREE' || p.statut === 'SAISIE').length || 0} / {horizonIndividuel} {t('yearsProjected')}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Contrôles */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', padding: '1rem', background: isDarkMode ? '#152238' : '#fafafa', borderRadius: '8px', border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <i className="pi pi-cog" style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }} />
                                <strong style={{ fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('modelLabel2')}</strong>
                                <Dropdown value={selectedModele} onChange={(e) => setSelectedModele(e.value)} options={modeles} optionLabel="label" optionValue="value" style={{ width: '180px' }} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <i className="pi pi-calendar" style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }} />
                                <strong style={{ fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('horizonHeaderLabel')}</strong>
                                {isAdmin ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Button icon="pi pi-minus" rounded text size="small" onClick={() => setHorizonIndividuel(Math.max(1, horizonIndividuel - 1))} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                        <span style={{ minWidth: '35px', textAlign: 'center', fontWeight: 700, fontSize: '1rem', color: isDarkMode ? '#ffffff' : '#1a1a2e' }}>{horizonIndividuel}</span>
                                        <Button icon="pi pi-plus" rounded text size="small" onClick={() => setHorizonIndividuel(Math.min(15, horizonIndividuel + 1))} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                    </div>
                                ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: isDarkMode ? '#ffffff' : '#1a1a2e' }}>
                                        {horizonIndividuel}
                                        <i className="pi pi-lock" style={{ fontSize: '0.75rem', color: '#FF9800' }} title="Défini par l'administrateur" />
                                    </span>
                                )}
                                <span style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }}>ans</span>
                            </div>
                            <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                                <Button label={t('factorsBtn')} icon="pi pi-sliders-h" severity="secondary" outlined onClick={openFacteursScreen}
                                    disabled={!selectedRegie || selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ')}
                                    tooltip={selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? t('consolidatedNoFactors') : undefined}
                                    style={{ fontWeight: 600 }} />
                                <Button label={t('generateBtn')} icon={generatingRubrique ? 'pi pi-spin pi-spinner' : 'pi pi-bolt'} onClick={handleGenerateRubrique}
                                    disabled={generatingRubrique || selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ')}
                                    tooltip={selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? t('consolidatedNoGenerate') : undefined}
                                    style={{ fontWeight: 600 }} />
                                <Button label={t('deleteBtn')} icon="pi pi-trash" severity="danger" outlined
                                    onClick={() => confirmDeleteProjections(selectedRubrique)}
                                    disabled={!selectedRubrique.projections || selectedRubrique.projections.length === 0 || selectedRubrique.projections.some(p => p.statut === 'CONSOLIDÉ')}
                                    tooltip={selectedRubrique.projections?.some(p => p.statut === 'CONSOLIDÉ') ? t('consolidatedNoDelete') : t('deleteAllProjectionsTooltip')} />
                            </div>
                        </div>

                        {/* Tableau des projections */}
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', borderRadius: '8px', overflow: 'hidden' }}>
                                <thead>
                                    <tr style={{ background: isDarkMode ? '#1e3a5f' : '#2196f3', color: 'white' }}>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '80px' }}>{t('yearColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, width: '160px' }}>{t('projectedAmountColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '110px' }}>{t('reliabilityColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '160px' }}>{t('manualAmountColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '140px' }}>{t('facteurColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '100px' }}>{t('statusColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('observationsColumn')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {anneesDialogRubrique.map((annee, idx) => {
                                        const proj = selectedRubrique.projections?.find(p => p.annee === annee);
                                        const montantProjete = proj?.montantProjete ?? null;
                                        const fiabilite = proj?.fiabilite ?? null;
                                        const montantSaisi = proj?.montantSaisi ?? null;
                                        const statut = proj?.statut ?? null;
                                        const observations = proj?.observations ?? null;
                                        const hypotheseId = proj?.hypotheseId ?? null;

                                        return (
                                            <tr key={annee} style={{
                                                background: idx % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                                borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8'
                                            }}>
                                                <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 700, color: isDarkMode ? '#64b5f6' : '#1976d2' }}>{annee}</td>
                                                <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 600, color: (montantSaisi !== null && montantSaisi !== undefined) ? (isDarkMode ? '#64b5f6' : '#2196F3') : (montantProjete && montantProjete > 0 ? (isDarkMode ? '#81c784' : '#2e7d32') : (isDarkMode ? '#e0e0e0' : '#333')) }}>
                                                    {montantSaisi !== null && montantSaisi !== undefined ? (
                                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                                                            {formatMontant(montantSaisi)}
                                                            <i className="pi pi-pencil" style={{ fontSize: '0.6rem', color: '#2196F3' }} title={t('manualAmountColumn')} />
                                                        </span>
                                                    ) : formatMontant(montantProjete)}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                    {fiabilite !== null ? (
                                                        <span style={{
                                                            padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600,
                                                            background: fiabilite >= 80 ? 'rgba(76, 175, 80, 0.15)' : fiabilite >= 50 ? 'rgba(255, 152, 0, 0.15)' : 'rgba(244, 67, 54, 0.15)',
                                                            color: fiabilite >= 80 ? '#4CAF50' : fiabilite >= 50 ? '#FF9800' : '#f44336',
                                                            border: `1px solid ${fiabilite >= 80 ? 'rgba(76, 175, 80, 0.3)' : fiabilite >= 50 ? 'rgba(255, 152, 0, 0.3)' : 'rgba(244, 67, 54, 0.3)'}`
                                                        }}>
                                                            {formatFiabilite(fiabilite)}
                                                        </span>
                                                    ) : (<span style={{ color: '#999' }}>-</span>)}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', justifyContent: 'center' }}>
                                                        <InputNumber
                                                            value={hypotheseId && pendingSaisie[hypotheseId] !== undefined ? pendingSaisie[hypotheseId] : montantSaisi}
                                                            onValueChange={(e) => { if (hypotheseId) { setPendingSaisie(prev => ({ ...prev, [hypotheseId]: e.value ?? null })); } }}
                                                            mode="decimal" locale="fr-FR"
                                                            disabled={!hypotheseId || statut === 'CONSOLIDÉ'}
                                                            inputStyle={{ width: '110px', textAlign: 'right' }}
                                                            placeholder={hypotheseId ? t('enterPlaceholder') : t('notGenerated')} />
                                                        {hypotheseId && statut !== 'CONSOLIDÉ' && (
                                                            <>
                                                                <Button icon="pi pi-check" rounded text severity="success" size="small"
                                                                    style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                    tooltip={t('validateSaisie') || 'Valider'}
                                                                    disabled={pendingSaisie[hypotheseId] === undefined}
                                                                    onClick={() => {
                                                                        const val = pendingSaisie[hypotheseId];
                                                                        handleSaisirMontant(hypotheseId, val !== undefined ? val : null);
                                                                        setPendingSaisie(prev => { const n = { ...prev }; delete n[hypotheseId]; return n; });
                                                                    }} />
                                                                <Button icon="pi pi-times" rounded text severity="danger" size="small"
                                                                    style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                    tooltip={t('clearSaisie') || 'Effacer'}
                                                                    disabled={(montantSaisi === null || montantSaisi === undefined) && pendingSaisie[hypotheseId] === undefined}
                                                                    onClick={() => {
                                                                        handleSaisirMontant(hypotheseId, null);
                                                                        setPendingSaisie(prev => { const n = { ...prev }; delete n[hypotheseId]; return n; });
                                                                    }} />
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center', fontSize: '0.75rem' }}>
                                                    {assignedFacteurs.length > 0 ? (
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                                                            {assignedFacteurs.map((f: any) => (
                                                                <span key={f.id} style={{
                                                                    padding: '0.1rem 0.4rem', borderRadius: '8px',
                                                                    background: isDarkMode ? 'rgba(76, 175, 80, 0.15)' : 'rgba(76, 175, 80, 0.08)',
                                                                    color: isDarkMode ? '#81c784' : '#2e7d32', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer'
                                                                }} onClick={(e) => handleFacteurBadgeClick(e, f, annee)}>
                                                                    {f.code}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    ) : (<span style={{ color: '#999' }}>-</span>)}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                    {statut ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                                                            background: statut === 'CONSOLIDÉ' ? '#FF9800' : statut === 'GENEREE' ? '#4CAF50' : statut === 'SAISIE' ? '#2196F3' : statut === 'ERREUR' ? '#f44336' : '#9e9e9e',
                                                            color: 'white'
                                                        }}>{statut}</span>
                                                    ) : <span style={{ color: '#999' }}>-</span>}
                                                </td>
                                                <td style={{ padding: '10px 16px', fontSize: '0.82rem', color: statut === 'ERREUR' ? '#f44336' : (isDarkMode ? '#b0b0b0' : '#666') }}>
                                                    {observations || '-'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </Dialog>

            {/* Overlay facteur */}
            {overlayFacteur && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9998 }} onClick={() => setOverlayFacteur(null)}>
                    <div style={{
                        position: 'fixed', top: overlayPosition.top, left: overlayPosition.left, zIndex: 9999,
                        background: isDarkMode ? '#1e3a5f' : '#ffffff', border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
                        borderRadius: '8px', padding: '1rem', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', minWidth: '220px'
                    }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ fontWeight: 700, marginBottom: '0.5rem', color: isDarkMode ? '#e0e0e0' : '#333', fontSize: '0.9rem' }}>
                            <i className="pi pi-sliders-h" style={{ marginRight: '0.5rem', color: '#FF9800' }} />
                            {overlayFacteur.facteur.code} — {overlayFacteur.facteur.libelle}
                        </div>
                        <div style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem',
                            background: isDarkMode ? 'rgba(255, 152, 0, 0.08)' : 'rgba(255, 152, 0, 0.06)',
                            borderRadius: '6px', border: '1px solid rgba(255, 152, 0, 0.2)'
                        }}>
                            <span style={{ fontWeight: 600, color: isDarkMode ? '#64b5f6' : '#1976d2' }}>{overlayFacteur.annee}</span>
                            {overlayFacteur.valeur ? (
                                <span style={{ fontWeight: 700, color: isDarkMode ? '#81c784' : '#2e7d32', fontSize: '1rem' }}>
                                    {new Intl.NumberFormat('fr-FR').format(overlayFacteur.valeur.valeur)}
                                    <span style={{ fontSize: '0.75rem', color: isDarkMode ? '#8b9dc3' : '#888', marginLeft: '0.3rem' }}>{overlayFacteur.facteur.uniteDeMesure}</span>
                                </span>
                            ) : (
                                <span style={{ color: '#999', fontSize: '0.85rem' }}>{t('noValue')}</span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Dialog écran facteurs */}
            <Dialog visible={showFacteursScreen} style={{ width: '750px', maxWidth: '95vw' }}
                header={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <i className="pi pi-sliders-h" style={{ fontSize: '1.2rem', color: '#FF9800' }} />
                        <span>
                            {facteurDetailView
                                ? `${facteurDetailView.code} — ${facteurDetailView.libelle}`
                                : `Facteurs — ${selectedRubrique?.libelle || ''}`
                            }
                        </span>
                        {facteurDetailView && (
                            <Button icon="pi pi-arrow-left" rounded text severity="secondary"
                                onClick={() => { setFacteurDetailView(null); setFacteurValeurs([]); }}
                                tooltip={t('returnToList')} style={{ marginLeft: 'auto' }} />
                        )}
                    </div>
                }
                modal onHide={() => { setShowFacteursScreen(false); setFacteurDetailView(null); }}>
                {/* VUE LISTE */}
                {!facteurDetailView && (
                    <div>
                        {loadingAllFacteurs ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#FF9800' }} />
                            </div>
                        ) : allFacteurs.length === 0 ? (
                            <p style={{ color: '#999', fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>{t('noFactorAvailable')}</p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', borderRadius: '8px', overflow: 'hidden' }}>
                                <thead>
                                    <tr style={{ background: isDarkMode ? '#1e3a5f' : '#FF9800', color: 'white' }}>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>{t('codeColumn')}</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600 }}>{t('labelColumn')}</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>{t('unitColumn')}</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600, width: '100px' }}>{t('actionColumn')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allFacteurs.map((facteur: any, idx: number) => {
                                        const isAssigned = assignedFacteurs.some((a: any) => a.id === facteur.id);
                                        return (
                                            <tr key={facteur.id} style={{
                                                background: idx % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                                borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8', cursor: 'pointer'
                                            }} onClick={() => handleViewFacteurDetail(facteur)}>
                                                <td style={{ padding: '10px 12px', fontWeight: 700, color: isDarkMode ? '#64b5f6' : '#1976d2', fontFamily: 'monospace' }}>{facteur.code}</td>
                                                <td style={{ padding: '10px 12px', color: isDarkMode ? '#e0e0e0' : '#333', fontWeight: 500 }}>{facteur.libelle}</td>
                                                <td style={{ padding: '10px 12px', textAlign: 'center', fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#888' }}>{facteur.uniteDeMesure}</td>
                                                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                                                        {isAssigned && (
                                                            <span style={{ padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, background: '#4CAF50', color: 'white' }}>
                                                                <i className="pi pi-check" style={{ fontSize: '0.6rem' }} />
                                                            </span>
                                                        )}
                                                        <Button icon="pi pi-eye" rounded text severity="info" tooltip={t('viewValues')}
                                                            onClick={(e) => { e.stopPropagation(); handleViewFacteurDetail(facteur); }}
                                                            style={{ width: '2rem', height: '2rem' }} />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* VUE DÉTAIL — Valeurs filtrées par horizon de projection */}
                {facteurDetailView && (() => {
                    const minYear = currentYear;
                    const maxYear = currentYear + horizonGlobal - 1;
                    const filteredValeurs = facteurValeurs.filter(v => v.annee >= minYear && v.annee <= maxYear);

                    return (
                        <div>
                            {/* Boutons Ajouter / Retirer le facteur de la rubrique */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem', gap: '0.5rem' }}>
                                {assignedFacteurs.some((a: any) => a.id === facteurDetailView.id) ? (
                                    <Button label={t('removeBtn')} icon="pi pi-times" severity="danger" outlined size="small"
                                        onClick={() => handleDesassignerFacteur(facteurDetailView.id)} />
                                ) : (
                                    <Button label={t('addBtn')} icon="pi pi-plus" severity="warning" outlined size="small"
                                        onClick={() => handleAssignerFacteurRubrique(facteurDetailView.id)} />
                                )}
                            </div>

                            {loadingFacteurValeurs ? (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#FF9800' }} />
                                </div>
                            ) : filteredValeurs.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                                    <i className="pi pi-inbox" style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }} />
                                    {t('noValuesForProjectionYears')} ({minYear}-{maxYear}).
                                </div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', borderRadius: '8px', overflow: 'hidden' }}>
                                    <thead>
                                        <tr style={{ background: isDarkMode ? '#1e3a5f' : '#FF9800', color: 'white' }}>
                                            <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600 }}>Année</th>
                                            <th style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>Valeur ({facteurDetailView.uniteDeMesure})</th>
                                            <th style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600, width: '120px' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredValeurs.map((v, idx) => (
                                            <tr key={v.id} style={{
                                                background: idx % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                                borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8'
                                            }}>
                                                <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 600, color: isDarkMode ? '#64b5f6' : '#1976d2' }}>{v.annee}</td>
                                                <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                                                    {editingValeurId === v.id ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                                                            <InputNumber value={editingValeurValue} onValueChange={(e) => setEditingValeurValue(e.value ?? null)} mode="decimal" locale="fr-FR" inputStyle={{ width: '110px', textAlign: 'right' }} />
                                                            <Button icon="pi pi-check" rounded text severity="success" onClick={() => handleSaveEditValeur(v.id)} style={{ width: '1.8rem', height: '1.8rem' }} />
                                                            <Button icon="pi pi-times" rounded text severity="secondary" onClick={() => setEditingValeurId(null)} style={{ width: '1.8rem', height: '1.8rem' }} />
                                                        </div>
                                                    ) : (
                                                        <span style={{ fontWeight: 600, color: isDarkMode ? '#81c784' : '#2e7d32' }}>
                                                            {new Intl.NumberFormat('fr-FR').format(v.valeur)}
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                                    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center' }}>
                                                        <Button icon="pi pi-pencil" rounded text severity="warning" tooltip={t('modifyTooltip')}
                                                            onClick={() => { setEditingValeurId(v.id); setEditingValeurValue(v.valeur); }}
                                                            style={{ width: '2rem', height: '2rem' }} disabled={editingValeurId !== null} />
                                                        <Button icon="pi pi-trash" rounded text severity="danger" tooltip={t('deleteTooltip')}
                                                            onClick={() => handleDeleteValeur(v.id)}
                                                            style={{ width: '2rem', height: '2rem' }} disabled={editingValeurId !== null} />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    );
                })()}
            </Dialog>
        </div>
    );
}
