import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { isDarkMode, toggleDarkMode } = useTheme();
    const { t, language, toggleLanguage } = useLanguage();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const toast = useRef<Toast>(null);

    const handleLogin = async () => {
        if (!email || !password) {
            setError(t('allFieldsRequired'));
            return;
        }

        setLoading(true);
        setError('');

        const result = await login(email, password);

        setLoading(false);

        if (result.success) {
            // Afficher notification de succès
            toast.current?.show({
                severity: 'success',
                summary: t('success'),
                detail: t('loginTitle'),
                life: 2000
            });
            // Rediriger vers le dashboard après un court délai
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } else {
            setError(result.error || t('error'));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleLogin();
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    };

    return (
        <div
            className="login-page"
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isDarkMode
                    ? 'linear-gradient(135deg, #0a1929 0%, #001e3c 50%, #0a1929 100%)'
                    : 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 50%, #e3f2fd 100%)',
                padding: '1rem',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            <Toast ref={toast} position="top-center" />
            {/* Animated background elements */}
            <div
                style={{
                    position: 'absolute',
                    top: '-50%',
                    left: '-50%',
                    width: '200%',
                    height: '200%',
                    background: isDarkMode
                        ? 'radial-gradient(circle at 30% 40%, rgba(25, 118, 210, 0.1) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(38, 198, 218, 0.08) 0%, transparent 50%)'
                        : 'radial-gradient(circle at 30% 40%, rgba(25, 118, 210, 0.15) 0%, transparent 40%), radial-gradient(circle at 70% 60%, rgba(66, 165, 245, 0.1) 0%, transparent 40%)',
                    animation: 'pulse 8s ease-in-out infinite',
                    pointerEvents: 'none'
                }}
            />

            {/* Top-right controls */}
            <div style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                zIndex: 100,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
            }}>
                <Button
                    label={language === 'fr' ? 'EN' : 'FR'}
                    onClick={toggleLanguage}
                    className="p-button-rounded p-button-text"
                    style={{
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        width: '2.5rem',
                        height: '2.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    tooltip={language === 'fr' ? 'Switch to English' : 'Passer en Français'}
                    tooltipOptions={{ position: 'left' }}
                />
                <Button
                    icon={isDarkMode ? 'pi pi-sun' : 'pi pi-moon'}
                    onClick={toggleDarkMode}
                    className="theme-toggle p-button-rounded p-button-text"
                    style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                    tooltip={isDarkMode ? t('lightMode') : t('darkMode')}
                    tooltipOptions={{ position: 'left' }}
                />
            </div>

            <Card
                className="login-card"
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    background: isDarkMode
                        ? 'rgba(10, 25, 41, 0.95)'
                        : 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    border: isDarkMode
                        ? '1px solid rgba(30, 58, 95, 0.5)'
                        : '1px solid rgba(25, 118, 210, 0.15)',
                    borderRadius: '16px',
                    boxShadow: isDarkMode
                        ? '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05) inset'
                        : '0 20px 60px rgba(25, 118, 210, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8) inset',
                    overflow: 'hidden',
                    position: 'relative',
                    zIndex: 10
                }}
            >
                {/* Header gradient bar */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: 'linear-gradient(90deg, #1976d2 0%, #26c6da 50%, #1976d2 100%)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 3s linear infinite'
                    }}
                />

                <div style={{ padding: '2rem' }}>
                    {/* Logo/Title */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div
                            style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '16px',
                                background: isDarkMode
                                    ? 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)'
                                    : 'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem',
                                boxShadow: '0 8px 24px rgba(25, 118, 210, 0.3)'
                            }}
                        >
                            <i
                                className="pi pi-chart-line"
                                style={{ fontSize: '2rem', color: '#fff' }}
                            />
                        </div>
                        <h1
                            style={{
                                margin: '0 0 0.5rem',
                                fontSize: '1.5rem',
                                fontWeight: 700,
                                color: isDarkMode ? '#5090d3' : '#1565c0',
                                letterSpacing: '-0.02em'
                            }}
                        >
                            Budget Projections
                        </h1>
                        <p
                            style={{
                                margin: 0,
                                fontSize: '0.875rem',
                                color: isDarkMode ? '#8b9dc3' : '#666',
                                opacity: 0.8
                            }}
                        >
                            {t('loginSubtitle')}
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <Message
                            severity="error"
                            text={error}
                            style={{ width: '100%', marginBottom: '1rem' }}
                        />
                    )}

                    {/* Login form */}
                    <form onSubmit={handleSubmit} autoComplete="on">
                        <div style={{ marginBottom: '1rem' }}>
                            <label
                                htmlFor="email-input"
                                style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    color: isDarkMode ? '#b2bac2' : '#333'
                                }}
                            >
                                {t('email')}
                            </label>
                            <InputText
                                id="email-input"
                                name="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="votre.email@Budget.gov"
                                className="w-full"
                                style={{ width: '100%' }}
                                autoComplete="email"
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label
                                htmlFor="password-input"
                                style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    color: isDarkMode ? '#b2bac2' : '#333'
                                }}
                            >
                                {t('password')}
                            </label>
                            <Password
                                inputId="password-input"
                                name="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Votre mot de passe"
                                toggleMask
                                feedback={false}
                                className="w-full"
                                inputStyle={{ width: '100%' }}
                                style={{ width: '100%' }}
                                autoComplete="current-password"
                            />
                        </div>

                        <Button
                            type="submit"
                            label={loading ? t('loggingIn') : t('loginButton')}
                            icon={loading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
                            disabled={loading}
                            className="w-full"
                            style={{
                                width: '100%',
                                padding: '0.875rem 1.5rem',
                                fontSize: '0.95rem',
                                fontWeight: 600,
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                                border: 'none',
                                boxShadow: '0 4px 15px rgba(25, 118, 210, 0.4)',
                                transition: 'all 0.3s ease'
                            }}
                        />
                    </form>

                    {/* Register link */}
                    {/* L'inscription est gérée par l'administrateur */}

                    {/* Footer */}
                    <div
                        style={{
                            marginTop: '2rem',
                            textAlign: 'center',
                            fontSize: '0.75rem',
                            color: isDarkMode ? '#5a6a7a' : '#999'
                        }}
                    >
                        © 2026 Budget - BUDGET-PROJECTIONS
                    </div>
                </div>
            </Card>

            {/* CSS animations */}
            <style>{`
                @keyframes pulse {
                    0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
                    50% { transform: scale(1.05) rotate(1deg); opacity: 0.8; }
                }
                @keyframes shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                .login-card .p-card-body {
                    padding: 0 !important;
                }
                .login-card .p-card-content {
                    padding: 0 !important;
                }
                .login-card .p-password {
                    width: 100% !important;
                    display: block !important;
                }
                .login-card .p-password .p-inputtext {
                    width: 100% !important;
                }
                .login-card .p-password input {
                    width: 100% !important;
                }
                .login-card .p-password .p-password-input {
                    width: 100% !important;
                }
            `}</style>
        </div>
    );
};

export default LoginPage;
