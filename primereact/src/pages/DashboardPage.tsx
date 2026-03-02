import { useState, useEffect, useCallback, useRef } from 'react';
import { Chart } from 'primereact/chart';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../service/api';

interface RubriqueOption {
    id: string;
    code: string;
    libelle: string;
    regieCode: string | null;
    regieLibelle: string | null;
    nbProjections: number;
    nbHistorique: number;
}

interface HistoriqueItem {
    annee: number;
    montant: number;
    type: string;
}

interface ProjectionItem {
    annee: number;
    montant: number;
    montantSaisi: number | null;
    montantConsolide: number | null;
    fiabilite: number | null;
    statut: string;
    type: string;
}

interface RubriqueDetail {
    id: string;
    code: string;
    libelle: string;
    regieCode: string | null;
    regieLibelle: string | null;
    historique: HistoriqueItem[];
    projections: ProjectionItem[];
}

interface KpiData {
    label: string;
    value: string;
    icon: string;
    color: string;
    change: string;
}

export default function DashboardPage() {
    const { isDarkMode } = useTheme();
    const { user } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);

    const [rubriques, setRubriques] = useState<RubriqueOption[]>([]);
    const [selectedRubriqueId, setSelectedRubriqueId] = useState<string | null>(null);
    const [rubriqueDetail, setRubriqueDetail] = useState<RubriqueDetail | null>(null);
    const [loading, setLoading] = useState(false);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [kpis, setKpis] = useState<KpiData[]>([
        { label: t('lastRevenue'), value: '-', icon: 'pi pi-chart-line', color: '#1976d2', change: '' },
        { label: t('lastProjection'), value: '-', icon: 'pi pi-trending-up', color: '#26a69a', change: '' },
        { label: t('averageGrowth'), value: '-', icon: 'pi pi-percentage', color: '#f57c00', change: '' },
        { label: t('reliability'), value: '-', icon: 'pi pi-check-circle', color: '#7b1fa2', change: '' }
    ]);

    const userRole = user?.role;
    const isAdmin = userRole === 'ADMINISTRATEUR';
    const isAgentCentral = userRole === 'AGENT_CENTRAL';

    // --- État admin : horizon ---
    const [horizonAdmin, setHorizonAdmin] = useState<number>(5);
    const [savingHorizon, setSavingHorizon] = useState(false);

    // --- État agent central : cadrages ---
    const [cadrages, setCadrages] = useState<any[]>([]);
    const [selectedCadrageId, setSelectedCadrageId] = useState<string | null>(null);
    const [settingCadrage, setSettingCadrage] = useState(false);
    const [loadingCadrages, setLoadingCadrages] = useState(false);

    // Fonctionnalités pour ADMINISTRATEUR
    const fonctionnalitesAdmin = [
        {
            titre: t('adminRefDataTitle'),
            description: t('adminRefDataDesc'),
            icon: 'pi pi-cog',
            color: '#2196F3',
            link: '/donnees-reference'
        },
        {
            titre: t('adminFiscalYearTitle'),
            description: t('adminFiscalYearDesc'),
            icon: 'pi pi-calendar-plus',
            color: '#4CAF50',
            link: '/exercice-budgetaire'
        },
        {
            titre: t('adminFrameworkTitle'),
            description: t('adminFrameworkDesc'),
            icon: 'pi pi-compass',
            color: '#FF9800',
            link: '/cadrage'
        }
    ];

    // Fonctionnalités pour AGENT_CENTRAL
    const fonctionnalitesAgentCentral = [
        {
            titre: t('agentLoadFramework'),
            description: t('agentLoadFrameworkDesc'),
            icon: 'pi pi-download',
            color: '#2196F3',
            link: null
        },
        {
            titre: t('agentNotifyFramework'),
            description: t('agentNotifyFrameworkDesc'),
            icon: 'pi pi-bell',
            color: '#FF9800',
            link: null
        },
        {
            titre: t('agentConsolidate'),
            description: t('agentConsolidateDesc'),
            icon: 'pi pi-chart-pie',
            color: '#4CAF50',
            link: '/consolidation'
        },
        {
            titre: t('agentEditStates'),
            description: t('agentEditStatesDesc'),
            icon: 'pi pi-file-edit',
            color: '#9C27B0',
            link: null
        }
    ];

    // Fonctionnalités pour ANALYSTE_REGIE
    const fonctionnalitesAnalyste = [
        {
            titre: t('analystManageBudgetLines'),
            description: t('analystManageBudgetLinesDesc'),
            icon: 'pi pi-list',
            color: '#2196F3',
            link: '/rubrique'
        },
        {
            titre: t('analystManageFactors'),
            description: t('analystManageFactorsDesc'),
            icon: 'pi pi-sliders-h',
            color: '#FF9800',
            link: '/facteur'
        },
        {
            titre: t('analystGenerateProjections'),
            description: t('analystGenerateProjectionsDesc'),
            icon: 'pi pi-chart-line',
            color: '#4CAF50',
            link: '/projection-regie'
        }
    ];

    // Sélectionner les fonctionnalités selon le rôle
    let fonctionnalites: any[] = [];
    let roleTitle = '';
    let roleIcon = '';

    if (userRole === 'ADMINISTRATEUR') {
        fonctionnalites = fonctionnalitesAdmin;
        roleTitle = t('roleAdmin');
        roleIcon = 'pi pi-shield';
    } else if (userRole === 'AGENT_CENTRAL') {
        fonctionnalites = fonctionnalitesAgentCentral;
        roleTitle = t('roleCentralAgent');
        roleIcon = 'pi pi-user-edit';
    } else if (userRole === 'ANALYSTE_REGIE') {
        fonctionnalites = fonctionnalitesAnalyste;
        roleTitle = t('analystRole');
        roleIcon = 'pi pi-calculator';
    }

    const handleNavigate = (link: string | null) => {
        if (link) {
            navigate(link);
        }
    };

    // --- Charger l'horizon actuel pour Admin ---
    useEffect(() => {
        if (!isAdmin) return;
        const loadHorizon = async () => {
            try {
                const res = await api.get('/admin/cadrages');
                const actif = res.data.find((c: any) => c.statut === 'EN_ELABORATION');
                if (actif && actif.horizon) {
                    setHorizonAdmin(actif.horizon);
                }
            } catch (error) {
                console.error('Erreur chargement horizon:', error);
            }
        };
        loadHorizon();
    }, [isAdmin]);

    // --- Charger les cadrages pour Agent Central ---
    useEffect(() => {
        if (!isAgentCentral) return;
        const loadCadrages = async () => {
            try {
                setLoadingCadrages(true);
                const res = await api.get('/admin/cadrages');
                setCadrages(res.data);
                // Trouver le cadrage actif (EN_ELABORATION)
                const actif = res.data.find((c: any) => c.statut === 'EN_ELABORATION');
                if (actif) setSelectedCadrageId(actif.id);
            } catch (error) {
                console.error('Erreur chargement cadrages:', error);
            } finally {
                setLoadingCadrages(false);
            }
        };
        loadCadrages();
    }, [isAgentCentral]);

    // --- Définir le cadrage actif (Agent Central) ---
    const handleSetCadrageActif = async () => {
        if (!selectedCadrageId) return;
        try {
            setSettingCadrage(true);
            await api.put(`/projection/definir-cadrage-actif/${selectedCadrageId}`);
            toast.current?.show({ severity: 'success', summary: t('success'), detail: t('frameworkUpdated'), life: 3000 });
            // Recharger
            const res = await api.get('/admin/cadrages');
            setCadrages(res.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('frameworkUpdateFailed'), life: 3000 });
        } finally {
            setSettingCadrage(false);
        }
    };

    // Charger la liste des rubriques (pour ANALYSTE_REGIE et AGENT_CENTRAL)
    useEffect(() => {
        if (isAdmin) return;
        const loadRubriques = async () => {
            try {
                setLoading(true);
                const res = await api.get('/projection/all-rubriques');
                const filtered = res.data.filter((r: RubriqueOption) => r.nbProjections > 0);
                setRubriques(filtered);
                if (filtered.length > 0) {
                    setSelectedRubriqueId(filtered[0].id);
                }
            } catch (error) {
                console.error('Erreur chargement rubriques:', error);
            } finally {
                setLoading(false);
            }
        };
        loadRubriques();
    }, [isAdmin]);

    // Calculer KPIs à partir des données
    const computeKpis = useCallback((detail: RubriqueDetail): KpiData[] => {
        const hist = detail.historique || [];
        const proj = detail.projections || [];

        // Dernière recette historique
        const lastHist = hist.length > 0 ? hist[hist.length - 1] : null;
        const lastHistLabel = lastHist ? `${new Intl.NumberFormat('fr-FR').format(lastHist.montant)} M` : '-';
        const lastHistYear = lastHist ? `(${lastHist.annee})` : '';

        // Dernière projection (priorité: saisie > modèle)
        const lastProj = proj.length > 0 ? proj[proj.length - 1] : null;
        const lastProjMontant = lastProj ? (lastProj.montantSaisi ?? lastProj.montant) : null;
        const lastProjLabel = lastProjMontant !== null ? `${new Intl.NumberFormat('fr-FR').format(lastProjMontant)} M` : '-';
        const lastProjYear = lastProj ? `(${lastProj.annee})` : '';

        // Croissance moyenne des projections (utiliser saisie si disponible)
        let croissance = '-';
        if (proj.length >= 2) {
            const first = proj[0].montantSaisi ?? proj[0].montant;
            const last = proj[proj.length - 1].montantSaisi ?? proj[proj.length - 1].montant;
            if (first > 0) {
                const totalGrowth = ((last - first) / first) * 100;
                const avgGrowth = totalGrowth / (proj.length - 1);
                croissance = `${avgGrowth.toFixed(1)}%`;
            }
        } else if (hist.length > 0 && proj.length > 0) {
            const lastH = hist[hist.length - 1].montant;
            const firstP = proj[0].montantSaisi ?? proj[0].montant;
            if (lastH > 0) {
                const growth = ((firstP - lastH) / lastH) * 100;
                croissance = `${growth.toFixed(1)}%`;
            }
        }

        // Fiabilité moyenne
        const fiabilites = proj.filter(p => p.fiabilite !== null && p.fiabilite !== undefined).map(p => p.fiabilite!);
        let fiabiliteLabel = '-';
        if (fiabilites.length > 0) {
            const avg = fiabilites.reduce((a, b) => a + b, 0) / fiabilites.length;
            fiabiliteLabel = `${avg.toFixed(1)}%`;
        }

        return [
            { label: `${t('lastRevenue')} ${lastHistYear}`, value: lastHistLabel, icon: 'pi pi-chart-line', color: '#1976d2', change: '' },
            { label: `${t('lastProjection')} ${lastProjYear}`, value: lastProjLabel, icon: 'pi pi-trending-up', color: '#26a69a', change: '' },
            { label: t('averageGrowth'), value: croissance, icon: 'pi pi-percentage', color: '#f57c00', change: '' },
            { label: t('averageReliabilityKpi'), value: fiabiliteLabel, icon: 'pi pi-check-circle', color: '#7b1fa2', change: '' }
        ];
    }, []);

    // Charger le détail de la rubrique sélectionnée (ANALYSTE_REGIE + AGENT_CENTRAL)
    useEffect(() => {
        if (!selectedRubriqueId || isAdmin) return;
        const loadDetail = async () => {
            try {
                setLoadingDetail(true);
                const res = await api.get(`/projection/rubrique-detail/${selectedRubriqueId}`);
                setRubriqueDetail(res.data);
                setKpis(computeKpis(res.data));
            } catch (error) {
                console.error('Erreur chargement détail rubrique:', error);
                setRubriqueDetail(null);
            } finally {
                setLoadingDetail(false);
            }
        };
        loadDetail();
    }, [selectedRubriqueId, computeKpis, isAdmin]);

    // Préparer les données du graphique
    const buildChartData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };

        const hist = rubriqueDetail.historique || [];
        const proj = rubriqueDetail.projections || [];

        // Vérifier si certaines projections sont consolidées
        const hasConsolidated = proj.some(p => p.statut === 'CONSOLIDÉ');

        // Années : on n'inclut PAS la dernière année historique dans la zone projection
        // pour éviter le double-point. On utilise un point "pont" à la jonction.
        const histYears = hist.map(d => d.annee);
        const projYears = proj.map(d => d.annee);
        const allYears = [...histYears, ...projYears];

        // Série historique : valeurs réelles, puis null pour la zone projection
        const historicalLine = [
            ...hist.map(d => d.montant),
            ...Array(proj.length).fill(null)
        ];

        // Point pont : la valeur du dernier point historique placée sur le premier point
        // projection, pour que les lignes se connectent visuellement sans double tooltip.
        const lastHistVal = hist.length > 0 ? hist[hist.length - 1].montant : null;
        // On décale d'un null avant le pont si la première année projection ≠ dernière hist
        const bridgeOffset = Array(hist.length - 1).fill(null);

        const datasets: any[] = [
            {
                label: t('chartHistoricalData'),
                data: historicalLine,
                borderColor: '#1976d2',
                backgroundColor: 'rgba(5, 65, 125, 0.87)',
                borderWidth: 3,
                fill: false,
                tension: 0.3,
                pointRadius: 5,
                pointBackgroundColor: '#063869ff'
            }
        ];

        if (hasConsolidated) {
            // Pont + projections consolidées (orange)
            const consolidatedLine = [
                ...bridgeOffset,
                lastHistVal,    // pont visuel à la jonction
                ...proj.map(p =>
                    p.statut === 'CONSOLIDÉ' && p.montantConsolide != null
                        ? p.montantConsolide
                        : p.montantConsolide ?? p.montantSaisi ?? p.montant
                )
            ];
            // Le point pont a radius 0 pour ne pas s'afficher visuellement
            const pointRadii = [
                ...Array(hist.length - 1).fill(0),
                0,              // pont
                ...Array(proj.length).fill(5)
            ];
            datasets.push({
                label: t('chartConsolidatedProjections'),
                data: consolidatedLine,
                borderColor: '#FF9800',
                backgroundColor: '#FF9800',
                borderWidth: 3,
                fill: false,
                tension: 0.3,
                pointRadius: pointRadii,
                pointBackgroundColor: '#e67e00'
            });
        } else {
            // Pont + projections (rouge pointillé)
            const projectionLine = [
                ...bridgeOffset,
                lastHistVal,    // pont visuel
                ...proj.map(d => d.montantSaisi ?? d.montant)
            ];
            const pointRadii = [
                ...Array(hist.length - 1).fill(0),
                0,
                ...Array(proj.length).fill(5)
            ];
            datasets.push({
                label: t('chartProjectionLabel'),
                data: projectionLine,
                borderColor: '#d2323fff',
                backgroundColor: 'rgba(188, 35, 35, 1)',
                borderWidth: 3,
                borderDash: [5, 5],
                fill: false,
                tension: 0.3,
                pointRadius: pointRadii,
                pointBackgroundColor: '#b80609ff'
            });
        }

        return { labels: allYears, datasets };
    };

    const chartData = buildChartData();

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.max(window.devicePixelRatio || 1, 3),
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: isDarkMode ? '#b2bac2' : '#333',
                    font: { size: 12 }
                }
            },
            tooltip: {
                filter: (tooltipItem: any) => {
                    // Masquer le point pont (projection dupliquée sur la dernière année historique)
                    const pointRadius = tooltipItem.dataset.pointRadius;
                    if (Array.isArray(pointRadius) && pointRadius[tooltipItem.dataIndex] === 0) {
                        return false;
                    }
                    return tooltipItem.raw !== null;
                },
                callbacks: {
                    label: (context: any) => {
                        const value = context.raw;
                        if (value === null) return '';
                        const lines = [`${context.dataset.label}: ${value.toLocaleString('fr-FR')} M FCFA`];
                        // Ajouter fiabilité pour les points de projection
                        if (context.dataset.label === 'Projections' && rubriqueDetail) {
                            const proj = rubriqueDetail.projections || [];
                            const projIndex = context.dataIndex - (rubriqueDetail.historique?.length || 0);
                            if (projIndex >= 0 && projIndex < proj.length && proj[projIndex].fiabilite !== null) {
                                lines.push(`${t('reliability')}: ${proj[projIndex].fiabilite}%`);
                            }
                        }
                        return lines;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { color: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                ticks: { color: isDarkMode ? '#b2bac2' : '#666' }
            },
            y: {
                grid: { color: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                ticks: {
                    color: isDarkMode ? '#b2bac2' : '#666',
                    callback: (value: number) => `${value.toLocaleString('fr-FR')} M`
                }
            }
        }
    };

    // Bar chart pour historique
    const buildBarChartData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };
        const hist = rubriqueDetail.historique || [];
        return {
            labels: hist.map(d => d.annee),
            datasets: [
                {
                    label: 'Recettes Budgétaires (M FCFA)',
                    data: hist.map(d => d.montant),
                    backgroundColor: hist.map((_, i) =>
                        i === hist.length - 1 ? '#1976d2' : 'rgba(25, 118, 210, 0.6)'
                    ),
                    borderRadius: 6
                }
            ]
        };
    };

    const barChartData = buildBarChartData();

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: isDarkMode ? '#b2bac2' : '#666' }
            },
            y: {
                grid: { color: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' },
                ticks: {
                    color: isDarkMode ? '#b2bac2' : '#666',
                    callback: (value: number) => `${value.toLocaleString('fr-FR')}`
                }
            }
        }
    };

    // Couleur de la fiabilité
    const getFiabiliteColor = (value: string) => {
        const num = parseFloat(value);
        if (isNaN(num)) return '#7b1fa2';
        if (num >= 80) return '#4CAF50';
        if (num >= 50) return '#FF9800';
        return '#f44336';
    };

    // Template pour le dropdown
    const rubriqueOptionTemplate = (option: RubriqueOption) => {
        return (
            <div className="flex align-items-center gap-2">
                <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1976d2' }}>{option.code}</span>
                <span>— {option.libelle}</span>
                {option.regieLibelle && (
                    <span style={{ fontSize: '0.8rem', color: '#888', marginLeft: 'auto' }}>
                        ({option.regieLibelle})
                    </span>
                )}
            </div>
        );
    };

    const selectedRubriqueTemplate = (option: RubriqueOption | null) => {
        if (!option) return <span style={{ color: '#999' }}>Sélectionner une rubrique...</span>;
        return (
            <div className="flex align-items-center gap-2">
                <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{option.code}</span>
                <span>— {option.libelle}</span>
            </div>
        );
    };

    return (
        <div className="p-4">
            <Toast ref={toast} />
            {/* Header */}
            <div className="flex justify-content-between align-items-center mb-4" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1
                        className="text-3xl font-bold m-0 mb-2"
                        style={{ color: isDarkMode ? '#5090d3' : '#1565c0' }}
                    >
                        <i className={`${roleIcon || 'pi pi-chart-bar'} mr-3`} style={{ fontSize: '2rem' }}></i>
                        Dashboard {roleTitle ? `- ${roleTitle}` : '- ' + t('budgetProjections')}
                    </h1>
                    <p style={{ color: isDarkMode ? '#8b9dc3' : '#666', margin: 0 }}>
                        {user?.prenoms && user?.nom
                            ? `${t('welcomePrefix')} ${user.prenoms} ${user.nom}. ${userRole === 'ADMINISTRATEUR' ? t('welcomeAdmin') :
                                userRole === 'AGENT_CENTRAL' ? t('welcomeAgent') :
                                    userRole === 'ANALYSTE_REGIE' ? t('welcomeAnalystAlt') :
                                        t('revenueAnalysis')
                            }`
                            : t('revenueAnalysis')
                        }
                    </p>
                </div>
                {/* Rubrique picker visible pour ANALYSTE_REGIE et AGENT_CENTRAL */}
                {!isAdmin && (
                    <div className="flex align-items-center gap-3">
                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontWeight: 500 }}>{t('budgetLinePickerLabel')}</span>
                        <Dropdown
                            value={selectedRubriqueId}
                            options={rubriques}
                            optionLabel="libelle"
                            optionValue="id"
                            onChange={(e) => setSelectedRubriqueId(e.value)}
                            placeholder={t('selectBudgetLinePlaceholder')}
                            filter
                            filterPlaceholder={t('searchPlaceholder')}
                            loading={loading}
                            itemTemplate={rubriqueOptionTemplate}
                            valueTemplate={selectedRubriqueTemplate}
                            style={{ minWidth: '350px' }}
                            emptyMessage={t('noBudgetLineAvailable')}
                        />
                    </div>
                )}
            </div>

            {/* ═══ Panneau Administrateur : Horizon ═══ */}
            {isAdmin && (
                <Card className="mb-4" style={{
                    background: isDarkMode ? '#1b2838' : '#ffffff',
                    border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                    borderRadius: '12px',
                    borderLeft: '4px solid #FF9800'
                }}>
                    <h3 style={{ color: isDarkMode ? '#e0e0e0' : '#333', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <i className="pi pi-calendar" style={{ color: '#FF9800' }} />
                        {t('setProjectionHorizon')}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontWeight: 500 }}>{t('currentHorizon')}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <button
                                onClick={() => setHorizonAdmin(Math.max(1, horizonAdmin - 1))}
                                style={{
                                    width: '32px', height: '32px',
                                    borderRadius: '50%',
                                    border: `1px solid ${isDarkMode ? '#555' : '#ccc'}`,
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: isDarkMode ? '#fff' : '#333',
                                    fontSize: '1.1rem', lineHeight: 1
                                }}
                            >−</button>
                            <span style={{ minWidth: '40px', textAlign: 'center', fontWeight: 700, fontSize: '1.25rem', color: isDarkMode ? '#fff' : '#1a1a2e', lineHeight: 1 }}>
                                {horizonAdmin}
                            </span>
                            <button
                                onClick={() => setHorizonAdmin(Math.min(15, horizonAdmin + 1))}
                                style={{
                                    width: '32px', height: '32px',
                                    borderRadius: '50%',
                                    border: `1px solid ${isDarkMode ? '#555' : '#ccc'}`,
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: isDarkMode ? '#fff' : '#333',
                                    fontSize: '1.1rem', lineHeight: 1
                                }}
                            >+</button>
                            <span style={{ color: isDarkMode ? '#8b9dc3' : '#888' }}>{t('years')}</span>
                        </div>
                        <Button
                            label={t('save')}
                            icon={savingHorizon ? 'pi pi-spin pi-spinner' : 'pi pi-save'}
                            severity="warning"
                            disabled={savingHorizon}
                            onClick={async () => {
                                try {
                                    setSavingHorizon(true);
                                    // Sauvegarder l'horizon pour le cadrage actif
                                    await api.put('/projection/set-horizon', null, { params: { horizon: horizonAdmin } });
                                    toast.current?.show({ severity: 'success', summary: t('success'), detail: `${t('horizonSaved')} ${horizonAdmin} ${t('years')}`, life: 3000 });
                                } catch {
                                    toast.current?.show({ severity: 'error', summary: t('error'), detail: t('horizonSaveFailed'), life: 3000 });
                                } finally {
                                    setSavingHorizon(false);
                                }
                            }}
                            style={{ fontWeight: 600 }}
                        />
                    </div>
                    <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>
                        <i className="pi pi-info-circle" style={{ marginRight: '0.3rem' }} />
                        {t('horizonInfo')}
                    </p>
                </Card>
            )}

            {/* ═══ Panneau Agent Central : Cadrage ═══ */}
            {isAgentCentral && (
                <Card className="mb-4" style={{
                    background: isDarkMode ? '#1b2838' : '#ffffff',
                    border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                    borderRadius: '12px',
                    borderLeft: '4px solid #2196F3'
                }}>
                    <h3 style={{ color: isDarkMode ? '#e0e0e0' : '#333', margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <i className="pi pi-compass" style={{ color: '#2196F3' }} />
                        {t('selectActiveFramework')}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <Dropdown
                            value={selectedCadrageId}
                            onChange={(e) => setSelectedCadrageId(e.value)}
                            options={cadrages.map((c: any) => ({
                                label: `${c.libelle || c.id}${c.statut === 'EN_ELABORATION' ? '  ✔ Actif' : ''}`,
                                value: c.id
                            }))}
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Sélectionner un cadrage..."
                            loading={loadingCadrages}
                            style={{ minWidth: '300px' }}
                        />
                        <Button
                            label={t('setAsActive')}
                            icon={settingCadrage ? 'pi pi-spin pi-spinner' : 'pi pi-check-circle'}
                            severity="info"
                            disabled={settingCadrage || !selectedCadrageId}
                            onClick={handleSetCadrageActif}
                            style={{ fontWeight: 600 }}
                        />
                    </div>
                    <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>
                        <i className="pi pi-info-circle" style={{ marginRight: '0.3rem' }} />
                        {t('activeFrameworkInfo')}
                    </p>
                </Card>
            )}

            {/* ═══ Section KPI + Charts pour ANALYSTE_REGIE et AGENT_CENTRAL ═══ */}
            {!isAdmin && (
                <>
                    {/* KPI Cards with smooth transitions */}
                    <div
                        className="grid mb-4"
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '1rem'
                        }}
                    >
                        {kpis.map((kpi, index) => (
                            <Card
                                key={`${index}-${isDarkMode}`}
                                className="dashboard-kpi-card"
                                style={{
                                    '--kpi-accent': kpi.color,
                                    background: isDarkMode ? '#1b2838' : '#ffffff',
                                    border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                                    borderRadius: '12px',
                                    borderLeft: `4px solid ${kpi.label.includes(t('reliability')) ? getFiabiliteColor(kpi.value) : kpi.color}`,
                                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                    opacity: loadingDetail ? 0.6 : 1,
                                    transform: loadingDetail ? 'scale(0.98)' : 'scale(1)'
                                } as React.CSSProperties}
                            >
                                <div className="flex align-items-center justify-content-between">
                                    <div style={{ transition: 'all 0.3s ease' }}>
                                        <p style={{
                                            color: isDarkMode ? '#8b9dc3' : '#666',
                                            margin: '0 0 0.5rem 0',
                                            fontSize: '0.875rem'
                                        }}>
                                            {kpi.label}
                                        </p>
                                        <h2 style={{
                                            color: kpi.label.includes(t('reliability')) ? getFiabiliteColor(kpi.value) : (isDarkMode ? '#e0e0e0' : '#333'),
                                            margin: 0,
                                            fontSize: '1.5rem',
                                            fontWeight: 700,
                                            transition: 'color 0.3s ease'
                                        }}>
                                            {loadingDetail ? '...' : kpi.value}
                                        </h2>
                                        {kpi.change && (
                                            <span style={{
                                                color: '#26a69a',
                                                fontSize: '0.875rem',
                                                fontWeight: 500
                                            }}>
                                                {kpi.change}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '12px',
                                        background: `${kpi.label.includes(t('reliability')) ? getFiabiliteColor(kpi.value) : kpi.color}20`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'background 0.3s ease'
                                    }}>
                                        <i className={kpi.icon} style={{
                                            fontSize: '1.5rem',
                                            color: kpi.label.includes(t('reliability')) ? getFiabiliteColor(kpi.value) : kpi.color,
                                            transition: 'color 0.3s ease'
                                        }}></i>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* Main Projection Chart */}
                    <Card
                        className="mb-4"
                        style={{
                            background: isDarkMode ? '#1b2838' : '#ffffff',
                            border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                            borderRadius: '12px'
                        }}
                    >
                        <h3 style={{
                            color: isDarkMode ? '#5090d3' : '#1565c0',
                            margin: '0 0 1rem 0'
                        }}>
                            <i className="pi pi-chart-line mr-2"></i>
                            {t('revenueEvolution')}
                            {rubriqueDetail ? ` — ${rubriqueDetail.code}` : ''}
                        </h3>
                        {loadingDetail ? (
                            <div style={{ height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#1976d2' }}></i>
                            </div>
                        ) : rubriqueDetail && (rubriqueDetail.historique.length > 0 || rubriqueDetail.projections.length > 0) ? (
                            <>
                                <div style={{ height: 'calc(65vh - 100px)', minHeight: '450px', position: 'relative' }}>
                                    <Chart type="line" data={chartData} options={chartOptions} style={{ height: '100%', width: '100%' }} />
                                </div>
                                <div className="mt-3 flex gap-3" style={{ fontSize: '0.875rem' }}>
                                    <div className="flex align-items-center gap-2">
                                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#1976d2' }}></div>
                                        <span style={{ color: isDarkMode ? '#b2bac2' : '#666' }}>{t('actualData')}</span>
                                    </div>
                                    <div className="flex align-items-center gap-2">
                                        {(() => {
                                            const isConsolidated = rubriqueDetail?.projections?.some(p => p.statut === 'CONSOLIDÉ');
                                            return <>
                                                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: isConsolidated ? '#FF9800' : '#a62635ff' }}></div>
                                                <span style={{ color: isDarkMode ? '#b2bac2' : '#666' }}>{isConsolidated ? t('consolidatedProjections') : t('projections')}</span>
                                            </>;
                                        })()}
                                    </div>
                                    {kpis[3].value !== '-' && (
                                        <div className="flex align-items-center gap-2" style={{ marginLeft: 'auto' }}>
                                            <i className="pi pi-check-circle" style={{ color: getFiabiliteColor(kpis[3].value), fontSize: '0.9rem' }} />
                                            <span style={{ color: isDarkMode ? '#b2bac2' : '#666', fontWeight: 600 }}>
                                                {t('averageReliability')} : <span style={{ color: getFiabiliteColor(kpis[3].value) }}>{kpis[3].value}</span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
                                <i className="pi pi-inbox" style={{ fontSize: '3rem', color: isDarkMode ? '#5090d3' : '#1976d2', opacity: 0.5 }}></i>
                                <p style={{ color: isDarkMode ? '#8b9dc3' : '#666', margin: 0 }}>
                                    {selectedRubriqueId ? t('noDataForBudgetLine') : t('selectBudgetLinePrompt')}
                                </p>
                            </div>
                        )}
                    </Card>

                    {/* Historical Bar Chart */}
                    {rubriqueDetail && rubriqueDetail.historique.length > 0 && (
                        <Card
                            style={{
                                background: isDarkMode ? '#1b2838' : '#ffffff',
                                border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                                borderRadius: '12px'
                            }}
                        >
                            <h3 style={{
                                color: isDarkMode ? '#5090d3' : '#1565c0',
                                margin: '0 0 1rem 0'
                            }}>
                                <i className="pi pi-chart-bar mr-2"></i>
                                {t('revenueHistory')} — {rubriqueDetail.code}
                            </h3>
                            <div style={{ height: '350px', padding: '1rem 0' }}>
                                <Chart type="bar" data={barChartData} options={barChartOptions} />
                            </div>
                        </Card>
                    )}
                </>
            )}

            {/* Cards de Fonctionnalités selon le rôle */}
            {fonctionnalites.length > 0 && (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1.5rem',
                    marginTop: '2rem'
                }}>
                    {fonctionnalites.map((func, index) => (
                        <Card
                            key={index}
                            onClick={() => handleNavigate(func.link)}
                            style={{
                                background: isDarkMode ? '#1e3a5f' : '#fff',
                                border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
                                borderRadius: '12px',
                                boxShadow: isDarkMode
                                    ? '0 4px 12px rgba(0,0,0,0.3)'
                                    : '0 2px 8px rgba(0,0,0,0.1)',
                                transition: 'transform 0.2s, box-shadow 0.2s',
                                cursor: func.link ? 'pointer' : 'default',
                                opacity: func.link ? 1 : 0.7
                            }}
                            className={func.link ? 'hover-card' : ''}
                        >
                            <div style={{ textAlign: 'center', padding: '1rem' }}>
                                <div style={{
                                    width: '70px',
                                    height: '70px',
                                    borderRadius: '50%',
                                    background: `${func.color}20`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 1rem'
                                }}>
                                    <i
                                        className={func.icon}
                                        style={{
                                            fontSize: '2rem',
                                            color: func.color
                                        }}
                                    ></i>
                                </div>
                                <h3 style={{
                                    margin: '0 0 0.5rem',
                                    fontSize: '1.1rem',
                                    fontWeight: 600,
                                    color: isDarkMode ? '#e0e0e0' : '#333'
                                }}>
                                    {func.titre}
                                </h3>
                                <p style={{
                                    margin: '0 0 1rem',
                                    fontSize: '0.85rem',
                                    color: isDarkMode ? '#8b9dc3' : '#666',
                                    lineHeight: 1.4
                                }}>
                                    {func.description}
                                </p>
                                <Button
                                    label={t('access')}
                                    icon="pi pi-arrow-right"
                                    iconPos="right"
                                    disabled={!func.link}
                                    style={{
                                        background: func.color,
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '0.5rem 1.5rem'
                                    }}
                                />
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <style>{`
                .hover-card:hover {
                    transform: translateY(-4px);
                    box-shadow: ${isDarkMode
                    ? '0 8px 20px rgba(0,0,0,0.4)'
                    : '0 6px 16px rgba(0,0,0,0.15)'} !important;
                }
                .dashboard-kpi-card {
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important;
                }
            `}
            </style>
        </div>
    );
}
