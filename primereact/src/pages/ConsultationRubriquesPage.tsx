import React, { useState, useEffect, useRef } from 'react';
import { Chart } from 'primereact/chart';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import api from '../service/api';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface RubriqueItem {
    id: string;
    code: string;
    libelle: string;
    regieCode: string | null;
    regieLibelle: string | null;
    nbProjections: number;
    nbHistorique: number;
    hasProjections: boolean;
    hasHistorique: boolean;
}

interface DetailPoint {
    annee: number;
    montant: number;
    montantSaisi?: number | null;
    montantConsolide?: number | null;
    fiabilite?: number | null;
    statut?: string | null;
    observations?: string | null;
    type: 'HISTORIQUE' | 'PROJECTION';
}

interface RubriqueDetail {
    id: string;
    code: string;
    libelle: string;
    regieCode: string | null;
    regieLibelle: string | null;
    historique: DetailPoint[];
    projections: DetailPoint[];
}

export default function ConsultationRubriquesPage() {
    const { isDarkMode } = useTheme();
    const { t } = useLanguage();
    const toast = useRef<Toast>(null);

    const [rubriques, setRubriques] = useState<RubriqueItem[]>([]);
    const [filteredRubriques, setFilteredRubriques] = useState<RubriqueItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [selectedRegieFilter, setSelectedRegieFilter] = useState<string | null>(null);

    const [showDetailDialog, setShowDetailDialog] = useState(false);
    const [detail, setDetail] = useState<RubriqueDetail | null>(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    // Charger toutes les rubriques
    useEffect(() => {
        loadRubriques();
    }, []);

    const loadRubriques = async () => {
        try {
            setLoading(true);
            const res = await api.get('/projection/all-rubriques');
            // Ne garder que les rubriques ayant des projections
            const data = res.data.filter((r: RubriqueItem) => r.nbProjections > 0);
            setRubriques(data);
            setFilteredRubriques(data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('error'), life: 3000 });
        } finally {
            setLoading(false);
        }
    };

    // Filtrer les rubriques
    useEffect(() => {
        let filtered = rubriques;

        if (searchText) {
            const search = searchText.toLowerCase();
            filtered = filtered.filter(r =>
                r.code.toLowerCase().includes(search) ||
                r.libelle.toLowerCase().includes(search) ||
                (r.regieLibelle && r.regieLibelle.toLowerCase().includes(search))
            );
        }

        if (selectedRegieFilter) {
            filtered = filtered.filter(r => r.regieCode === selectedRegieFilter);
        }

        setFilteredRubriques(filtered);
    }, [searchText, selectedRegieFilter, rubriques]);

    // Régies uniques pour le filtre
    const uniqueRegies = [...new Map(rubriques.filter(r => r.regieCode).map(r => [r.regieCode, r.regieLibelle])).entries()];

    // Ouvrir le détail
    const handleOpenDetail = async (rubrique: RubriqueItem) => {
        try {
            setLoadingDetail(true);
            setShowDetailDialog(true);
            const res = await api.get(`/projection/rubrique-detail/${rubrique.id}`);
            setDetail(res.data);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: t('error'), detail: t('error'), life: 3000 });
        } finally {
            setLoadingDetail(false);
        }
    };

    // Formater les montants
    const formatMontant = (val: number | null | undefined) => {
        if (val === null || val === undefined) return '-';
        if (val === 0) return '0';
        return new Intl.NumberFormat('fr-FR').format(val);
    };

    const formatFiabilite = (val: number | null | undefined) => {
        if (val === null || val === undefined) return '-';
        return `${val.toFixed(2)} %`;
    };

    // Construire les données du chart
    const buildChartData = () => {
        if (!detail) return null;

        const validProj = detail.projections.filter(p => p.statut === 'GENEREE' || p.statut === 'SAISIE' || p.statut === 'CONSOLIDÉ');
        const hasConsolidated = validProj.some(p => p.statut === 'CONSOLIDÉ');

        const allPoints: { annee: number; montant: number; type: string }[] = [
            ...detail.historique.map(h => ({ annee: h.annee, montant: h.montant, type: 'HISTORIQUE' })),
            ...validProj.map(p => ({
                annee: p.annee,
                montant: hasConsolidated && p.montantConsolide != null ? p.montantConsolide : (p.montantSaisi ?? p.montant),
                type: 'PROJECTION'
            }))
        ];

        allPoints.sort((a, b) => a.annee - b.annee);

        const allYears = allPoints.map(p => p.annee);
        const histYears = detail.historique.map(h => h.annee);

        // Données historiques: montants pour les années historiques, null pour les autres
        const histData = allYears.map(y => {
            const h = detail.historique.find(h => h.annee === y);
            return h ? h.montant : null;
        });

        // Point de connexion
        const lastHistYear = histYears.length > 0 ? Math.max(...histYears) : null;
        const lastHistMontant = lastHistYear ? detail.historique.find(h => h.annee === lastHistYear)?.montant : null;

        const projData = allYears.map(y => {
            if (y === lastHistYear && lastHistMontant !== null) return lastHistMontant;
            const p = validProj.find(p => p.annee === y);
            if (!p) return null;
            return hasConsolidated && p.montantConsolide != null ? p.montantConsolide : (p.montantSaisi ?? p.montant);
        });

        // Le point pont (dernière année historique) doit être invisible
        const projPointRadius = allYears.map(y => y === lastHistYear ? 0 : 6);

        return {
            labels: allYears,
            datasets: [
                {
                    label: t('chartHistoricalData'),
                    data: histData,
                    borderColor: '#1976d2',
                    backgroundColor: 'rgba(25, 118, 210, 0.1)',
                    borderWidth: 3,
                    fill: false,
                    tension: 0.3,
                    pointRadius: 6,
                    pointBackgroundColor: '#1976d2',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                },
                {
                    label: hasConsolidated ? t('chartConsolidatedProjections') : t('chartProjectionLabel'),
                    data: projData,
                    borderColor: hasConsolidated ? '#FF9800' : '#e53935',
                    backgroundColor: hasConsolidated ? 'rgba(255, 152, 0, 0.08)' : 'rgba(229, 57, 53, 0.08)',
                    borderWidth: 3,
                    borderDash: hasConsolidated ? [] : [6, 4],
                    fill: false,
                    tension: 0.3,
                    pointRadius: projPointRadius,
                    pointBackgroundColor: hasConsolidated ? '#FF9800' : '#e53935',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                }
            ]
        };
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: Math.max(window.devicePixelRatio || 1, 3),
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: isDarkMode ? '#b2bac2' : '#333',
                    font: { size: 12, weight: '600' as const },
                    usePointStyle: true,
                    pointStyle: 'circle'
                }
            },
            tooltip: {
                filter: (tooltipItem: any) => {
                    // Masquer le point pont (projection dupliquée sur la dernière année historique)
                    if (tooltipItem.datasetIndex === 1 && tooltipItem.raw !== null) {
                        const pointRadius = tooltipItem.dataset.pointRadius;
                        if (Array.isArray(pointRadius) && pointRadius[tooltipItem.dataIndex] === 0) {
                            return false;
                        }
                    }
                    return tooltipItem.raw !== null;
                },
                callbacks: {
                    label: (context: any) => {
                        const value = context.raw;
                        if (value === null) return '';
                        const lines: string[] = [];
                        lines.push(`${context.dataset.label}: ${new Intl.NumberFormat('fr-FR').format(value)} FCFA`);
                        // Ajouter fiabilité pour les points de projection
                        if (context.datasetIndex === 1 && detail) {
                            const year = context.chart.data.labels[context.dataIndex];
                            const proj = detail.projections.find((p: DetailPoint) => p.annee === year);
                            if (proj && proj.fiabilite != null) {
                                lines.push(`${t('reliability')}: ${proj.fiabilite}%`);
                            }
                        }
                        return lines;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { color: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
                ticks: { color: isDarkMode ? '#b2bac2' : '#666', font: { weight: '600' as const } }
            },
            y: {
                grid: { color: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
                ticks: {
                    color: isDarkMode ? '#b2bac2' : '#666',
                    callback: (value: number) => new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(value)
                }
            }
        }
    };

    // Combiner historique + projections dans le tableau
    const getDetailRows = () => {
        if (!detail) return [];
        const rows: DetailPoint[] = [
            ...detail.historique,
            ...detail.projections
        ];
        rows.sort((a, b) => a.annee - b.annee);
        return rows;
    };

    return (
        <div className="p-4">
            <Toast ref={toast} />

            {/* Header */}
            <div style={{
                background: isDarkMode
                    ? 'linear-gradient(135deg, #1a2d47, #1e3a5f)'
                    : 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
                borderRadius: '12px',
                padding: '1.5rem',
                marginBottom: '1.5rem',
                border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #90caf9'
            }}>
                <h1 style={{
                    margin: 0,
                    fontSize: '1.6rem',
                    fontWeight: 700,
                    color: isDarkMode ? '#e0e0e0' : '#1a237e',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <i className="pi pi-list" style={{ fontSize: '1.5rem', color: '#2196f3' }} />
                    {t('budgetLinesOverviewTitle')}
                </h1>
                <p style={{
                    margin: '0.5rem 0 0 0',
                    color: isDarkMode ? '#8b9dc3' : '#666',
                    fontSize: '0.9rem'
                }}>
                    {t('budgetLinesOverviewSubtitle')}
                </p>
            </div>

            {/* Filtres */}
            <div style={{
                display: 'flex',
                gap: '1rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                alignItems: 'center'
            }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                    <i className="pi pi-search" style={{
                        position: 'absolute',
                        left: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: isDarkMode ? '#8b9dc3' : '#999',
                        zIndex: 1
                    }} />
                    <InputText
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        style={{
                            width: '100%',
                            paddingLeft: '2.5rem',
                            background: isDarkMode ? '#152238' : '#fff',
                            border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
                            color: isDarkMode ? '#e0e0e0' : '#333'
                        }}
                    />
                </div>

                {/* Filtres par régie */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Button
                        label={t('all')}
                        size="small"
                        outlined={selectedRegieFilter !== null}
                        onClick={() => setSelectedRegieFilter(null)}
                        style={{ fontSize: '0.8rem' }}
                    />
                    {uniqueRegies.map(([code, libelle]) => (
                        <Button
                            key={code}
                            label={code || ''}
                            size="small"
                            outlined={selectedRegieFilter !== code}
                            onClick={() => setSelectedRegieFilter(code!)}
                            tooltip={libelle || ''}
                            style={{ fontSize: '0.8rem' }}
                        />
                    ))}
                </div>

                <span style={{
                    color: isDarkMode ? '#8b9dc3' : '#999',
                    fontSize: '0.85rem',
                    fontWeight: 600
                }}>
                    {filteredRubriques.length} {t('budgetLines').toLowerCase()}
                </span>
            </div>

            {/* Liste des rubriques */}
            <Card style={{
                background: isDarkMode ? '#1b2838' : '#ffffff',
                border: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
                borderRadius: '12px'
            }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#2196f3' }} />
                        <p style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('loading')}</p>
                    </div>
                ) : filteredRubriques.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>
                        <i className="pi pi-search" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'block' }} />
                        {t('noRecords')}
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto', maxHeight: '60vh', overflowY: 'auto' }}>
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '0.9rem'
                        }}>
                            <thead>
                                <tr style={{
                                    background: isDarkMode ? '#1e3a5f' : '#2196f3',
                                    color: 'white',
                                    position: 'sticky',
                                    top: 0,
                                    zIndex: 1
                                }}>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('code')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>{t('label')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{t('revenueAgency')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{t('history')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{t('projections')}</th>
                                    <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{t('actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRubriques.map((rubrique, idx) => (
                                    <tr
                                        key={rubrique.id}
                                        style={{
                                            background: idx % 2 === 0
                                                ? (isDarkMode ? '#152238' : '#ffffff')
                                                : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                            borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e0e0e0',
                                            cursor: 'pointer',
                                            transition: 'background 0.15s'
                                        }}
                                        onClick={() => handleOpenDetail(rubrique)}
                                        onMouseEnter={(e) => {
                                            (e.currentTarget as HTMLElement).style.background = isDarkMode ? '#243b55' : '#e3f2fd';
                                        }}
                                        onMouseLeave={(e) => {
                                            (e.currentTarget as HTMLElement).style.background = idx % 2 === 0
                                                ? (isDarkMode ? '#152238' : '#ffffff')
                                                : (isDarkMode ? '#1a2d47' : '#f8f9fa');
                                        }}
                                    >
                                        <td style={{
                                            padding: '10px 16px',
                                            fontWeight: 700,
                                            color: isDarkMode ? '#64b5f6' : '#1976d2',
                                            fontFamily: 'monospace',
                                            fontSize: '0.85rem'
                                        }}>
                                            {rubrique.code}
                                        </td>
                                        <td style={{
                                            padding: '10px 16px',
                                            color: isDarkMode ? '#e0e0e0' : '#333',
                                            fontWeight: 500
                                        }}>
                                            {rubrique.libelle}
                                        </td>
                                        <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                            <span style={{
                                                padding: '0.2rem 0.6rem',
                                                borderRadius: '12px',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                background: isDarkMode ? 'rgba(33, 150, 243, 0.15)' : 'rgba(33, 150, 243, 0.1)',
                                                color: '#2196f3',
                                                border: '1px solid rgba(33, 150, 243, 0.3)'
                                            }}>
                                                {rubrique.regieCode}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                            <span style={{
                                                padding: '0.2rem 0.5rem',
                                                borderRadius: '8px',
                                                fontSize: '0.8rem',
                                                fontWeight: 600,
                                                color: rubrique.hasHistorique ? '#4CAF50' : '#999',
                                                background: rubrique.hasHistorique ? 'rgba(76, 175, 80, 0.1)' : 'transparent'
                                            }}>
                                                {rubrique.nbHistorique > 0 ? `${rubrique.nbHistorique} ${t('years')}` : t('none')}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                            <span style={{
                                                padding: '0.2rem 0.5rem',
                                                borderRadius: '8px',
                                                fontSize: '0.8rem',
                                                fontWeight: 600,
                                                color: rubrique.hasProjections ? '#e53935' : '#999',
                                                background: rubrique.hasProjections ? 'rgba(229, 57, 53, 0.1)' : 'transparent'
                                            }}>
                                                {rubrique.nbProjections > 0 ? `${rubrique.nbProjections} ${t('years')}` : t('none')}
                                            </span>
                                        </td>
                                        <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Button
                                                    icon="pi pi-eye"
                                                    rounded
                                                    text
                                                    severity="info"
                                                    tooltip={t('viewDetails')}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenDetail(rubrique);
                                                    }}
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {/* Dialog détail */}
            <Dialog
                visible={showDetailDialog}
                style={{ width: '95%', maxWidth: '1200px' }}
                header={
                    detail ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <i className="pi pi-chart-line" style={{ fontSize: '1.3rem', color: '#2196f3' }} />
                            <span>{detail.code} — {detail.libelle}</span>
                        </div>
                    ) : t('loading')
                }
                modal
                onHide={() => { setShowDetailDialog(false); setDetail(null); }}
            >
                {loadingDetail ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: '#2196f3' }} />
                        <p style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('loading')}</p>
                    </div>
                ) : detail ? (
                    <div>
                        {/* En-tête info */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '1rem',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{
                                padding: '1rem 1.25rem',
                                background: isDarkMode ? 'rgba(25, 118, 210, 0.1)' : 'rgba(25, 118, 210, 0.06)',
                                borderRadius: '12px',
                                border: '1px solid rgba(25, 118, 210, 0.2)',
                                textAlign: 'center'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <i className="pi pi-building" style={{ color: '#1976d2', fontSize: '1rem' }} />
                                    <span style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('revenueAgency')}</span>
                                </div>
                                <div style={{ fontSize: '1rem', fontWeight: 700, color: isDarkMode ? '#e0e0e0' : '#1a237e' }}>
                                    {detail.regieCode}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#666', marginTop: '0.2rem' }}>
                                    {detail.regieLibelle}
                                </div>
                            </div>
                            <div style={{
                                padding: '1rem 1.25rem',
                                background: isDarkMode ? 'rgba(76, 175, 80, 0.1)' : 'rgba(76, 175, 80, 0.06)',
                                borderRadius: '12px',
                                border: '1px solid rgba(76, 175, 80, 0.2)',
                                textAlign: 'center'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <i className="pi pi-database" style={{ color: '#4CAF50', fontSize: '1rem' }} />
                                    <span style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('history')}</span>
                                </div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#4CAF50' }}>
                                    {detail.historique.length}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#666', marginTop: '0.2rem' }}>
                                    {t('years')}
                                </div>
                            </div>
                            <div style={{
                                padding: '1rem 1.25rem',
                                background: isDarkMode ? 'rgba(229, 57, 53, 0.1)' : 'rgba(229, 57, 53, 0.06)',
                                borderRadius: '12px',
                                border: '1px solid rgba(229, 57, 53, 0.2)',
                                textAlign: 'center'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <i className="pi pi-chart-line" style={{ color: '#e53935', fontSize: '1rem' }} />
                                    <span style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t('projections')}</span>
                                </div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#e53935' }}>
                                    {detail.projections.filter(p => p.statut === 'GENEREE' || p.statut === 'SAISIE' || p.statut === 'CONSOLIDÉ').length}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: isDarkMode ? '#8b9dc3' : '#666', marginTop: '0.2rem' }}>
                                    {t('years')}
                                </div>
                            </div>
                        </div>

                        {/* Courbe d'évolution */}
                        {(detail.historique.length > 0 || detail.projections.filter(p => p.statut === 'GENEREE' || p.statut === 'SAISIE' || p.statut === 'CONSOLIDÉ').length > 0) && (
                            <Card style={{
                                background: isDarkMode ? '#1b2838' : '#ffffff',
                                border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                                borderRadius: '12px',
                                marginBottom: '1.5rem'
                            }}>
                                <h3 style={{
                                    color: isDarkMode ? '#5090d3' : '#1565c0',
                                    margin: '0 0 1rem 0',
                                    fontSize: '1rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}>
                                    <i className="pi pi-chart-line" />
                                    {t('evolutionAndProjections')}
                                </h3>
                                <div style={{ height: '350px', position: 'relative' }}>
                                    <Chart
                                        type="line"
                                        data={buildChartData()!}
                                        options={chartOptions}
                                        style={{ height: '100%', width: '100%' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', fontSize: '0.8rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <div style={{ width: '12px', height: '3px', background: '#1976d2', borderRadius: '2px' }} />
                                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('chartHistorical')}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <div style={{ width: '12px', height: '3px', background: '#e53935', borderRadius: '2px', borderBottom: '2px dashed #e53935' }} />
                                        <span style={{ color: isDarkMode ? '#8b9dc3' : '#666' }}>{t('chartProjections')}</span>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* Tableau combiné historique + projections */}
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '0.9rem',
                                borderRadius: '8px',
                                overflow: 'hidden'
                            }}>
                                <thead>
                                    <tr style={{
                                        background: isDarkMode ? '#1e3a5f' : '#2196f3',
                                        color: 'white'
                                    }}>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '90px' }}>{t('year')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '120px' }}>{t('type')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '180px' }}>{t('amount')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '110px' }}>{t('reliability')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, width: '100px' }}>{t('status')}</th>
                                        <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>{t('observations')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {getDetailRows().map((row, idx) => (
                                        <tr key={`${row.annee}-${row.type}`} style={{
                                            background: idx % 2 === 0
                                                ? (isDarkMode ? '#152238' : '#ffffff')
                                                : (isDarkMode ? '#1a2d47' : '#f8f9fa'),
                                            borderBottom: isDarkMode ? '1px solid #2c4a6a' : '1px solid #e8e8e8'
                                        }}>
                                            <td style={{
                                                padding: '10px 16px',
                                                textAlign: 'center',
                                                fontWeight: 700,
                                                color: isDarkMode ? '#64b5f6' : '#1976d2'
                                            }}>
                                                {row.annee}
                                            </td>
                                            <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                <span style={{
                                                    padding: '0.2rem 0.6rem',
                                                    borderRadius: '12px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    background: row.type === 'HISTORIQUE'
                                                        ? 'rgba(25, 118, 210, 0.12)'
                                                        : 'rgba(229, 57, 53, 0.12)',
                                                    color: row.type === 'HISTORIQUE' ? '#1976d2' : '#e53935',
                                                    border: `1px solid ${row.type === 'HISTORIQUE' ? 'rgba(25, 118, 210, 0.3)' : 'rgba(229, 57, 53, 0.3)'}`
                                                }}>
                                                    {row.type === 'HISTORIQUE' ? t('chartHistorical') : t('menuProjection')}
                                                </span>
                                            </td>
                                            <td style={{
                                                padding: '10px 16px',
                                                textAlign: 'center',
                                                fontWeight: 600,
                                                color: row.type === 'HISTORIQUE'
                                                    ? (isDarkMode ? '#81c784' : '#2e7d32')
                                                    : (row.montantSaisi != null ? (isDarkMode ? '#64b5f6' : '#2196F3') : (isDarkMode ? '#ef9a9a' : '#c62828'))
                                            }}>
                                                {row.type === 'PROJECTION' && row.montantSaisi != null ? (
                                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                                                        {formatMontant(row.montantSaisi)}
                                                        <i className="pi pi-pencil" style={{ fontSize: '0.6rem', color: '#2196F3' }} />
                                                    </span>
                                                ) : formatMontant(row.montant)}
                                            </td>
                                            <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                {row.type === 'PROJECTION' && row.fiabilite !== null && row.fiabilite !== undefined ? (
                                                    <span style={{
                                                        padding: '0.2rem 0.6rem',
                                                        borderRadius: '12px',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 600,
                                                        background: row.fiabilite >= 80 ? 'rgba(76, 175, 80, 0.15)' :
                                                            row.fiabilite >= 50 ? 'rgba(255, 152, 0, 0.15)' :
                                                                'rgba(244, 67, 54, 0.15)',
                                                        color: row.fiabilite >= 80 ? '#4CAF50' :
                                                            row.fiabilite >= 50 ? '#FF9800' :
                                                                '#f44336',
                                                        border: `1px solid ${row.fiabilite >= 80 ? 'rgba(76, 175, 80, 0.3)' :
                                                            row.fiabilite >= 50 ? 'rgba(255, 152, 0, 0.3)' :
                                                                'rgba(244, 67, 54, 0.3)'}`
                                                    }}>
                                                        {formatFiabilite(row.fiabilite)}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#999' }}>-</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                                {row.type === 'PROJECTION' && row.statut ? (
                                                    <span style={{
                                                        padding: '0.25rem 0.6rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 600,
                                                        background: row.statut === 'GENEREE' ? '#4CAF50' :
                                                            row.statut === 'CONSOLIDÉ' ? '#FF9800' :
                                                                row.statut === 'SAISIE' ? '#2196F3' :
                                                                    row.statut === 'ERREUR' ? '#f44336' : '#9e9e9e',
                                                        color: 'white'
                                                    }}>
                                                        {row.statut}
                                                    </span>
                                                ) : row.type === 'HISTORIQUE' ? (
                                                    <span style={{
                                                        padding: '0.25rem 0.6rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 600,
                                                        background: '#1976d2',
                                                        color: 'white'
                                                    }}>
                                                        ACTUAL
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#999' }}>-</span>
                                                )}
                                            </td>
                                            <td style={{
                                                padding: '10px 16px',
                                                textAlign: 'center',
                                                fontSize: '0.82rem',
                                                color: row.statut === 'ERREUR'
                                                    ? '#f44336'
                                                    : (isDarkMode ? '#b0b0b0' : '#666')
                                            }}>
                                                {row.observations || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : null}
            </Dialog>
        </div>
    );
}
