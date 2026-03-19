import React, { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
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

interface ProjectionAnnee {
    annee: number;
    montantProjete: number | null;
    montantSaisi: number | null;
    montantConsolide: number | null;
    fiabilite: number | null;
    statut: string | null;
    observations: string | null;
    hypotheseId: string | null;
}

interface RubriqueConsolidation {
    id: string;
    code: string;
    libelle: string;
    regieCode: string | null;
    regieLibelle: string | null;
    regieId: string | null;
    projections: ProjectionAnnee[];
}

interface RegieOption {
    id: string;
    code: string;
    libelle: string;
}

export default function ConsolidationPage() {
    const { isDarkMode } = useTheme();
    const { t } = useLanguage();
    const { user } = useAuth();
    const toast = useRef<Toast>(null);

    const [rubriques, setRubriques] = useState<RubriqueConsolidation[]>([]);
    const [loading, setLoading] = useState(true);
    const [horizonGlobal, setHorizonGlobal] = useState<number>(5);

    // Filtre par régie
    const [regies, setRegies] = useState<RegieOption[]>([]);
    const [selectedRegieFilter, setSelectedRegieFilter] = useState<string | null>(null);

    // Consolidation par régie en cours
    const [consolidatingRegie, setConsolidatingRegie] = useState(false);
    const [annullingRegie, setAnnullingRegie] = useState(false);

    // Dialog détail
    const [selectedRubrique, setSelectedRubrique] = useState<RubriqueConsolidation | null>(null);
    const [showDetailDialog, setShowDetailDialog] = useState(false);
    const [horizonIndividuel, setHorizonIndividuel] = useState<number>(5);
    const [consolidatingRubrique, setConsolidatingRubrique] = useState(false);
    const [annullingRubrique, setAnnullingRubrique] = useState(false);

    const isAdmin = user?.role === 'ADMINISTRATEUR';
    const isAgentCentral = user?.role === 'AGENT_CENTRAL';

    const currentYear = new Date().getFullYear();
    const annees = Array.from({ length: horizonGlobal }, (_, i) => currentYear + i);
    const anneesDialog = Array.from({ length: horizonIndividuel }, (_, i) => currentYear + i);

    const [activeCadrageId, setActiveCadrageId] = useState<string | null>(null);

    useEffect(() => {
        // Charger l'horizon depuis le cadrage actif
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
        loadRegies();
    }, []);

    useEffect(() => {
        if (activeCadrageId) {
            loadRubriques();
        }
    }, [activeCadrageId]);

    const loadRegies = async () => {
        try {
            const res = await api.get('/admin/regies');
            setRegies(res.data);
        } catch {
            // non-bloquant
        }
    };

    const loadRubriques = async () => {
        try {
            setLoading(true);
            const res = await api.get('/projection/rubriques-cadrage', {
                params: { cadrageId: activeCadrageId }
            });
            setRubriques(res.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Impossible de charger les rubriques', life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    // ──────────────────────────────────────────────────────────────
    // Consolider/annuler TOUTE une rubrique (bouton du dialog header)
    // ──────────────────────────────────────────────────────────────
    const handleConsoliderRubrique = async () => {
        if (!selectedRubrique) return;
        setConsolidatingRubrique(true);
        try {
            await api.post(`/projection/consolider-rubrique/${selectedRubrique.id}`);
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('consolidationSuccess'), life: 3000 });
            await loadRubriques();
            setShowDetailDialog(false);
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error?.response?.data?.message || t('error'), life: 4000 });
        } finally {
            setConsolidatingRubrique(false);
        }
    };

    const handleAnnulerConsolidationRubrique = async () => {
        if (!selectedRubrique) return;
        setAnnullingRubrique(true);
        try {
            await api.post(`/projection/annuler-consolidation-rubrique/${selectedRubrique.id}`);
            toast.current?.show({ severity: 'info', summary: t('cancelledLabel'), detail: t('consolidationCancelled'), life: 3000 });
            await loadRubriques();
            setShowDetailDialog(false);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Erreur lors de l\'annulation', life: 3000 });
        } finally {
            setAnnullingRubrique(false);
        }
    };

    // ──────────────────────────────────────────────────────────────
    // Consolider/annuler TOUTE une régie
    // ──────────────────────────────────────────────────────────────
    const confirmConsoliderRegie = () => {
        const regieLabel = regies.find(r => r.id === selectedRegieFilter)?.libelle || 'la régie';
        confirmDialog({
            message: `${t('confirmConsolidationMsg')} "${regieLabel}" ?`,
            header: t('confirmConsolidationHeader'),
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: t('consolidateBtn'),
            rejectLabel: t('cancel'),
            accept: handleConsoliderRegie
        });
    };

    const confirmAnnulerRegie = () => {
        const regieLabel = regies.find(r => r.id === selectedRegieFilter)?.libelle || 'la régie';
        confirmDialog({
            message: `${t('confirmCancelMsg')} "${regieLabel}" ?`,
            header: 'Confirmation d\'annulation',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: t('cancelConsolidation'),
            rejectLabel: 'Retour',
            accept: handleAnnulerConsolidationRegie
        });
    };

    const handleConsoliderRegie = async () => {
        if (!selectedRegieFilter) return;
        setConsolidatingRegie(true);
        try {
            const res = await api.post(`/projection/consolider-regie/${selectedRegieFilter}`, null, {
                params: { cadrageId: activeCadrageId }
            });
            const nb = res.data?.consolidated ?? 0;
            const skipped = res.data?.skipped ?? 0;
            if (skipped > 0) {
                toast.current?.show({ severity: 'warn', summary: t('success'),
                    detail: `${nb} ${t('hypothesesConsolidated')}, ${skipped} ignorée(s) (erreur/pas de données)`, life: 5000 });
            } else {
                toast.current?.show({ severity: 'success', summary: t('success'), detail: `${nb} ${t('hypothesesConsolidated')}`, life: 3000 });
            }
            await loadRubriques();
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: error?.response?.data?.message || t('error'), life: 4000 });
        } finally {
            setConsolidatingRegie(false);
        }
    };

    const handleAnnulerConsolidationRegie = async () => {
        if (!selectedRegieFilter) return;
        setAnnullingRegie(true);
        try {
            const res = await api.post(`/projection/annuler-consolidation-regie/${selectedRegieFilter}`, null, {
                params: { cadrageId: activeCadrageId }
            });
            const nb = res.data?.cancelled ?? 0;
            toast.current?.show({ severity: 'info', summary: t('cancelledLabel'), detail: `${nb} ${t('consolidationsCancelled')}`, life: 3000 });
            await loadRubriques();
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: 'Erreur lors de l\'annulation', life: 3000 });
        } finally {
            setAnnullingRegie(false);
        }
    };

    const formatMontant = (val: number | null | undefined): string => {
        if (val === null || val === undefined) return '-';
        return new Intl.NumberFormat('fr-FR', { style: 'decimal', maximumFractionDigits: 0 }).format(val);
    };

    const getBudgetFinal = (p: ProjectionAnnee): number | null => {
        if (p.montantConsolide !== null && p.montantConsolide !== undefined) return p.montantConsolide;
        if (p.montantSaisi !== null && p.montantSaisi !== undefined) return p.montantSaisi;
        return p.montantProjete;
    };

    const openDetail = (rubrique: RubriqueConsolidation) => {
        setSelectedRubrique(rubrique);
        setShowDetailDialog(true);
    };

    // Rubriques filtrées par régie
    const selectedRegieCode = selectedRegieFilter
        ? regies.find(r => r.id === selectedRegieFilter)?.code
        : null;
    const rubriquesFiltered = selectedRegieCode
        ? rubriques.filter(r => r.regieCode === selectedRegieCode)
        : rubriques;

    const cardStyle: React.CSSProperties = {
        background: isDarkMode ? '#1e3a5f' : '#ffffff',
        border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
        borderRadius: '8px'
    };

    const isRubriqueFullyConsolidated = (rub: RubriqueConsolidation) =>
        rub.projections.length > 0 && rub.projections.every(p => p.statut === 'CONSOLIDÉ');

    const selectedRubriqueFullyConsolidated = selectedRubrique
        ? isRubriqueFullyConsolidated(selectedRubrique)
        : false;

    const regieOptions = [
        { id: '', code: '', libelle: t('allAgenciesOption') },
        ...regies
    ];

    return (
        <div style={{ padding: '1.5rem' }}>
            <style>{buttonCenterStyle}</style>
            <Toast ref={toast} />
            <ConfirmDialog />

            {/* ─── En-tête ─────────────────────────────────────────────── */}
            <div style={{
                background: isDarkMode ? '#1e3a5f' : '#f8f9fa',
                borderBottom: '2px solid #FF9800',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem',
                borderRadius: '8px'
            }}>
                {/* Ligne 1 : titre + méta */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <i className="pi pi-verified" style={{ color: '#FF9800', fontSize: '1.3rem', flexShrink: 0 }} />
                    <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 700, color: isDarkMode ? '#ffffff' : '#1a1a2e' }}>
                        {t('consolidationHeader')}
                    </h2>
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginLeft: '0.5rem', fontSize: '0.88rem', color: isDarkMode ? '#8b9dc3' : '#666', alignItems: 'center' }}>
                        <span><strong>{t('exerciseHeaderConsol')}</strong> {currentYear}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <strong>{t('frameworkHeaderConsol')}</strong> {currentYear} – {currentYear + horizonGlobal - 1}
                            {/* Statut global : nb rubriques consolidées */}
                            {rubriques.length > 0 && (
                                <span style={{
                                    padding: '0.1rem 0.5rem', borderRadius: '10px',
                                    fontSize: '0.72rem', fontWeight: 600,
                                    background: rubriques.every(isRubriqueFullyConsolidated) ? '#FF9800' : '#4CAF50',
                                    color: 'white'
                                }}>
                                    {rubriques.filter(isRubriqueFullyConsolidated).length}/{rubriques.length} {t('consolidatedCount')}
                                </span>
                            )}
                        </span>
                        <span><strong>{t('userLabel')}</strong> {user ? `${user.prenoms} ${user.nom}` : 'Agent Central'}</span>
                    </div>
                </div>

                {/* Ligne 2 : contrôles — toujours présente, layout fixe */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'nowrap', minHeight: '38px' }}>
                    {/* Horizon */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                        <i className="pi pi-calendar" style={{ color: isDarkMode ? '#8b9dc3' : '#888', fontSize: '0.82rem' }} />
                        <strong style={{ fontSize: '0.82rem', color: isDarkMode ? '#8b9dc3' : '#666', whiteSpace: 'nowrap' }}>{t('horizonLabel2')}</strong>
                        {isAdmin ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                <Button icon="pi pi-minus" rounded text size="small"
                                    onClick={() => setHorizonGlobal(Math.max(1, horizonGlobal - 1))}
                                    style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', color: isDarkMode ? '#fff' : '#1a1a2e' }}>
                                    {horizonGlobal}
                                </span>
                                <Button icon="pi pi-plus" rounded text size="small"
                                    onClick={() => setHorizonGlobal(Math.min(15, horizonGlobal + 1))}
                                    style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                            </div>
                        ) : (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: isDarkMode ? '#fff' : '#1a1a2e' }}>
                                {horizonGlobal}
                                <i className="pi pi-lock" style={{ fontSize: '0.7rem', color: '#FF9800' }} title={t('definedByAdmin')} />
                            </span>
                        )}
                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#888', fontSize: '0.82rem' }}>{t('yearsUnit')}</span>
                    </div>

                    {/* Séparateur */}
                    <div style={{ width: '1px', height: '22px', background: isDarkMode ? '#2c4a6a' : '#ddd', flexShrink: 0 }} />

                    {/* Filtre régie */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                        <i className="pi pi-building" style={{ color: isDarkMode ? '#8b9dc3' : '#888', fontSize: '0.82rem' }} />
                        <strong style={{ fontSize: '0.82rem', color: isDarkMode ? '#8b9dc3' : '#666', whiteSpace: 'nowrap' }}>{t('agencyFilterHeaderConsol')}</strong>
                        <Dropdown
                            value={selectedRegieFilter || ''}
                            onChange={e => setSelectedRegieFilter(e.value || null)}
                            options={regieOptions}
                            optionLabel="libelle"
                            optionValue="id"
                            style={{ minWidth: '170px' }}
                            placeholder={t('allAgenciesOption')}
                        />
                    </div>

                    {/* Boutons régie — toujours dans le flux, visibles selon condition */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.25rem', opacity: (selectedRegieFilter && isAgentCentral) ? 1 : 0, pointerEvents: (selectedRegieFilter && isAgentCentral) ? 'all' : 'none', transition: 'opacity 0.15s ease' }}>
                        <Button
                            label={t('consolidateBtn')}
                            icon={consolidatingRegie ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'}
                            severity="warning"
                            onClick={confirmConsoliderRegie}
                            disabled={consolidatingRegie || annullingRegie}
                            style={{ fontWeight: 600 }}
                        />
                        <Button
                            label={t('cancel')}
                            icon={annullingRegie ? 'pi pi-spin pi-spinner' : 'pi pi-undo'}
                            severity="danger"
                            outlined
                            onClick={confirmAnnulerRegie}
                            disabled={consolidatingRegie || annullingRegie}
                            style={{ fontWeight: 600 }}
                        />
                    </div>
                </div>
            </div>

            {/* ─── Tableau principal ───────────────────────────────────── */}
            <Card style={cardStyle}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#FF9800' }} />
                        <p style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('loadingBudgetLines')}</p>
                    </div>
                ) : rubriquesFiltered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>
                        <i className="pi pi-inbox" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block', color: '#FF9800' }} />
                        Aucune rubrique avec des projections à consolider.
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                            <thead>
                                <tr style={{ background: isDarkMode ? '#1e3a5f' : '#FF9800', color: 'white' }}>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('budgetLineColumn')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('agencyColumn')}</th>
                                    {annees.map(a => (
                                        <th key={a} style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600 }}>
                                            Projection {a}
                                        </th>
                                    ))}
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '70px' }}>{t('detailColumn')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rubriquesFiltered.map((rub, idx) => {
                                    const fullyConsolidated = isRubriqueFullyConsolidated(rub);
                                    return (
                                        <tr key={rub.id} style={{
                                            background: idx % 2 === 0
                                                ? (isDarkMode ? '#152238' : '#ffffff')
                                                : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                            borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8'
                                        }}>
                                            <td style={{ padding: '10px 16px', fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    <span style={{ fontFamily: 'monospace', color: isDarkMode ? '#64b5f6' : '#1976d2' }}>
                                                        {rub.code}
                                                    </span>
                                                    <span>— {rub.libelle}</span>
                                                    {fullyConsolidated && (
                                                        <span style={{
                                                            padding: '0.1rem 0.45rem', borderRadius: '10px',
                                                            fontSize: '0.7rem', fontWeight: 600,
                                                            background: '#FF9800', color: 'white',
                                                            display: 'inline-flex', alignItems: 'center', gap: '0.2rem'
                                                        }}>
                                                            <i className="pi pi-lock" style={{ fontSize: '0.6rem' }} />
                                                            CONSOLIDÉ
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ padding: '10px 16px', fontSize: '0.82rem', color: isDarkMode ? '#8b9dc3' : '#888', whiteSpace: 'nowrap' }}>
                                                {rub.regieLibelle || '-'}
                                            </td>
                                            {annees.map(annee => {
                                                const proj = rub.projections?.find(p => p.annee === annee);
                                                const budget = proj ? getBudgetFinal(proj) : null;
                                                const isConsolide = proj?.statut === 'CONSOLIDÉ';
                                                return (
                                                    <td key={annee} style={{
                                                        padding: '10px 16px', textAlign: 'right', fontWeight: 600,
                                                        color: isConsolide ? '#FF9800' : (budget && budget > 0 ? (isDarkMode ? '#81c784' : '#2e7d32') : (isDarkMode ? '#e0e0e0' : '#333'))
                                                    }}>
                                                        {formatMontant(budget)}
                                                        {isConsolide && <i className="pi pi-check-circle" style={{ marginLeft: '0.3rem', fontSize: '0.7rem', color: '#FF9800' }} />}
                                                    </td>
                                                );
                                            })}
                                            <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                <Button
                                                    icon="pi pi-eye"
                                                    rounded text severity="info"
                                                    tooltip="Détail"
                                                    onClick={() => openDetail(rub)}
                                                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* ─── Dialog détail consolidation ─────────────────────────── */}
            <Dialog
                visible={showDetailDialog}
                style={{ width: '1100px', maxWidth: '98vw' }}
                header={
                    selectedRubrique ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', width: '100%' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                                <i className="pi pi-verified" style={{ fontSize: '1.2rem', color: '#FF9800' }} />
                                <span>{t('consolidationDialogPrefix')} {selectedRubrique.code} – {selectedRubrique.libelle}</span>
                                <span style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#888' }}>
                                    ({selectedRubrique.regieLibelle || 'N/A'})
                                </span>
                                {selectedRubriqueFullyConsolidated && (
                                    <span style={{
                                        padding: '0.15rem 0.5rem', borderRadius: '12px',
                                        fontSize: '0.75rem', fontWeight: 600,
                                        background: '#FF9800', color: 'white'
                                    }}>
                                        <i className="pi pi-lock" style={{ marginRight: '0.3rem', fontSize: '0.7rem' }} />
                                        CONSOLIDÉ
                                    </span>
                                )}
                            </div>
                            {/* Boutons d'action dans le header du dialog */}
                            {isAgentCentral && (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {!selectedRubriqueFullyConsolidated && (
                                        <Button
                                            label="Consolider"
                                            icon={consolidatingRubrique ? 'pi pi-spin pi-spinner' : 'pi pi-check'}
                                            severity="warning"
                                            size="small"
                                            onClick={handleConsoliderRubrique}
                                            disabled={consolidatingRubrique || annullingRubrique}
                                            style={{ fontWeight: 600 }}
                                        />
                                    )}
                                    {selectedRubrique.projections.some(p => p.statut === 'CONSOLIDÉ') && (
                                        <Button
                                            label={t('cancel')}
                                            icon={annullingRubrique ? 'pi pi-spin pi-spinner' : 'pi pi-undo'}
                                            severity="danger"
                                            size="small"
                                            outlined
                                            onClick={handleAnnulerConsolidationRubrique}
                                            disabled={consolidatingRubrique || annullingRubrique}
                                            style={{ fontWeight: 600 }}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    ) : null
                }
                modal
                onHide={() => setShowDetailDialog(false)}
            >
                {selectedRubrique && (
                    <div>
                        {/* Contrôles */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '1.5rem',
                            flexWrap: 'wrap', marginBottom: '1.5rem', padding: '1rem',
                            background: isDarkMode ? '#152238' : '#fafafa',
                            borderRadius: '8px', border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <i className="pi pi-calendar" style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }} />
                                <strong style={{ fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('horizonLabel2')}</strong>
                                {isAdmin ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Button icon="pi pi-minus" rounded text size="small"
                                            onClick={() => setHorizonIndividuel(Math.max(1, horizonIndividuel - 1))}
                                            style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                        <span style={{ minWidth: '35px', textAlign: 'center', fontWeight: 700, fontSize: '1rem', color: isDarkMode ? '#fff' : '#1a1a2e' }}>
                                            {horizonIndividuel}
                                        </span>
                                        <Button icon="pi pi-plus" rounded text size="small"
                                            onClick={() => setHorizonIndividuel(Math.min(15, horizonIndividuel + 1))}
                                            style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
                                    </div>
                                ) : (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, color: isDarkMode ? '#fff' : '#1a1a2e' }}>
                                        {horizonIndividuel}
                                        <i className="pi pi-lock" style={{ fontSize: '0.75rem', color: '#FF9800' }} title="Défini par l'administrateur" />
                                    </span>
                                )}
                                <span style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.85rem' }}>ans</span>
                            </div>
                            <div style={{
                                marginLeft: 'auto', padding: '0.5rem 1rem',
                                background: isDarkMode ? 'rgba(255, 152, 0, 0.1)' : 'rgba(255, 152, 0, 0.08)',
                                borderRadius: '8px', border: '1px solid rgba(255, 152, 0, 0.3)',
                                fontSize: '0.82rem', color: '#FF9800', display: 'flex', alignItems: 'center', gap: '0.4rem'
                            }}>
                                <i className="pi pi-info-circle" />
                                Cliquez sur «&nbsp;Consolider&nbsp;» pour valider tous les montants de la rubrique. Seul l'agent central peut annuler.
                            </div>
                        </div>

                        {/* Tableau */}
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', borderRadius: '8px', overflow: 'hidden' }}>
                                <thead>
                                    <tr style={{ background: isDarkMode ? '#1e3a5f' : '#FF9800', color: 'white' }}>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '80px' }}>{t('yearColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, width: '160px' }}>{t('projectedAmountColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '110px' }}>{t('reliabilityColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, width: '160px' }}>{t('manualAmountColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, width: '160px' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.3rem' }}>
                                                <i className="pi pi-verified" style={{ fontSize: '0.85rem' }} />
                                                Budget final
                                            </span>
                                        </th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '100px' }}>{t('statusColumn')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('observationsColumn')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {anneesDialog.map((annee, idx) => {
                                        const proj = selectedRubrique.projections?.find(p => p.annee === annee);
                                        const montantProjete = proj?.montantProjete ?? null;
                                        const fiabilite = proj?.fiabilite ?? null;
                                        const montantSaisi = proj?.montantSaisi ?? null;
                                        const statut = proj?.statut ?? null;
                                        const observations = proj?.observations ?? null;
                                        const budgetFinal = proj ? getBudgetFinal(proj) : null;

                                        return (
                                            <tr key={annee} style={{
                                                background: idx % 2 === 0 ? (isDarkMode ? '#152238' : '#ffffff') : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                                borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8'
                                            }}>
                                                <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 700, color: isDarkMode ? '#64b5f6' : '#1976d2' }}>{annee}</td>
                                                <td style={{ padding: '10px 16px', textAlign: 'right', fontWeight: 600, color: montantProjete && montantProjete > 0 ? (isDarkMode ? '#81c784' : '#2e7d32') : (isDarkMode ? '#e0e0e0' : '#333') }}>
                                                    {formatMontant(montantProjete)}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                    {fiabilite !== null ? (
                                                        <span style={{
                                                            padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 600,
                                                            background: fiabilite >= 80 ? 'rgba(76, 175, 80, 0.15)' : fiabilite >= 50 ? 'rgba(255, 152, 0, 0.15)' : 'rgba(244, 67, 54, 0.15)',
                                                            color: fiabilite >= 80 ? '#4CAF50' : fiabilite >= 50 ? '#FF9800' : '#f44336'
                                                        }}>
                                                            {fiabilite.toFixed(0)}%
                                                        </span>
                                                    ) : <span style={{ color: '#999' }}>-</span>}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'right', color: isDarkMode ? '#b0b0b0' : '#555' }}>
                                                    {formatMontant(montantSaisi)}
                                                </td>
                                                <td style={{
                                                    padding: '10px 16px', textAlign: 'right', fontWeight: 700, fontSize: '0.95rem',
                                                    color: statut === 'CONSOLIDÉ' ? '#FF9800' : (budgetFinal && budgetFinal > 0 ? (isDarkMode ? '#81c784' : '#2e7d32') : (isDarkMode ? '#e0e0e0' : '#333'))
                                                }}>
                                                    {formatMontant(budgetFinal)}
                                                    {statut === 'CONSOLIDÉ' && <i className="pi pi-check-circle" style={{ marginLeft: '0.3rem', fontSize: '0.7rem', color: '#FF9800' }} />}
                                                </td>
                                                <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                    {statut ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600,
                                                            background: statut === 'CONSOLIDÉ' ? '#FF9800' : statut === 'GENEREE' ? '#4CAF50' : statut === 'SAISIE' ? '#2196F3' : statut === 'ERREUR' ? '#f44336' : '#9e9e9e',
                                                            color: 'white'
                                                        }}>
                                                            {statut}
                                                        </span>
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
        </div>
    );
}
