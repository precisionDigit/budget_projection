import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

interface PageCard {
    title: string;
    description: string;
    icon: string;
    path: string;
    color: string;
}

export default function DonneesReferencePage() {
    const navigate = useNavigate();
    const { isDarkMode } = useTheme();
    const { t } = useLanguage();

    const pages: PageCard[] = [
        {
            title: t('menuFiscalYear'),
            description: t('descFiscalYear'),
            icon: 'pi pi-calendar',
            path: '/exercice-budgetaire',
            color: '#1976d2'
        },
        {
            title: t('menuFramework'),
            description: t('descFramework'),
            icon: 'pi pi-compass',
            path: '/cadrage',
            color: '#26a69a'
        },
        {
            title: t('menuBudgetLineType'),
            description: t('descBudgetLineType'),
            icon: 'pi pi-tags',
            path: '/type-rubrique',
            color: '#7b1fa2'
        },
        {
            title: t('menuAgency'),
            description: t('descAgency'),
            icon: 'pi pi-building',
            path: '/regie',
            color: '#f57c00'
        },
        {
            title: t('menuBudgetLine'),
            description: t('descBudgetLine'),
            icon: 'pi pi-list',
            path: '/rubrique',
            color: '#d32f2f'
        },
        {
            title: t('menuFactor'),
            description: t('descFactor'),
            icon: 'pi pi-chart-bar',
            path: '/facteur',
            color: '#388e3c'
        },
        {
            title: t('menuHypothesis'),
            description: t('descHypothesis'),
            icon: 'pi pi-chart-line',
            path: '/hypothese',
            color: '#5c6bc0'
        }
    ];

    return (
        <div className="p-4">
            <div className="mb-4">
                <h1
                    className="text-3xl font-bold mb-2"
                    style={{ color: isDarkMode ? '#5090d3' : '#1565c0' }}
                >
                    <i className="pi pi-table mr-3" style={{ fontSize: '2rem' }}></i>
                    {t('referenceDataTitle')}
                </h1>
                <p style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '1rem' }}>
                    {t('refSelectCategory')}
                </p>
            </div>

            <div
                className="grid"
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '1.5rem',
                    marginTop: '2rem'
                }}
            >
                {pages.map((page) => (
                    <Card
                        key={page.path}
                        className="page-card"
                        style={{
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            border: isDarkMode ? '1px solid #2c3e50' : '1px solid #e0e0e0',
                            borderRadius: '12px',
                            overflow: 'hidden',
                            background: isDarkMode ? '#1b2838' : '#ffffff'
                        }}
                        onClick={() => navigate(page.path)}
                    >
                        <div style={{ padding: '1.5rem' }}>
                            <div
                                style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '12px',
                                    background: `linear-gradient(135deg, ${page.color} 0%, ${page.color}cc 100%)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1rem',
                                    boxShadow: `0 4px 15px ${page.color}40`
                                }}
                            >
                                <i
                                    className={page.icon}
                                    style={{ fontSize: '1.5rem', color: '#ffffff' }}
                                ></i>
                            </div>
                            <h3
                                style={{
                                    margin: '0 0 0.5rem 0',
                                    fontSize: '1.1rem',
                                    fontWeight: 600,
                                    color: isDarkMode ? '#e0e0e0' : '#333'
                                }}
                            >
                                {page.title}
                            </h3>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: '0.875rem',
                                    color: isDarkMode ? '#8b9dc3' : '#666'
                                }}
                            >
                                {page.description}
                            </p>
                            <Button
                                label={t('access')}
                                icon="pi pi-arrow-right"
                                iconPos="right"
                                className="p-button-text mt-3"
                                style={{
                                    padding: '0.5rem 0',
                                    color: page.color
                                }}
                            />
                        </div>
                    </Card>
                ))}
            </div>

            <style>{`
                .page-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
                }
                .page-card .p-card-body {
                    padding: 0 !important;
                }
                .page-card .p-card-content {
                    padding: 0 !important;
                }
            `}</style>
        </div>
    );
}
