import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/context/authContextValue";
import { ROUTES } from "@/constants/routes";
import { setUnauthorizedHandler, toApiError } from "@/services/apiClient";
import { authService } from "@/services/authService";
import { getRoleHomeRoute } from "@/utils/roleRoutes";
import { tokenStorage } from "@/utils/tokenStorage";

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState("");

  const handleUnauthorized = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setSessionExpiredMessage("Your session has expired. Please sign in again.");
    navigate(ROUTES.LOGIN, { replace: true });
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
  }, [handleUnauthorized]);

  useEffect(() => {
    let isMounted = true;
    const token = tokenStorage.get();

    if (!token) {
      setIsInitializing(false);
      return;
    }

    authService
      .getMe()
      .then((me) => {
        if (isMounted) {
          setUser(me);
        }
      })
      .catch(() => {
        tokenStorage.clear();
        if (isMounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsInitializing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(
    async (credentials) => {
      setSessionExpiredMessage("");
      try {
        const res = await authService.login(credentials);
        tokenStorage.set(res.accessToken);
        setUser(res.user);
        navigate(getRoleHomeRoute(res.user.role), { replace: true });
        return res.user;
      } catch (err) {
        throw toApiError(err);
      }
    },
    [navigate]
  );

  const register = useCallback(
    async (payload) => {
      setSessionExpiredMessage("");
      try {
        const res = await authService.register(payload);
        tokenStorage.set(res.accessToken);
        setUser(res.user);
        navigate(getRoleHomeRoute(res.user.role), { replace: true });
        return res.user;
      } catch (err) {
        throw toApiError(err);
      }
    },
    [navigate]
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    setSessionExpiredMessage("");
    navigate(ROUTES.LOGIN, { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isInitializing,
        sessionExpiredMessage,
        clearSessionExpiredMessage: () => setSessionExpiredMessage(""),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
