import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8082/api';

// Types de rôles
export type UserRole = 'ADMINISTRATEUR' | 'AGENT_CENTRAL' | 'ANALYSTE_REGIE';

// Interface utilisateur
export interface User {
    id: string;
    nom: string;
    prenoms: string;
    email: string;
    role: UserRole;
    regie?: { id: string; code: string; libelle: string };
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (nom: string, prenoms: string, email: string, password: string, role: UserRole, regieId?: string | null) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    switchUser: () => void;
    hasRole: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

const SESSION_DURATION_MS = 60 * 60 * 1000; // 1 heure

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const savedUser = localStorage.getItem('auth_user');
        const loginTime = localStorage.getItem('auth_login_time');
        if (savedUser && loginTime) {
            // Vérifier si la session a expiré
            if (Date.now() - parseInt(loginTime, 10) > SESSION_DURATION_MS) {
                localStorage.removeItem('auth_user');
                localStorage.removeItem('auth_login_time');
                return null;
            }
            try {
                return JSON.parse(savedUser);
            } catch {
                return null;
            }
        }
        if (savedUser && !loginTime) {
            // Pas de timestamp → session invalide
            localStorage.removeItem('auth_user');
            return null;
        }
        return null;
    });

    // Vérification périodique de l'expiration de session (toutes les 60s)
    useEffect(() => {
        const interval = setInterval(() => {
            const loginTime = localStorage.getItem('auth_login_time');
            if (loginTime && Date.now() - parseInt(loginTime, 10) > SESSION_DURATION_MS) {
                localStorage.removeItem('auth_user');
                localStorage.removeItem('auth_login_time');
                setUser(null);
            }
        }, 60_000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (user) {
            localStorage.setItem('auth_user', JSON.stringify(user));
        } else {
            localStorage.removeItem('auth_user');
            localStorage.removeItem('auth_login_time');
        }
    }, [user]);

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await axios.post(`${API_URL}/auth/login`, { email, password });
            if (response.data.success) {
                setUser(response.data.user);
                localStorage.setItem('auth_login_time', Date.now().toString());
                return { success: true };
            }
            return { success: false, error: 'Erreur inconnue' };
        } catch (error: any) {
            const message = error.response?.data?.error || 'Erreur de connexion';
            return { success: false, error: message };
        }
    };

    const register = async (nom: string, prenoms: string, email: string, password: string, role: UserRole, regieId?: string | null): Promise<{ success: boolean; error?: string }> => {
        try {
            const response = await axios.post(`${API_URL}/auth/register`, { nom, prenoms, email, password, role, regieId });
            if (response.data.success) {
                // Ne pas auto-connecter - l'utilisateur doit se connecter manuellement
                return { success: true };
            }
            return { success: false, error: 'Erreur inconnue' };
        } catch (error: any) {
            const message = error.response?.data?.error || 'Erreur d\'inscription';
            return { success: false, error: message };
        }
    };

    const logout = () => {
        setUser(null);
    };

    const switchUser = () => {
        setUser(null);
    };

    const hasRole = (allowedRoles: UserRole[]): boolean => {
        if (!user) return false;
        return allowedRoles.includes(user.role);
    };

    const isAuthenticated = user !== null;

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout, switchUser, hasRole }}>
            {children}
        </AuthContext.Provider>
    );
};
