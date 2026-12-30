import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        fetch("/api/bff/me", { credentials: "include" })
            .then((res) => (res.ok ? res.json() : { authenticated: false }))
            .then((data) => {
                if (!cancelled) {
                    setUser(data.authenticated ? data : null);
                    setLoading(false);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setUser(null);
                    setLoading(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, []);

    function login(returnPath = `${window.location.pathname}${window.location.search}`) {
        if (returnPath && returnPath !== "/") {
            sessionStorage.setItem("post_login_redirect", returnPath);
        }
        window.location.href = "/oauth2/authorization/front-bff-client";
    }

    function logout() {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = "/logout";
        document.body.appendChild(form);
        form.submit();
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                loading,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}