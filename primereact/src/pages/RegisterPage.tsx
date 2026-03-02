import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import { Toast } from 'primereact/toast';
import { Dropdown } from 'primereact/dropdown';
import { useAuth, type UserRole } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../service/api';

const RegisterPage = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const { isDarkMode, toggleDarkMode } = useTheme();

    const [nom, setNom] = useState('');
    const [prenoms, setPrenoms] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>('ADMINISTRATEUR');
    const [selectedRegieId, setSelectedRegieId] = useState<string | null>(null);
    const [regies, setRegies] = useState<{ id: string; code: string; libelle: string }[]>([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const toast = useRef<Toast>(null);

    const roleOptions = [
        { label: 'Administrateur', value: 'ADMINISTRATEUR' },
        { label: 'Agent Central', value: 'AGENT_CENTRAL' },
        { label: 'Analyste de Régie', value: 'ANALYSTE_REGIE' }
    ];

    // Charger les régies au montage
    useEffect(() => {
        const loadRegies = async () => {
            try {
                const response = await api.get('/admin/regies');
                setRegies(response.data);
            } catch (err) {
                console.error('Erreur lors du chargement des régies:', err);
            }
        };
        loadRegies();
    }, []);

    const validatePassword = (pwd: string): string | null => {
        if (pwd.length < 8) {
            return 'Le mot de passe doit contenir au moins 8 caractères';
        }
        if (!/[a-zA-Z]/.test(pwd)) {
            return 'Le mot de passe doit contenir au moins une lettre';
        }
        if (!/[0-9]/.test(pwd)) {
            return 'Le mot de passe doit contenir au moins un chiffre';
        }
        return null;
    };

    const handleRegister = async () => {
        // Validation des champs
        if (!nom || !prenoms || !email || !password || !confirmPassword) {
            setError('Veuillez remplir tous les champs');
            return;
        }

        // Validation du mot de passe
        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        // Vérification de la confirmation
        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        // Vérification de la régie pour ANALYSTE_REGIE
        if (role === 'ANALYSTE_REGIE' && !selectedRegieId) {
            setError('Veuillez sélectionner une régie');
            return;
        }

        setLoading(true);
        setError('');

        const result = await register(nom, prenoms, email, password, role, role === 'ANALYSTE_REGIE' ? selectedRegieId : null);

        setLoading(false);

        if (result.success) {
            // Afficher notification de succès
            toast.current?.show({
                severity: 'success',
                summary: 'Inscription réussie',
                detail: 'Votre compte a été créé. Veuillez vous connecter.',
                life: 3000
            });
            // Rediriger vers la page de login après un court délai
            setTimeout(() => navigate('/login'), 1500);
        } else {
            setError(result.error || 'Erreur d\'inscription');
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleRegister();
        }
    };

    return (
        <div
            className="register-page"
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
            {/* Animated background */}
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

            {/* Theme toggle */}
            <Button
                icon={isDarkMode ? 'pi pi-sun' : 'pi pi-moon'}
                onClick={toggleDarkMode}
                className="theme-toggle p-button-rounded p-button-text"
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', zIndex: 100 }}
                tooltip={isDarkMode ? 'Mode Clair' : 'Mode Sombre'}
                tooltipOptions={{ position: 'left' }}
            />

            <Card
                className="register-card"
                style={{
                    width: '100%',
                    maxWidth: '480px',
                    background: isDarkMode ? 'rgba(10, 25, 41, 0.95)' : 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    border: isDarkMode ? '1px solid rgba(30, 58, 95, 0.5)' : '1px solid rgba(25, 118, 210, 0.15)',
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
                        background: 'linear-gradient(90deg, #26c6da 0%, #1976d2 50%, #26c6da 100%)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 3s linear infinite'
                    }}
                />

                <div style={{ padding: '2rem' }}>
                    {/* Logo/Title */}
                    <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                        <div
                            style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '14px',
                                background: isDarkMode
                                    ? 'linear-gradient(135deg, #26c6da 0%, #0097a7 100%)'
                                    : 'linear-gradient(135deg, #4dd0e1 0%, #26c6da 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem',
                                boxShadow: '0 8px 24px rgba(38, 198, 218, 0.3)'
                            }}
                        >
                            <i className="pi pi-user-plus" style={{ fontSize: '1.75rem', color: '#fff' }} />
                        </div>
                        <h1
                            style={{
                                margin: '0 0 0.5rem',
                                fontSize: '1.4rem',
                                fontWeight: 700,
                                color: isDarkMode ? '#5090d3' : '#1565c0'
                            }}
                        >
                            Créer un compte
                        </h1>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>
                            Rejoignez Budget Projections
                        </p>
                    </div>

                    {/* Error message */}
                    {error && <Message severity="error" text={error} style={{ width: '100%', marginBottom: '1rem' }} />}

                    {/* Form fields */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                                Nom
                            </label>
                            <InputText
                                value={nom}
                                onChange={(e) => setNom(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="DUPONT"
                                className="w-full"
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                                Prénoms
                            </label>
                            <InputText
                                value={prenoms}
                                onChange={(e) => setPrenoms(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Jean Pierre"
                                className="w-full"
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                            Email
                        </label>
                        <InputText
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="jean.dupont@Budget.gov"
                            className="w-full"
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                            Mot de passe
                        </label>
                        <Password
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Min. 8 caractères avec lettres et chiffres"
                            toggleMask
                            feedback={false}
                            className="w-full"
                            inputStyle={{ width: '100%' }}
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                            Confirmer le mot de passe
                        </label>
                        <Password
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Répétez le mot de passe"
                            toggleMask
                            feedback={false}
                            className="w-full"
                            inputStyle={{ width: '100%' }}
                            style={{ width: '100%' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                            Rôle
                        </label>
                        <Dropdown
                            value={role}
                            onChange={(e) => {
                                setRole(e.value);
                                if (e.value !== 'ANALYSTE_REGIE') {
                                    setSelectedRegieId(null);
                                }
                            }}
                            options={roleOptions}
                            placeholder="Sélectionnez un rôle"
                            className="w-full"
                            style={{ width: '100%' }}
                        />
                    </div>

                    {/* Champ Régie - affiché uniquement pour ANALYSTE_REGIE */}
                    {role === 'ANALYSTE_REGIE' && (
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 500, color: isDarkMode ? '#b2bac2' : '#333' }}>
                                Régie <span style={{ color: '#f44336' }}>*</span>
                            </label>
                            <Dropdown
                                value={selectedRegieId}
                                onChange={(e) => setSelectedRegieId(e.value)}
                                options={regies.map(r => ({ label: `${r.code} - ${r.libelle}`, value: r.id }))}
                                placeholder="Sélectionnez votre régie"
                                className="w-full"
                                style={{ width: '100%' }}
                            />
                            <small style={{ color: isDarkMode ? '#8b9dc3' : '#666', fontSize: '0.75rem' }}>
                                Vous n'aurez accès qu'aux données de cette régie
                            </small>
                        </div>
                    )}

                    <Button
                        label={loading ? 'Inscription...' : 'S\'inscrire'}
                        icon={loading ? 'pi pi-spin pi-spinner' : 'pi pi-user-plus'}
                        onClick={handleRegister}
                        disabled={loading}
                        className="w-full"
                        style={{
                            width: '100%',
                            padding: '0.875rem 1.5rem',
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, #26c6da 0%, #0097a7 100%)',
                            border: 'none',
                            boxShadow: '0 4px 15px rgba(38, 198, 218, 0.4)'
                        }}
                    />

                    {/* Login link */}
                    <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: isDarkMode ? '#8b9dc3' : '#666' }}>
                        Déjà un compte ?{' '}
                        <Link to="/login" style={{ color: isDarkMode ? '#5090d3' : '#1976d2', textDecoration: 'none', fontWeight: 600 }}>
                            Se connecter
                        </Link>
                    </div>
                </div>
            </Card>

            <style>{`
                @keyframes pulse {
                    0%, 100% { transform: scale(1) rotate(0deg); opacity: 1; }
                    50% { transform: scale(1.05) rotate(1deg); opacity: 0.8; }
                }
                @keyframes shimmer {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                .register-card .p-card-body, .register-card .p-card-content { padding: 0 !important; }
                .register-card .p-password { width: 100% !important; display: block !important; }
                .register-card .p-password .p-inputtext { width: 100% !important; }
                .register-card .p-password input { width: 100% !important; }
                .register-card .p-password .p-password-input { width: 100% !important; }
            `}</style>
        </div>
    );
};

export default RegisterPage;
