import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth, type UserRole } from './context/AuthContext';
import ExerciceBudgetairePage from './pages/ExerciceBudgetairePage';
import CadragePage from './pages/CadragePage';
import TypeRubriquePage from './pages/TypeRubriquePage';
import RegiePage from './pages/RegiePage';
import RubriquePage from './pages/RubriquePage';
import FacteurPage from './pages/FacteurPage';
import HypothesePage from './pages/HypothesePage';
import DonneesReferencePage from './pages/DonneesReferencePage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import UtilisateurPage from './pages/UtilisateurPage';
import RecetteHistoriquePage from './pages/RecetteHistoriquePage';
import FacteurValeurPage from './pages/FacteurValeurPage';
import ProjectionRegiePage from './pages/ProjectionRegiePage';
import ConsultationRubriquesPage from './pages/ConsultationRubriquesPage';
import ConsolidationPage from './pages/ConsolidationPage';


// Styles PrimeReact & PrimeIcons
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import './App.css';
import './index.css'; // DOIT être en dernier pour écraser les styles PrimeReact

// Composant pour protéger les routes (authentification)
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
};

// Composant pour protéger les routes par rôle
const RoleProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: UserRole[] }) => {
    const { user } = useAuth();

    if (!user || !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

// Composant pour rediriger les utilisateurs connectés
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated } = useAuth();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

function AppRoutes() {
    return (
        <Routes>
            {/* Route de login publique */}
            <Route path="/login" element={
                <PublicRoute>
                    <LoginPage />
                </PublicRoute>
            } />


            {/* Routes protégées */}
            <Route path="/" element={
                <ProtectedRoute>
                    <Layout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="consultation-rubriques" element={<ConsultationRubriquesPage />} />

                {/* Routes ADMINISTRATEUR + ANALYSTE_REGIE */}
                <Route path="donnees-reference" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <DonneesReferencePage />
                    </RoleProtectedRoute>
                } />
                <Route path="exercice-budgetaire" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <ExerciceBudgetairePage />
                    </RoleProtectedRoute>
                } />
                <Route path="cadrage" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <CadragePage />
                    </RoleProtectedRoute>
                } />
                <Route path="type-rubrique" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <TypeRubriquePage />
                    </RoleProtectedRoute>
                } />
                <Route path="regie" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <RegiePage />
                    </RoleProtectedRoute>
                } />
                <Route path="utilisateur" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR']}>
                        <UtilisateurPage />
                    </RoleProtectedRoute>
                } />
                <Route path="recette-historique" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <RecetteHistoriquePage />
                    </RoleProtectedRoute>
                } />
                <Route path="facteur-valeur" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <FacteurValeurPage />
                    </RoleProtectedRoute>
                } />

                {/* Routes ADMINISTRATEUR + ANALYSTE_REGIE */}
                <Route path="rubrique" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <RubriquePage />
                    </RoleProtectedRoute>
                } />
                <Route path="facteur" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <FacteurPage />
                    </RoleProtectedRoute>
                } />
                <Route path="hypothese" element={
                    <RoleProtectedRoute allowedRoles={['ADMINISTRATEUR', 'ANALYSTE_REGIE', 'AGENT_CENTRAL']}>
                        <HypothesePage />
                    </RoleProtectedRoute>
                } />

                {/* Routes ANALYSTE_REGIE uniquement */}
                <Route path="projection-regie" element={
                    <RoleProtectedRoute allowedRoles={['ANALYSTE_REGIE']}>
                        <ProjectionRegiePage />
                    </RoleProtectedRoute>
                } />

                {/* Routes AGENT_CENTRAL uniquement */}
                <Route path="consolidation" element={
                    <RoleProtectedRoute allowedRoles={['AGENT_CENTRAL']}>
                        <ConsolidationPage />
                    </RoleProtectedRoute>
                } />
            </Route>

            {/* Redirection par défaut vers login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

function AppRoot() {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <AuthProvider>
                    <HashRouter>
                        <AppRoutes />
                    </HashRouter>
                </AuthProvider>
            </LanguageProvider>
        </ThemeProvider>
    );
}

export default AppRoot;
