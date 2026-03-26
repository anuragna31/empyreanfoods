import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '@/lib/api';

interface ProfileUser {
    id: number;
    user_id: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
    address_line_1?: string;
    address_line_2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
    roles?: {
        role?: string;
    } | null;
}

interface AuthContextType {
    user: ProfileUser | null;
    userRole: string | null;
    signUp: (email: string, password: string, firstName?: string, lastName?: string, phone?: string) => Promise<any>;
    signIn: (email: string, password: string) => Promise<any>;
    signOut: () => Promise<void>;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<ProfileUser | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const resolveRole = (role?: string | null) => {
        if (!role) return 'user';
        const normalized = role.toLowerCase();
        if (normalized === 'users') return 'user';
        return normalized;
    };

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const token = api.getToken();
                if (token) {
                    const profile = await api.getProfile();
                    if (profile) {
                        setUser(profile);
                        setUserRole(resolveRole(profile?.roles?.role));
                    } else {
                        setUser(null);
                        setUserRole(null);
                    }
                } else {
                    setUser(null);
                    setUserRole(null);
                }
            } catch (err) {
                console.error('Failed to get profile', err);
                setUser(null);
                setUserRole(null);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    const signUp = async (email: string, password: string, firstName?: string, lastName?: string, phone?: string) => {
        try {
            const payload: any = { email, password, password_confirmation: password };
            if (firstName) payload.first_name = firstName;
            if (lastName) payload.last_name = lastName;
            if (phone) payload.phone = phone;
            const res = await api.register(payload);
            return res;
        } catch (err) {
            return { error: err };
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const res = await api.login(email, password);
            const token = res?.access_token;
            if (token) {
                api.setToken(token);
                const profile = await api.getProfile();
                if (profile) {
                setUser(profile);
                setUserRole(resolveRole(profile?.roles?.role));
                }
            }
            return res;
        } catch (err) {
            return { error: err };
        }
    };

    const signOut = async () => {
        try {
            if (api.getToken()) {
                await api.logout();
            }
        } catch (err) {
            // ignore
        } finally {
            api.setToken(null);
            setUser(null);
            setUserRole(null);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            userRole,
            signUp,
            signIn,
            signOut,
            loading
        }}>
        {children}
        </AuthContext.Provider>
    );
};