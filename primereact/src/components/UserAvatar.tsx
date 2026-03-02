import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu } from 'primereact/menu';
import { Button } from 'primereact/button';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export const UserAvatar = () => {
    const menuRef = useRef<Menu>(null);
    const navigate = useNavigate();
    const { user, logout, switchUser } = useAuth();
    const { isDarkMode } = useTheme();
    const { t } = useLanguage();

    // Vérifier que l'utilisateur a le bon format (nom, prenoms)
    const isValidUser = user && user.nom && user.prenoms;

    // Utiliser useEffect pour déconnecter un utilisateur invalide (ancien format)
    useEffect(() => {
        if (user && !isValidUser) {
            logout();
        }
    }, [user, isValidUser, logout]);

    if (!isValidUser) return null;

    const initials = `${user.prenoms.charAt(0)}${user.nom.charAt(0)}`.toUpperCase();

    const menuItems = [
        {
            template: () => (
                <div
                    style={{
                        padding: '0.75rem 1rem',
                        borderBottom: `1px solid ${isDarkMode ? '#1e3a5f' : '#e0e0e0'}`,
                        marginBottom: '0.5rem'
                    }}
                >
                    <div style={{ fontWeight: 600, color: isDarkMode ? '#5090d3' : '#1565c0' }}>
                        {user.prenoms} {user.nom}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: isDarkMode ? '#8b9dc3' : '#666', marginTop: '0.25rem' }}>
                        {user.email}
                    </div>
                </div>
            )
        },
        {
            label: t('switchUser'),
            icon: 'pi pi-users',
            command: () => {
                switchUser();
                navigate('/login');
            }
        },
        {
            separator: true
        },
        {
            label: t('logout'),
            icon: 'pi pi-sign-out',
            command: () => {
                logout();
                navigate('/login');
            },
            className: 'logout-menu-item'
        }
    ];

    return (
        <>
            <Button
                className="user-avatar-button p-button-rounded p-button-text"
                onClick={(e) => menuRef.current?.toggle(e)}
                style={{
                    padding: 0,
                    width: '36px',
                    height: '36px',
                    minWidth: '36px',
                    borderRadius: '50%',
                    background: isDarkMode
                        ? 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)'
                        : 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
                    border: `2px solid ${isDarkMode ? '#5090d3' : '#ce93d8'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isDarkMode ? '0 2px 8px rgba(25, 118, 210, 0.3)' : '0 2px 8px rgba(156, 39, 176, 0.4)'
                }}
                tooltip={`${user.prenoms} ${user.nom}`}
                tooltipOptions={{ position: 'bottom' }}
            >
                <span
                    style={{
                        color: '#fff',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        letterSpacing: '0.02em'
                    }}
                >
                    {initials}
                </span>
            </Button>
            <Menu
                ref={menuRef}
                popup
                model={menuItems}
                className={`user-menu ${isDarkMode ? 'dark-mode-menu' : ''}`}
                style={{
                    minWidth: '220px',
                    marginTop: '0.5rem'
                }}
            />
            <style>{`
                .user-avatar-button:hover {
                    transform: scale(1.05);
                    box-shadow: 0 4px 12px rgba(25, 118, 210, 0.4) !important;
                }
                .user-menu.dark-mode-menu {
                    background-color: #0a1929 !important;
                    border: 1px solid #1e3a5f !important;
                }
                .user-menu.dark-mode-menu .p-menuitem-link {
                    color: #b2bac2 !important;
                }
                .user-menu.dark-mode-menu .p-menuitem-link:hover {
                    background-color: #132f4c !important;
                }
                .user-menu.dark-mode-menu .p-menuitem-icon {
                    color: #5090d3 !important;
                }
                .user-menu .logout-menu-item .p-menuitem-link {
                    color: #ef5350 !important;
                }
                .user-menu .logout-menu-item .p-menuitem-icon {
                    color: #ef5350 !important;
                }
                .user-menu .logout-menu-item .p-menuitem-link:hover {
                    background-color: rgba(239, 83, 80, 0.1) !important;
                }
            `}</style>
        </>
    );
};
