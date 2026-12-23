import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import { AuthContext } from "./authContextValue";

function readStoredUser() {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem("token"));
    const [user, setUser] = useState(() => readStoredUser());
    const [currentUserId, setCurrentUserId] = useState(() => {
        const stored = readStoredUser();
        return stored?.id || stored?._id ? String(stored.id || stored._id) : null;
    });

    const login = useCallback((newToken, userData = null) => {
        localStorage.setItem("token", newToken);
        setToken(newToken);

        if (userData) {
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
            const id = userData.id || userData._id;
            setCurrentUserId(id ? String(id) : null);
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
        setCurrentUserId(null);
    }, []);

    const updateUserProfile = useCallback((userData) => {
        if (!userData) return;
        setUser((prev) => {
            const merged = { ...(prev || {}), ...userData };
            localStorage.setItem("user", JSON.stringify(merged));
            return merged;
        });
    }, []);

    // Resolve userId from /auth/profile if we have a token but no cached userId
    useEffect(() => {
        if (!token || currentUserId) return;

        let cancelled = false;
        API.get("/auth/profile")
            .then((res) => {
                if (cancelled) return;
                const uid = res.data.user?._id || res.data.user?.id || res.data.userId;
                if (uid) {
                    setCurrentUserId(String(uid));
                }
            })
            .catch(() => {
                // Handled by 401 interceptor if token is invalid/expired
            });

        return () => {
            cancelled = true;
        };
    }, [token, currentUserId]);

    // Auto-logout on 401 responses
    useEffect(() => {
        const handleUnauthorized = () => logout();
        window.addEventListener("auth:unauthorized", handleUnauthorized);
        return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
    }, [logout]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                currentUserId,
                login,
                logout,
                updateUserProfile,
                isAuthenticated: !!token
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
