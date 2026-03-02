import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { PanelMenu } from 'primereact/panelmenu';
import { Button } from 'primereact/button';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { UserAvatar } from './UserAvatar';
import { useMemo, useState, useEffect } from 'react';

export const Layout = () => {
    const { isDarkMode, toggleDarkMode } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    // Determine current path
    const currentPath = location.pathname;

    // Define pages in Données de Référence
    const donneesReferencePages = [
        { label: t('menuFiscalYear'), icon: 'pi pi-fw pi-calendar', path: '/exercice-budgetaire' },
        { label: t('menuFramework'), icon: 'pi pi-fw pi-compass', path: '/cadrage' },
        { label: t('menuBudgetLineType'), icon: 'pi pi-fw pi-tags', path: '/type-rubrique' },
        { label: t('menuAgency'), icon: 'pi pi-fw pi-building', path: '/regie' },
        { label: t('menuBudgetLine'), icon: 'pi pi-fw pi-list', path: '/rubrique' },
        { label: t('menuFactor'), icon: 'pi pi-fw pi-chart-bar', path: '/facteur' },
        { label: t('menuHypothesis'), icon: 'pi pi-fw pi-chart-line', path: '/hypothese' },
        { label: t('menuHistoricalRevenue'), icon: 'pi pi-fw pi-history', path: '/recette-historique' },
        { label: t('menuFactorValues'), icon: 'pi pi-fw pi-percentage', path: '/facteur-valeur' }
    ];

    // Check if current page is one of the child pages (for auto-expansion)
    const isChildPageActive = donneesReferencePages.some(p => currentPath === p.path);

    // Use state for expanded keys to prevent animation on each navigation
    const [expandedKeys, setExpandedKeys] = useState<{ [key: string]: boolean }>(
        isChildPageActive ? { '0': true } : {}
    );

    // Update expanded state only when transitioning between parent and child pages
    useEffect(() => {
        if (isChildPageActive && !expandedKeys?.['0']) {
            setExpandedKeys({ '0': true });
        } else if (currentPath === '/donnees-reference' && expandedKeys?.['0']) {
            setExpandedKeys({});
        }
    }, [isChildPageActive, currentPath]);

    // Toggle expand/collapse without navigation
    const toggleExpand = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setExpandedKeys(prev => prev?.['0'] ? {} : { '0': true } as { [key: string]: boolean });
    };

    // Build menu items with active state based on user role
    const items = useMemo(() => {
        const userRole = user?.role || 'ADMINISTRATEUR';
        const menuItems: any[] = [];

        // Dashboard - visible pour tous
        menuItems.push({
            label: t('menuDashboard'),
            icon: 'pi pi-fw pi-chart-bar',
            className: currentPath === '/dashboard' ? 'active-menu-item' : '',
            command: () => navigate('/dashboard')
        });

        // Budget Lines Overview
        menuItems.push({
            label: t('menuBudgetLinesOverview'),
            icon: 'pi pi-fw pi-list',
            className: currentPath === '/consultation-rubriques' ? 'active-menu-item' : '',
            command: () => navigate('/consultation-rubriques')
        });

        // Projection - visible uniquement pour ANALYSTE_REGIE
        if (userRole === 'ANALYSTE_REGIE') {
            menuItems.push({
                label: t('menuProjection'),
                icon: 'pi pi-fw pi-chart-line',
                className: currentPath === '/projection-regie' ? 'active-menu-item' : '',
                command: () => navigate('/projection-regie')
            });
        }

        // Consolidation - visible uniquement pour AGENT_CENTRAL
        if (userRole === 'AGENT_CENTRAL') {
            menuItems.push({
                label: t('menuConsolidation'),
                icon: 'pi pi-fw pi-verified',
                className: currentPath === '/consolidation' ? 'active-menu-item' : '',
                command: () => navigate('/consolidation')
            });
        }

        // Données de Référence - visible pour TOUS les rôles
        menuItems.push({
            key: '0',
            label: t('menuReferenceData'),
            icon: 'pi pi-fw pi-table',
            className: currentPath === '/donnees-reference' ? 'active-menu-item' : '',
            command: () => navigate('/donnees-reference'),
            template: (item: any, options: any) => (
                <div
                    className={options.className}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 1rem',
                        cursor: 'pointer',
                        width: '100%',
                        color: 'white'
                    }}
                >
                    <div
                        onClick={() => navigate('/donnees-reference')}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}
                    >
                        <i className={`${item.icon} p-menuitem-icon text-white`}></i>
                        <span className="p-menuitem-text text-white">{item.label}</span>
                    </div>
                    <i
                        className={`pi ${expandedKeys?.['0'] ? 'pi-chevron-down' : 'pi-chevron-right'} p-menuitem-icon text-white`}
                        onClick={toggleExpand}
                        style={{
                            padding: '0.25rem',
                            cursor: 'pointer',
                            transition: 'transform 0.2s'
                        }}
                    ></i>
                </div>
            ),
            items: donneesReferencePages.map(page => ({
                label: page.label,
                icon: page.icon,
                className: currentPath === page.path ? 'active-menu-item' : '',
                command: () => navigate(page.path)
            }))
        });

        // Menu Administrateur - uniquement pour ADMINISTRATEUR
        if (userRole === 'ADMINISTRATEUR') {
            menuItems.push({
                label: t('menuUserManagement'),
                icon: 'pi pi-fw pi-users',
                className: currentPath === '/utilisateur' ? 'active-menu-item' : '',
                command: () => navigate('/utilisateur')
            });
        }



        return menuItems;
    }, [currentPath, navigate, expandedKeys, user?.role, language]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
            {/* Header horizontal fixe en haut - style Gmail */}
            <div
                className="app-header"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '64px',
                    backgroundColor: isDarkMode ? '#1b2838' : '#ffffff',
                    borderBottom: `1px solid ${isDarkMode ? '#2c3e50' : '#e0e0e0'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 1rem',
                    zIndex: 1100,
                    boxShadow: isDarkMode ? '0 2px 4px rgba(0,0,0,0.2)' : '0 1px 2px rgba(0,0,0,0.1)',
                    transition: 'all 0.3s ease'
                }}
            >
                {/* Section gauche - Logo/Titre */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontWeight: 'bold',
                        fontSize: '1.25rem',
                        color: isDarkMode ? '#5090d3' : '#1976d2'
                    }}
                >
                    <i className="pi pi-chart-line" style={{ fontSize: '1.5rem' }} />
                    <span>Budget Projections</span>
                </div>

                {/* Section droite - Icônes utilitaires (style Gmail) */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Button
                        icon={isDarkMode ? 'pi pi-sun' : 'pi pi-moon'}
                        onClick={toggleDarkMode}
                        className="theme-toggle p-button-rounded p-button-text"
                        tooltip={isDarkMode ? t('lightMode') : t('darkMode')}
                        tooltipOptions={{ position: 'bottom' }}
                        style={{
                            color: isDarkMode ? '#b2bac2' : '#5f6368',
                            width: '40px',
                            height: '40px'
                        }}
                    />
                    <Button
                        onClick={toggleLanguage}
                        className="p-button-rounded p-button-text"
                        tooltip={language === 'fr' ? 'English' : 'Français'}
                        tooltipOptions={{ position: 'bottom' }}
                        style={{
                            color: isDarkMode ? '#b2bac2' : '#5f6368',
                            width: '40px',
                            height: '40px',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            letterSpacing: '0.02em',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        {language === 'fr' ? 'EN' : 'FR'}
                    </Button>
                    <UserAvatar />
                </div>
            </div>

            {/* Contenu principal avec sidebar et contenu */}
            <div style={{ display: 'flex', marginTop: '64px', minHeight: 'calc(100vh - 64px)', width: '100%' }}>
                {/* Sidebar - fixé à gauche */}
                <div
                    className="sidebar-container"
                    style={{
                        width: '220px',
                        minWidth: '220px',
                        position: 'fixed',
                        top: '64px',
                        left: 0,
                        height: 'calc(100vh - 64px)',
                        background: isDarkMode
                            ? '#1b2838'
                            : 'linear-gradient(to bottom, #1976d2 0%, #1565c0 100%)',
                        borderRight: `1px solid ${isDarkMode ? '#2c3e50' : '#1565c0'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'all 0.3s ease',
                        zIndex: 1000
                    }}
                >
                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        <PanelMenu
                            model={items}
                            className="w-full border-none"
                            expandedKeys={expandedKeys}
                            onExpandedKeysChange={(e) => setExpandedKeys(e.value as { [key: string]: boolean })}
                        />
                    </div>
                </div>

                {/* Contenu principal - prend tout l'espace restant */}
                <div
                    className="main-container"
                    style={{
                        flex: 1,
                        marginLeft: '220px',
                        backgroundColor: isDarkMode ? '#0d1b2a' : '#f4f6f9',
                        padding: '1.5rem',
                        overflowY: 'auto',
                        minHeight: 'calc(100vh - 64px)',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <div
                        className="content-card"
                        style={{
                            backgroundColor: isDarkMode ? '#1b2838' : '#fff',
                            borderRadius: '8px',
                            padding: '1.5rem',
                            boxShadow: isDarkMode ? '0 2px 8px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                            minHeight: 'calc(100vh - 64px - 3rem)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
};
