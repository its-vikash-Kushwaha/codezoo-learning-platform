
import { useState, useEffect } from 'react';
import { User } from '../types';

// Simple hash for demo consistency (matches server logic expectation)
const simpleHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0;
    }
    return hash.toString();
};

const API_URL = 'http://localhost:3001/api';

// Shape of the pending Google profile awaiting username/password selection
export interface PendingGoogleUser {
    googleId: string;
    email: string;
    firstName: string;
    lastName: string;
}

const useAuth = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [pendingGoogleUser, setPendingGoogleUser] = useState<PendingGoogleUser | null>(null);

    // ── Initial Check ────────────────────────────────────────────────────────────
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const oauthUserParam = params.get('oauth_user');
        const newGoogleUserParam = params.get('new_google_user');
        const oauthError = params.get('error');

        // Case 1: Returning Google user — log in immediately
        if (oauthUserParam) {
            try {
                const oauthUser: User = JSON.parse(decodeURIComponent(oauthUserParam));
                setCurrentUser(oauthUser);
                localStorage.setItem('currentUserId', oauthUser.id);
                localStorage.setItem('currentUserData', JSON.stringify(oauthUser));
                if (oauthUser.isAdmin) fetchAllUsers();
                window.history.replaceState({}, document.title, window.location.pathname);
                return;
            } catch (e) {
                console.error('Failed to parse oauth_user param', e);
            }
        }

        // Case 2: Brand-new Google user — show profile-completion form
        if (newGoogleUserParam) {
            try {
                const pending: PendingGoogleUser = JSON.parse(decodeURIComponent(newGoogleUserParam));
                setPendingGoogleUser(pending);
                window.history.replaceState({}, document.title, window.location.pathname);
                return;
            } catch (e) {
                console.error('Failed to parse new_google_user param', e);
            }
        }

        if (oauthError) {
            console.error('OAuth login failed:', oauthError);
            window.history.replaceState({}, document.title, window.location.pathname);
        }

        // Case 3: Restore from localStorage
        const storedUser = localStorage.getItem('currentUserData');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
            if (JSON.parse(storedUser).isAdmin) fetchAllUsers();
        }
    }, []);

    const fetchAllUsers = async () => {
        try {
            const res = await fetch(`${API_URL}/users`);
            const data = await res.json();
            if (Array.isArray(data)) setUsers(data);
        } catch (e) {
            console.error("Failed to fetch users", e);
        }
    };

    // ── Normal Login ─────────────────────────────────────────────────────────────
    const login = async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
        try {
            const passwordHash = simpleHash(password);
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password: passwordHash })
            });
            const data = await response.json();
            if (data.success) {
                setCurrentUser(data.user);
                localStorage.setItem('currentUserId', data.user.id);
                localStorage.setItem('currentUserData', JSON.stringify(data.user));
                if (data.user.isAdmin) fetchAllUsers();
                return { success: true, message: 'Logged in successfully!' };
            } else {
                return { success: false, message: data.message || 'Login failed' };
            }
        } catch (error) {
            return { success: false, message: 'Server connection failed. Is the server running?' };
        }
    };

    // ── Google OAuth Login ───────────────────────────────────────────────────────
    const loginWithGoogle = () => {
        window.location.href = `${API_URL}/auth/google`;
    };

    // ── Complete Google Profile (new users) ──────────────────────────────────────
    const completeGoogleProfile = async (
        username: string,
        password: string
    ): Promise<{ success: boolean; message: string }> => {
        if (!pendingGoogleUser) return { success: false, message: 'No pending Google sign-in found.' };

        try {
            const passwordHash = simpleHash(password);
            const response = await fetch(`${API_URL}/auth/google/complete-profile`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    googleId: pendingGoogleUser.googleId,
                    email: pendingGoogleUser.email,
                    firstName: pendingGoogleUser.firstName,
                    lastName: pendingGoogleUser.lastName,
                    username,
                    passwordHash
                })
            });
            const data = await response.json();
            if (data.success) {
                setCurrentUser(data.user);
                localStorage.setItem('currentUserId', data.user.id);
                localStorage.setItem('currentUserData', JSON.stringify(data.user));
                setPendingGoogleUser(null);
                return { success: true, message: 'Account created! Welcome to CodeZoo!' };
            } else {
                return { success: false, message: data.message || 'Profile setup failed.' };
            }
        } catch (error) {
            return { success: false, message: 'Server connection failed.' };
        }
    };

    // ── Register ─────────────────────────────────────────────────────────────────
    interface RegisterDetails {
        firstName: string;
        lastName: string;
        email: string;
        mobile: string;
        gender: string;
    }

    const register = async (username: string, password: string, details?: RegisterDetails): Promise<{ success: boolean; message: string }> => {
        try {
            const passwordHash = simpleHash(password);
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, passwordHash, ...details })
            });
            const data = await response.json();
            if (data.success) {
                await login(username, password);
                return { success: true, message: 'Registration successful!' };
            } else {
                return { success: false, message: data.message || 'Registration failed' };
            }
        } catch (error) {
            return { success: false, message: 'Server connection failed.' };
        }
    };

    // ── Logout ───────────────────────────────────────────────────────────────────
    const logout = () => {
        setCurrentUser(null);
        setPendingGoogleUser(null);
        localStorage.removeItem('currentUserId');
        localStorage.removeItem('currentUserData');
        fetch(`${API_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => { });
    };

    const updateUserList = (newUsers: User[]) => setUsers(newUsers);

    return { users, currentUser, pendingGoogleUser, login, loginWithGoogle, completeGoogleProfile, register, logout, updateUserList };
};

export default useAuth;
