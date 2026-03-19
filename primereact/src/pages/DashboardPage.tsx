import { useState, useEffect, useCallback, useRef } from 'react';
import { Chart } from 'primereact/chart';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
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
        const bridgeOffset = Array(Math.max(0, hist.length - 1)).fill(null);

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
                ...Array(Math.max(0, hist.length - 1)).fill(0),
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
                ...Array(Math.max(0, hist.length - 1)).fill(0),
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

    // ═══ Linear Regression Helper ═══
    const computeLinearRegression = (xs: number[], ys: number[]) => {
        const n = xs.length;
        if (n < 2) return { slope: 0, intercept: 0, r2: 0 };
        const sumX = xs.reduce((a, b) => a + b, 0);
        const sumY = ys.reduce((a, b) => a + b, 0);
        const sumXY = xs.reduce((a, x, i) => a + x * ys[i], 0);
        const sumXX = xs.reduce((a, x) => a + x * x, 0);
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        // R² calculation
        const mean = sumY / n;
        const ssTot = ys.reduce((a, y) => a + (y - mean) ** 2, 0);
        const ssRes = ys.reduce((a, y, i) => a + (y - (slope * xs[i] + intercept)) ** 2, 0);
        const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0;
        return { slope, intercept, r2 };
    };

    // ═══ 1. Regression Chart ═══
    const buildRegressionData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };
        const hist = rubriqueDetail.historique || [];
        const proj = rubriqueDetail.projections || [];
        if (hist.length < 3) return { labels: [], datasets: [] };
        const xs = hist.map(h => h.annee);
        const ys = hist.map(h => h.montant);
        const { slope, intercept } = computeLinearRegression(xs, ys);
        const projYears = proj.map(p => p.annee);
        const allYears = [...xs, ...projYears];
        const regressionValues = allYears.map(x => slope * x + intercept);
        const predictionValues = allYears.map(y => {
            const p = proj.find(pr => pr.annee === y);
            return p ? (p.montantSaisi ?? p.montant) : null;
        });
        return {
            labels: allYears,
            datasets: [
                {
                    type: 'scatter' as const,
                    label: t('trainingPoints'),
                    data: allYears.map(y => { const h = hist.find(hh => hh.annee === y); return h ? h.montant : null; }),
                    backgroundColor: 'rgba(25, 118, 210, 0.8)',
                    pointRadius: 6, pointHoverRadius: 8, order: 1
                },
                {
                    type: 'line' as const,
                    label: t('regressionLine'),
                    data: regressionValues,
                    borderColor: '#e74c3c', backgroundColor: 'rgba(231,76,60,0.1)',
                    borderWidth: 2, pointRadius: 0, tension: 0, fill: false, order: 2
                },
                {
                    type: 'scatter' as const,
                    label: t('predictionPoints'),
                    data: predictionValues,
                    backgroundColor: '#27ae60',
                    pointRadius: 8, pointHoverRadius: 10,
                    pointStyle: 'rectRot', order: 0
                }
            ]
        };
    };
    const regressionData = buildRegressionData();
    const regressionOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: isDarkMode ? '#b2bac2' : '#333', font: { size: 11 } } } },
        scales: {
            x: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666' } },
            y: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666', callback: (v: number) => `${(v/1e6).toFixed(0)}M` } }
        }
    };

    // ═══ 2. Error Margin Chart ═══
    const buildErrorMarginData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };
        const proj = rubriqueDetail.projections || [];
        const hist = rubriqueDetail.historique || [];
        if (proj.length === 0 || hist.length < 3) return { labels: [], datasets: [] };
        // Estimate error margin from fiabilite: low fiabilite = high margin
        const projYears = proj.map(p => p.annee);
        const projValues = proj.map(p => p.montantSaisi ?? p.montant);
        const upperBound = proj.map((p, i) => {
            const fiab = p.fiabilite ?? 50;
            const margin = (100 - fiab) / 100; // e.g., 80% fiab → 20% margin
            return projValues[i] * (1 + margin * 0.5);
        });
        const lowerBound = proj.map((p, i) => {
            const fiab = p.fiabilite ?? 50;
            const margin = (100 - fiab) / 100;
            return Math.max(0, projValues[i] * (1 - margin * 0.5));
        });
        return {
            labels: projYears,
            datasets: [
                {
                    label: t('upperBound'),
                    data: upperBound,
                    borderColor: 'rgba(231, 76, 60, 0.5)',
                    backgroundColor: 'rgba(231, 76, 60, 0.08)',
                    borderDash: [4, 4], borderWidth: 1.5,
                    fill: '+1', pointRadius: 3, tension: 0.2
                },
                {
                    label: t('projectedValue'),
                    data: projValues,
                    borderColor: '#2196F3', backgroundColor: 'rgba(33,150,243,0.15)',
                    borderWidth: 2.5, pointRadius: 5, pointBackgroundColor: '#2196F3',
                    tension: 0.2, fill: false
                },
                {
                    label: t('lowerBound'),
                    data: lowerBound,
                    borderColor: 'rgba(231, 76, 60, 0.5)',
                    backgroundColor: 'rgba(231, 76, 60, 0.08)',
                    borderDash: [4, 4], borderWidth: 1.5,
                    fill: '-1', pointRadius: 3, tension: 0.2
                }
            ]
        };
    };
    const errorMarginData = buildErrorMarginData();
    const errorMarginOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: isDarkMode ? '#b2bac2' : '#333', font: { size: 11 } } },
            filler: { propagate: true } },
        scales: {
            x: { grid: { display: false }, ticks: { color: isDarkMode ? '#b2bac2' : '#666' } },
            y: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666', callback: (v: number) => `${(v/1e6).toFixed(0)}M` } }
        }
    };

    // ═══ 3. Growth Rate Chart ═══
    const buildGrowthRateData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };
        const hist = rubriqueDetail.historique || [];
        const proj = rubriqueDetail.projections || [];
        const histGrowths: { year: number; rate: number }[] = [];
        for (let i = 1; i < hist.length; i++) {
            if (hist[i - 1].montant > 0) {
                histGrowths.push({ year: hist[i].annee, rate: ((hist[i].montant - hist[i - 1].montant) / hist[i - 1].montant) * 100 });
            }
        }
        const projGrowths: { year: number; rate: number }[] = [];
        const allValues = [...hist.map(h => h.montant), ...proj.map(p => p.montantSaisi ?? p.montant)];
        const allYearsArr = [...hist.map(h => h.annee), ...proj.map(p => p.annee)];
        for (let i = hist.length; i < allValues.length; i++) {
            if (allValues[i - 1] > 0) {
                projGrowths.push({ year: allYearsArr[i], rate: ((allValues[i] - allValues[i - 1]) / allValues[i - 1]) * 100 });
            }
        }
        const allGrowthYears = [...histGrowths.map(g => g.year), ...projGrowths.map(g => g.year)];
        return {
            labels: allGrowthYears,
            datasets: [
                { label: t('historicalGrowth'), data: allGrowthYears.map(y => { const h = histGrowths.find(g => g.year === y); return h ? parseFloat(h.rate.toFixed(2)) : null; }), backgroundColor: 'rgba(25, 118, 210, 0.7)', borderRadius: 4 },
                { label: t('projectedGrowth'), data: allGrowthYears.map(y => { const p = projGrowths.find(g => g.year === y); return p ? parseFloat(p.rate.toFixed(2)) : null; }), backgroundColor: 'rgba(214, 48, 49, 0.7)', borderRadius: 4 }
            ]
        };
    };
    const growthData = buildGrowthRateData();
    const growthOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: isDarkMode ? '#b2bac2' : '#333', font: { size: 11 } } }, tooltip: { callbacks: { label: (ctx: any) => ctx.raw !== null ? `${ctx.dataset.label}: ${ctx.raw}%` : '' } } },
        scales: { x: { grid: { display: false }, ticks: { color: isDarkMode ? '#b2bac2' : '#666' } }, y: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666', callback: (v: number) => `${v}%` } } }
    };

    // ═══ 4. Comparison Chart ═══
    const buildComparisonData = () => {
        if (!rubriqueDetail) return { labels: [], datasets: [] };
        const hist = rubriqueDetail.historique || [];
        const proj = rubriqueDetail.projections || [];
        const histMap = new Map(hist.map(h => [h.annee, h.montant]));
        const projMap = new Map(proj.map(p => [p.annee, p.montantSaisi ?? p.montant]));
        const allYearsSet = new Set([...histMap.keys(), ...projMap.keys()]);
        const years = Array.from(allYearsSet).sort((a, b) => a - b);
        return {
            labels: years,
            datasets: [
                { label: t('historicalAmount'), data: years.map(y => histMap.get(y) ?? null), backgroundColor: 'rgba(25, 118, 210, 0.75)', borderRadius: 4 },
                { label: t('projectedAmount'), data: years.map(y => projMap.get(y) ?? null), backgroundColor: 'rgba(255, 152, 0, 0.75)', borderRadius: 4 }
            ]
        };
    };
    const comparisonData = buildComparisonData();
    const comparisonOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: isDarkMode ? '#b2bac2' : '#333', font: { size: 11 } } } },
        scales: { x: { grid: { display: false }, ticks: { color: isDarkMode ? '#b2bac2' : '#666' } }, y: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666', callback: (v: number) => `${v.toLocaleString('fr-FR')}` } } }
    };

    // ═══ Multi-rubrique: load ALL rubriques for BI grid ═══
    const [allRubriquesDetail, setAllRubriquesDetail] = useState<RubriqueDetail[]>([]);
    const [loadingAllDetails, setLoadingAllDetails] = useState(false);
    const [expandedRubrique, setExpandedRubrique] = useState<RubriqueDetail | null>(null);
    const [showDetailTable, setShowDetailTable] = useState(false);

    // Helper: check if rubrique has valid data (not all zeros, not all errors)
    const hasValidData = (d: RubriqueDetail) => {
        if (!d.historique || d.historique.length < 3) return false;
        // Check projections: at least one non-zero, non-ERREUR
        const validProj = (d.projections || []).filter(p => p.statut !== 'ERREUR' && (p.montant !== 0 || (p.montantSaisi !== null && p.montantSaisi !== 0)));
        if (validProj.length === 0 && d.projections && d.projections.length > 0) return false;
        return true;
    };

    useEffect(() => {
        if (isAdmin) return;
        const loadAll = async () => {
            setLoadingAllDetails(true);
            try {
                const details: RubriqueDetail[] = [];
                for (const r of rubriques) {
                    try {
                        const res = await api.get(`/projection/rubrique-detail/${r.id}`);
                        const d = res.data as RubriqueDetail;
                        if (hasValidData(d)) {
                            details.push(d);
                        }
                    } catch { /* skip */ }
                }
                setAllRubriquesDetail(details);
            } finally { setLoadingAllDetails(false); }
        };
        if (rubriques.length > 0) loadAll();
    }, [rubriques, isAdmin]);

    // Group rubriques by régie for display
    const rubriquesGroupedByRegie = (() => {
        const groups: Record<string, { regieCode: string; regieLibelle: string; details: RubriqueDetail[] }> = {};
        for (const d of allRubriquesDetail) {
            const key = d.regieCode || 'AUTRE';
            if (!groups[key]) {
                groups[key] = { regieCode: key, regieLibelle: d.regieLibelle || 'Autre', details: [] };
            }
            groups[key].details.push(d);
        }
        return Object.values(groups).sort((a, b) => a.regieCode.localeCompare(b.regieCode));
    })();

    // Build mini chart data for a given rubrique detail
    const buildMiniChartData = (detail: RubriqueDetail) => {
        const hist = detail.historique || [];
        const proj = detail.projections || [];
        const histYears = hist.map(d => d.annee);
        const projYears = proj.map(d => d.annee);
        const allYears = [...histYears, ...projYears];
        return {
            labels: allYears,
            datasets: [
                { label: t('chartHistoricalData'), data: [...hist.map(d => d.montant), ...Array(proj.length).fill(null)],
                    borderColor: '#1976d2', backgroundColor: 'rgba(25,118,210,0.15)', borderWidth: 2, fill: true, tension: 0.3, pointRadius: 2 },
                { label: t('projections'), data: [...Array(Math.max(0, hist.length - 1)).fill(null), hist.length > 0 ? hist[hist.length-1].montant : null, ...proj.map(d => d.montantSaisi ?? d.montant)],
                    borderColor: '#e74c3c', backgroundColor: 'rgba(231,76,60,0.1)', borderWidth: 2, borderDash: [4,4], fill: true, tension: 0.3, pointRadius: 2 }
            ]
        };
    };
    const miniChartOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
        elements: { point: { radius: 0 } }
    };

    // Compute analysis for expanded rubrique
    const computeAnalysis = (detail: RubriqueDetail) => {
        const hist = detail.historique || [];
        const proj = detail.projections || [];
        const xs = hist.map(h => h.annee);
        const ys = hist.map(h => h.montant);
        const { slope, intercept, r2 } = computeLinearRegression(xs, ys);
        const lastHist = hist.length > 0 ? hist[hist.length - 1].montant : 0;
        const lastProj = proj.length > 0 ? (proj[proj.length - 1].montantSaisi ?? proj[proj.length - 1].montant) : 0;
        const evolution = lastHist > 0 ? ((lastProj - lastHist) / lastHist * 100) : 0;
        const fiabs = proj.filter(p => p.fiabilite !== null).map(p => p.fiabilite!);
        const avgFiab = fiabs.length > 0 ? fiabs.reduce((a, b) => a + b, 0) / fiabs.length : null;
        const avgMargin = avgFiab !== null ? ((100 - avgFiab) / 100 * 50) : null; // % margin
        return { slope, intercept, r2, evolution, avgFiab, avgMargin, lastHist, lastProj };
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

    const [viewMode, setViewMode] = useState<'charts' | 'bi'>('charts');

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

            {/* View mode toggle */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem',
                padding: '0.5rem',
                background: isDarkMode ? '#1b2838' : '#f8f9fa',
                borderRadius: '10px',
                width: 'fit-content'
            }}>
                <Button
                    label={t('chartsView')}
                    icon="pi pi-chart-line"
                    onClick={() => setViewMode('charts')}
                    className={viewMode === 'charts' ? '' : 'p-button-text'}
                    severity={viewMode === 'charts' ? undefined : 'secondary'}
                    size="small"
                    style={{
                        borderRadius: '8px',
                        fontWeight: viewMode === 'charts' ? 700 : 400,
                        transition: 'all 0.2s ease'
                    }}
                />
                <Button
                    label={t('biAnalytics')}
                    icon="pi pi-chart-bar"
                    onClick={() => setViewMode('bi')}
                    className={viewMode === 'bi' ? '' : 'p-button-text'}
                    severity={viewMode === 'bi' ? 'warning' : 'secondary'}
                    size="small"
                    style={{
                        borderRadius: '8px',
                        fontWeight: viewMode === 'bi' ? 700 : 400,
                        transition: 'all 0.2s ease'
                    }}
                />
            </div>

            {viewMode === 'bi' ? (
                <>
                    {/* ═══ Multi-Rubrique Grid ═══ */}
                    <div style={{
                        background: isDarkMode ? '#1b2838' : '#ffffff',
                        border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                        borderRadius: '12px', padding: '1.5rem',
                        boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.3)' : '0 2px 12px rgba(0,0,0,0.08)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <i className="pi pi-th-large" style={{ color: '#FF9800', fontSize: '1.2rem' }} />
                            <span style={{ fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333', fontSize: '1.1rem' }}>
                                {t('allProjectionsView')}
                            </span>
                            <span style={{ color: isDarkMode ? '#8b9dc3' : '#999', fontSize: '0.85rem', marginLeft: 'auto' }}>
                                {allRubriquesDetail.length} rubriques
                            </span>
                        </div>
                        {loadingAllDetails ? (
                            <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#1976d2' }} />
                            </div>
                        ) : allRubriquesDetail.length === 0 ? (
                            <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.5rem' }}>
                                <i className="pi pi-inbox" style={{ fontSize: '2.5rem', color: isDarkMode ? '#5090d3' : '#1976d2', opacity: 0.4 }} />
                                <p style={{ color: isDarkMode ? '#8b9dc3' : '#999' }}>{t('insufficientData')}</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {rubriquesGroupedByRegie.map(group => (
                                    <div key={group.regieCode}>
                                        <div style={{
                                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                                            marginBottom: '0.75rem', paddingBottom: '0.5rem',
                                            borderBottom: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0'
                                        }}>
                                            <i className="pi pi-building" style={{ color: '#FF9800', fontSize: '0.9rem' }} />
                                            <span style={{ fontWeight: 700, color: isDarkMode ? '#e0e0e0' : '#333', fontSize: '0.95rem' }}>
                                                {group.regieLibelle}
                                            </span>
                                            <span style={{ fontFamily: 'monospace', color: isDarkMode ? '#8b9dc3' : '#999', fontSize: '0.75rem' }}>({group.regieCode})</span>
                                            <span style={{ color: isDarkMode ? '#5090d3' : '#1976d2', fontSize: '0.75rem', marginLeft: 'auto' }}>
                                                {group.details.length} rubrique(s)
                                            </span>
                                        </div>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                                            gap: '1rem'
                                        }}>
                                            {group.details.map(detail => {
                                                const analysis = computeAnalysis(detail);
                                                return (
                                                    <div
                                                        key={detail.id}
                                                        onClick={() => setExpandedRubrique(detail)}
                                                        style={{
                                                            background: isDarkMode ? '#162535' : '#f8f9fa',
                                                            border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e8e8e8',
                                                            borderRadius: '10px', padding: '1rem',
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease'
                                                        }}
                                                        onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = isDarkMode ? '0 6px 20px rgba(0,0,0,0.4)' : '0 4px 16px rgba(0,0,0,0.12)'; }}
                                                        onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}
                                                    >
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                                            <div>
                                                                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#1976d2', fontSize: '0.8rem' }}>{detail.code}</span>
                                                                <p style={{ margin: '2px 0 0', color: isDarkMode ? '#b2bac2' : '#555', fontSize: '0.78rem', lineHeight: 1.3, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{detail.libelle}</p>
                                                            </div>
                                                            <span style={{
                                                                fontSize: '0.7rem', fontWeight: 600, padding: '2px 6px', borderRadius: '6px',
                                                                background: analysis.evolution >= 0 ? 'rgba(76,175,80,0.15)' : 'rgba(244,67,54,0.15)',
                                                                color: analysis.evolution >= 0 ? '#4CAF50' : '#f44336'
                                                            }}>
                                                                {analysis.evolution >= 0 ? '+' : ''}{analysis.evolution.toFixed(1)}%
                                                            </span>
                                                        </div>
                                                        <div style={{ height: '80px' }}>
                                                            <Chart type="line" data={buildMiniChartData(detail)} options={miniChartOptions} style={{ height: '100%', width: '100%' }} />
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontSize: '0.7rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>
                                                            <span>{detail.historique.length} hist. / {detail.projections.length} proj.</span>
                                                            {analysis.avgFiab !== null && (
                                                                <span style={{ color: analysis.avgFiab >= 80 ? '#4CAF50' : analysis.avgFiab >= 50 ? '#FF9800' : '#f44336' }}>
                                                                    {analysis.avgFiab.toFixed(0)}% fiab.
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ═══ Expanded Rubrique Dialog ═══ */}
                    <Dialog
                        visible={expandedRubrique !== null}
                        onHide={() => setExpandedRubrique(null)}
                        header={
                            expandedRubrique ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <i className="pi pi-chart-line" style={{ color: '#1976d2' }} />
                                    <span>{t('detailTitle')} — {expandedRubrique.code}</span>
                                </div>
                            ) : ''
                        }
                        style={{ width: '90vw', maxWidth: '1100px' }}
                        modal
                        maximizable
                    >
                        {expandedRubrique && (() => {
                            const analysis = computeAnalysis(expandedRubrique);
                            const hist = expandedRubrique.historique || [];
                            const proj = expandedRubrique.projections || [];
                            const xs = hist.map(h => h.annee);
                            const ys = hist.map(h => h.montant);
                            const { slope, intercept } = computeLinearRegression(xs, ys);
                            const allYears = [...xs, ...proj.map(p => p.annee)];
                            const fmt = (v: number | null | undefined) => v !== null && v !== undefined ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(v) : '-';

                            // Evolution chart data (same as main dashboard)
                            const histLine = [...hist.map(d => d.montant), ...Array(proj.length).fill(null)];
                            const bridgeOff = Array(Math.max(0, hist.length - 1)).fill(null);
                            const lastHistVal = hist.length > 0 ? hist[hist.length - 1].montant : null;
                            const projLine = [...bridgeOff, lastHistVal, ...proj.map(d => d.montantSaisi ?? d.montant)];
                            const evolutionChartData = {
                                labels: allYears,
                                datasets: [
                                    { label: t('chartHistoricalData'), data: histLine, borderColor: '#1976d2', backgroundColor: 'rgba(5,65,125,0.87)', borderWidth: 3, fill: false, tension: 0.3, pointRadius: 5 },
                                    { label: t('projections'), data: projLine, borderColor: '#d2323fff', backgroundColor: 'rgba(188,35,35,1)', borderWidth: 3, borderDash: [5,5], fill: false, tension: 0.3, pointRadius: 5 }
                                ]
                            };
                            // Regression chart
                            const regValues = allYears.map(x => slope * x + intercept);
                            const predValues = allYears.map(y => { const p = proj.find(pr => pr.annee === y); return p ? (p.montantSaisi ?? p.montant) : null; });
                            const regressionChartData = {
                                labels: allYears,
                                datasets: [
                                    { type: 'scatter' as const, label: t('trainingPoints'), data: allYears.map(y => { const h = hist.find(hh => hh.annee === y); return h ? h.montant : null; }), backgroundColor: 'rgba(25,118,210,0.8)', pointRadius: 6, order: 1 },
                                    { type: 'line' as const, label: t('regressionLine'), data: regValues, borderColor: '#e74c3c', borderWidth: 2, pointRadius: 0, tension: 0, fill: false, order: 2 },
                                    { type: 'scatter' as const, label: t('predictionPoints'), data: predValues, backgroundColor: '#27ae60', pointRadius: 8, pointStyle: 'rectRot' as const, order: 0 }
                                ]
                            };
                            // Error margin chart
                            const projValues = proj.map(p => p.montantSaisi ?? p.montant);
                            const upper = proj.map((p, i) => { const fiab = p.fiabilite ?? 50; return projValues[i] * (1 + (100-fiab)/100 * 0.5); });
                            const lower = proj.map((p, i) => { const fiab = p.fiabilite ?? 50; return Math.max(0, projValues[i] * (1 - (100-fiab)/100 * 0.5)); });
                            const errorChartData = {
                                labels: proj.map(p => p.annee),
                                datasets: [
                                    { label: t('upperBound'), data: upper, borderColor: 'rgba(231,76,60,0.5)', backgroundColor: 'rgba(231,76,60,0.08)', borderDash: [4,4], borderWidth: 1.5, fill: '+1', pointRadius: 3, tension: 0.2 },
                                    { label: t('projectedValue'), data: projValues, borderColor: '#2196F3', backgroundColor: 'rgba(33,150,243,0.15)', borderWidth: 2.5, pointRadius: 5, tension: 0.2, fill: false },
                                    { label: t('lowerBound'), data: lower, borderColor: 'rgba(231,76,60,0.5)', backgroundColor: 'rgba(231,76,60,0.08)', borderDash: [4,4], borderWidth: 1.5, fill: '-1', pointRadius: 3, tension: 0.2 }
                                ]
                            };
                            // Growth rate chart
                            const histGrowths: { year: number; rate: number }[] = [];
                            for (let i = 1; i < hist.length; i++) { if (hist[i-1].montant > 0) histGrowths.push({ year: hist[i].annee, rate: ((hist[i].montant - hist[i-1].montant) / hist[i-1].montant) * 100 }); }
                            const projGrowths: { year: number; rate: number }[] = [];
                            const allVals = [...hist.map(h => h.montant), ...proj.map(p => p.montantSaisi ?? p.montant)];
                            const allYrs = [...hist.map(h => h.annee), ...proj.map(p => p.annee)];
                            for (let i = hist.length; i < allVals.length; i++) { if (allVals[i-1] > 0) projGrowths.push({ year: allYrs[i], rate: ((allVals[i] - allVals[i-1]) / allVals[i-1]) * 100 }); }
                            const growthYears = [...histGrowths.map(g => g.year), ...projGrowths.map(g => g.year)];
                            const growthChartData = {
                                labels: growthYears,
                                datasets: [
                                    { label: t('historicalGrowth'), data: growthYears.map(y => { const h = histGrowths.find(g => g.year === y); return h ? parseFloat(h.rate.toFixed(2)) : null; }), backgroundColor: 'rgba(25,118,210,0.7)', borderRadius: 4 },
                                    { label: t('projectedGrowth'), data: growthYears.map(y => { const p = projGrowths.find(g => g.year === y); return p ? parseFloat(p.rate.toFixed(2)) : null; }), backgroundColor: 'rgba(214,48,49,0.7)', borderRadius: 4 }
                                ]
                            };
                            // Comparison chart
                            const histMap = new Map(hist.map(h => [h.annee, h.montant]));
                            const projMap = new Map(proj.map(p => [p.annee, p.montantSaisi ?? p.montant]));
                            const compYears = Array.from(new Set([...histMap.keys(), ...projMap.keys()])).sort((a,b) => a-b);
                            const compChartData = {
                                labels: compYears,
                                datasets: [
                                    { label: t('historicalAmount'), data: compYears.map(y => histMap.get(y) ?? null), backgroundColor: 'rgba(25,118,210,0.75)', borderRadius: 4 },
                                    { label: t('projectedAmount'), data: compYears.map(y => projMap.get(y) ?? null), backgroundColor: 'rgba(255,152,0,0.75)', borderRadius: 4 }
                                ]
                            };

                            const cardBg = isDarkMode ? '#162535' : '#f8f9fa';
                            const chartH = { height: '260px' };

                            return (
                                <div>
                                    {/* KPI Cards */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                                        {[
                                            { label: t('evolutionPct'), value: `${analysis.evolution >= 0 ? '+' : ''}${analysis.evolution.toFixed(1)}%`, color: analysis.evolution >= 0 ? '#4CAF50' : '#f44336', icon: 'pi pi-arrow-up-right' },
                                            { label: t('avgReliability'), value: analysis.avgFiab !== null ? `${analysis.avgFiab.toFixed(1)}%` : '-', color: (analysis.avgFiab ?? 0) >= 80 ? '#4CAF50' : (analysis.avgFiab ?? 0) >= 50 ? '#FF9800' : '#f44336', icon: 'pi pi-check-circle' },
                                            { label: t('errorMarginLabel'), value: analysis.avgMargin !== null ? `±${analysis.avgMargin.toFixed(1)}%` : '-', color: '#e74c3c', icon: 'pi pi-exclamation-triangle' },
                                            { label: 'R²', value: analysis.r2.toFixed(3), color: analysis.r2 > 0.7 ? '#4CAF50' : analysis.r2 > 0.4 ? '#FF9800' : '#f44336', icon: 'pi pi-calculator' }
                                        ].map((stat, i) => (
                                            <div key={i} style={{ background: cardBg, borderRadius: '10px', padding: '0.75rem 1rem', textAlign: 'center' }}>
                                                <i className={stat.icon} style={{ color: stat.color, fontSize: '1.1rem' }} />
                                                <p style={{ margin: '0.3rem 0 0', color: isDarkMode ? '#8b9dc3' : '#888', fontSize: '0.75rem' }}>{stat.label}</p>
                                                <p style={{ margin: '0.2rem 0 0', fontWeight: 700, color: stat.color, fontSize: '1.2rem' }}>{stat.value}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Description */}
                                    <div style={{ background: cardBg, borderRadius: '8px', padding: '1rem', fontSize: '0.85rem', color: isDarkMode ? '#b2bac2' : '#555', marginBottom: '1.5rem' }}>
                                        <p style={{ margin: '0 0 0.5rem', fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333' }}>
                                            <i className="pi pi-info-circle mr-2" />
                                            {expandedRubrique.libelle} ({expandedRubrique.regieLibelle})
                                        </p>
                                        <p style={{ margin: 0 }}>
                                            {t('regressionSlope')}: <strong>{(analysis.slope/1e6).toFixed(2)}M/an</strong> — 
                                            {t('regressionIntercept')}: <strong>{(analysis.intercept/1e6).toFixed(1)}M</strong> — 
                                            Dernière recette: <strong>{(analysis.lastHist/1e6).toFixed(1)}M</strong> → 
                                            Dernière projection: <strong>{(analysis.lastProj/1e6).toFixed(1)}M</strong>
                                        </p>
                                    </div>

                                    {/* 1. Evolution Chart */}
                                    <div style={{ background: cardBg, borderRadius: '10px', padding: '1rem', marginBottom: '1rem' }}>
                                        <h4 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 0.5rem' }}>
                                            <i className="pi pi-chart-line mr-2" />{t('revenueEvolution')}
                                        </h4>
                                        <div style={chartH}>
                                            <Chart type="line" data={evolutionChartData} options={{
                                                responsive: true, maintainAspectRatio: false,
                                                plugins: { legend: { labels: { color: isDarkMode ? '#b2bac2' : '#333', font: { size: 11 } } } },
                                                scales: { x: { grid: { display: false }, ticks: { color: isDarkMode ? '#b2bac2' : '#666' } }, y: { grid: { color: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }, ticks: { color: isDarkMode ? '#b2bac2' : '#666', callback: (v: number) => `${(v/1e6).toFixed(0)}M` } } }
                                            }} style={{ height: '100%', width: '100%' }} />
                                        </div>
                                    </div>

                                    {/* 2x2 grid: Regression, Error Margin, Growth, Comparison */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                        {/* Regression */}
                                        <div style={{ background: cardBg, borderRadius: '10px', padding: '1rem' }}>
                                            <h4 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
                                                <i className="pi pi-sliders-h mr-2" />{t('regressionTitle')}
                                            </h4>
                                            <div style={chartH}>
                                                <Chart type="line" data={regressionChartData} options={regressionOptions} style={{ height: '100%', width: '100%' }} />
                                            </div>
                                        </div>
                                        {/* Error Margin */}
                                        <div style={{ background: cardBg, borderRadius: '10px', padding: '1rem' }}>
                                            <h4 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
                                                <i className="pi pi-exclamation-triangle mr-2" />{t('errorMarginTitle')}
                                            </h4>
                                            <div style={chartH}>
                                                <Chart type="line" data={errorChartData} options={errorMarginOptions} style={{ height: '100%', width: '100%' }} />
                                            </div>
                                        </div>
                                        {/* Growth Rate */}
                                        <div style={{ background: cardBg, borderRadius: '10px', padding: '1rem' }}>
                                            <h4 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
                                                <i className="pi pi-percentage mr-2" />{t('growthRateTitle')}
                                            </h4>
                                            <div style={chartH}>
                                                <Chart type="bar" data={growthChartData} options={growthOptions} />
                                            </div>
                                        </div>
                                        {/* Comparison */}
                                        <div style={{ background: cardBg, borderRadius: '10px', padding: '1rem' }}>
                                            <h4 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 0.5rem', fontSize: '0.95rem' }}>
                                                <i className="pi pi-chart-bar mr-2" />{t('comparisonTitle')}
                                            </h4>
                                            <div style={chartH}>
                                                <Chart type="bar" data={compChartData} options={comparisonOptions} />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Collapsible Data Table */}
                                    <div style={{ background: cardBg, borderRadius: '10px', overflow: 'hidden' }}>
                                        <div
                                            onClick={() => setShowDetailTable(!showDetailTable)}
                                            style={{
                                                padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
                                                borderBottom: showDetailTable ? (isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0') : 'none'
                                            }}
                                        >
                                            <i className={`pi ${showDetailTable ? 'pi-chevron-down' : 'pi-chevron-right'}`} style={{ fontSize: '0.85rem', color: isDarkMode ? '#5090d3' : '#1565c0' }} />
                                            <span style={{ fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333', fontSize: '0.95rem' }}>
                                                <i className="pi pi-table mr-2" />
                                                Données détaillées
                                            </span>
                                            <span style={{ marginLeft: 'auto', color: isDarkMode ? '#8b9dc3' : '#999', fontSize: '0.75rem' }}>
                                                {hist.length + proj.length} lignes
                                            </span>
                                        </div>
                                        {showDetailTable && (
                                            <div style={{ overflowX: 'auto', padding: '0.5rem' }}>
                                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                                                    <thead>
                                                        <tr style={{ background: isDarkMode ? '#1b2838' : '#f0f2f5' }}>
                                                            {['Année', 'Type', 'Montant Historique', 'Montant Projeté', 'Saisie Manuelle', 'Montant Consolidé', 'Fiabilité (%)', 'Statut'].map(col => (
                                                                <th key={col} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', fontWeight: 600, color: isDarkMode ? '#b2bac2' : '#555', borderBottom: isDarkMode ? '1px solid #2c3e50' : '1px solid #ddd', whiteSpace: 'nowrap' }}>{col}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {hist.map((h, i) => (
                                                            <tr key={`h-${i}`} style={{ background: i % 2 === 0 ? 'transparent' : (isDarkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)') }}>
                                                                <td style={{ padding: '0.4rem 0.75rem', fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333' }}>{h.annee}</td>
                                                                <td style={{ padding: '0.4rem 0.75rem' }}><span style={{ background: 'rgba(25,118,210,0.15)', color: '#1976d2', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>Historique</span></td>
                                                                <td style={{ padding: '0.4rem 0.75rem', fontFamily: 'monospace', color: isDarkMode ? '#e0e0e0' : '#333' }}>{fmt(h.montant)}</td>
                                                                <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                                <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                                <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                                <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                                <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                            </tr>
                                                        ))}
                                                        {proj.map((p, i) => {
                                                            const fiabColor = (p.fiabilite ?? 0) >= 80 ? '#4CAF50' : (p.fiabilite ?? 0) >= 50 ? '#FF9800' : '#f44336';
                                                            const statusColor = p.statut === 'CONSOLIDÉ' ? '#4CAF50' : p.statut === 'ERREUR' ? '#f44336' : p.statut === 'SAISIE' ? '#FF9800' : '#2196F3';
                                                            return (
                                                                <tr key={`p-${i}`} style={{ background: (hist.length + i) % 2 === 0 ? 'transparent' : (isDarkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)') }}>
                                                                    <td style={{ padding: '0.4rem 0.75rem', fontWeight: 600, color: isDarkMode ? '#e0e0e0' : '#333' }}>{p.annee}</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem' }}><span style={{ background: 'rgba(231,76,60,0.15)', color: '#e74c3c', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>Projection</span></td>
                                                                    <td style={{ padding: '0.4rem 0.75rem', color: isDarkMode ? '#8b9dc3' : '#999' }}>-</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem', fontFamily: 'monospace', color: isDarkMode ? '#e0e0e0' : '#333' }}>{fmt(p.montant)}</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem', fontFamily: 'monospace', color: p.montantSaisi ? '#FF9800' : (isDarkMode ? '#8b9dc3' : '#999') }}>{p.montantSaisi !== null ? fmt(p.montantSaisi) : '-'}</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem', fontFamily: 'monospace', color: p.montantConsolide !== null ? '#4CAF50' : (isDarkMode ? '#8b9dc3' : '#999') }}>{p.montantConsolide !== null ? fmt(p.montantConsolide) : '-'}</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem', fontWeight: 600, color: fiabColor }}>{p.fiabilite !== null ? `${p.fiabilite.toFixed(1)}%` : '-'}</td>
                                                                    <td style={{ padding: '0.4rem 0.75rem' }}><span style={{ background: `${statusColor}20`, color: statusColor, padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>{p.statut}</span></td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })()}
                    </Dialog>
                </>
            ) : (
                <>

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
                                ) : rubriqueDetail && rubriqueDetail.historique.length >= 3 && (rubriqueDetail.historique.length > 0 || rubriqueDetail.projections.length > 0) ? (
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

                            {/* ═══ Analytics Charts: 4 charts in 2x2 grid ═══ */}
                            {rubriqueDetail && rubriqueDetail.historique.length >= 3 && rubriqueDetail.projections.length > 0 && (
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
                                    gap: '1.5rem',
                                    marginTop: '1.5rem'
                                }}>
                                    {/* Growth Rate */}
                                    <Card style={{ background: isDarkMode ? '#1b2838' : '#ffffff', border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0', borderRadius: '12px' }}>
                                        <h3 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 1rem 0', fontSize: '1rem' }}>
                                            <i className="pi pi-percentage mr-2" />
                                            {t('growthRateTitle')}
                                        </h3>
                                        <div style={{ height: '280px' }}>
                                            <Chart type="bar" data={growthData} options={growthOptions} />
                                        </div>
                                    </Card>

                                    {/* Comparison */}
                                    <Card style={{ background: isDarkMode ? '#1b2838' : '#ffffff', border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0', borderRadius: '12px' }}>
                                        <h3 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 1rem 0', fontSize: '1rem' }}>
                                            <i className="pi pi-chart-bar mr-2" />
                                            {t('comparisonTitle')}
                                        </h3>
                                        <div style={{ height: '280px' }}>
                                            <Chart type="bar" data={comparisonData} options={comparisonOptions} />
                                        </div>
                                    </Card>

                                    {/* Linear Regression */}
                                    <Card style={{ background: isDarkMode ? '#1b2838' : '#ffffff', border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0', borderRadius: '12px' }}>
                                        <h3 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 1rem 0', fontSize: '1rem' }}>
                                            <i className="pi pi-sliders-h mr-2" />
                                            {t('regressionTitle')} — {rubriqueDetail.code}
                                        </h3>
                                        <div style={{ height: '320px' }}>
                                            <Chart type="line" data={regressionData} options={regressionOptions} style={{ height: '100%', width: '100%' }} />
                                        </div>
                                    </Card>

                                    {/* Error Margin */}
                                    <Card style={{ background: isDarkMode ? '#1b2838' : '#ffffff', border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0', borderRadius: '12px' }}>
                                        <h3 style={{ color: isDarkMode ? '#5090d3' : '#1565c0', margin: '0 0 1rem 0', fontSize: '1rem' }}>
                                            <i className="pi pi-exclamation-triangle mr-2" />
                                            {t('errorMarginTitle')} — {rubriqueDetail.code}
                                        </h3>
                                        <div style={{ height: '320px' }}>
                                            <Chart type="line" data={errorMarginData} options={errorMarginOptions} style={{ height: '100%', width: '100%' }} />
                                        </div>
                                    </Card>
                                </div>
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

                </>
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
