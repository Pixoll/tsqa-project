import { api } from "@/api";

import  {
  type BodyLoginAccessTokenApiAuthLoginPost as LoginCredentials,
  type Result,
  type User,
  type UserCreate,
} from "@/api";
import { config } from "@/config";
import { useActiveWorkout } from "@/context/ActiveWorkoutContext";
import type { ReactNode } from "react";
import { createContext, type JSX, useContext, useEffect, useState } from "react";

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<Result<undefined>>;
  register: (userData: UserCreate) => Promise<Result<undefined>>;
  logout: () => void;
  setUser: (user: User) => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem(config.tokenStorageKey));
  const [loading, setLoading] = useState(true);
  const { loadActiveWorkout } = useActiveWorkout();

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem(config.tokenStorageKey);
      const storedUser = localStorage.getItem(config.userStorageKey);

      if (storedToken && storedUser) {
        try {
          const result = await api.readUserMeApiUsersMeGet();

          if (!result.data) {
            localStorage.removeItem(config.tokenStorageKey);
            localStorage.removeItem(config.userStorageKey);
            setToken(null);
            setUser(null);
          } else {
            setUser(result.data);
            setToken(storedToken);
          }
        } catch (error) {
          console.error(error);
          localStorage.removeItem(config.tokenStorageKey);
          localStorage.removeItem(config.userStorageKey);
          setToken(null);
          setUser(null);
        }
      } else {
        localStorage.removeItem(config.tokenStorageKey);
        localStorage.removeItem(config.userStorageKey);
        setToken(null);
        setUser(null);
      }
      await loadActiveWorkout();
      setLoading(false);
    };

    void initAuth();
  }, [loadActiveWorkout]);

  const login = async (credentials: LoginCredentials): Promise<Result<undefined>> => {
    try {
      const loginResult = await api.loginAccessTokenApiAuthLoginPost({
        body: credentials,
      });

      if (!loginResult.data) {
        return {
          ok: false,
          error: api.parseError(loginResult.error),
        };
      }

      // Set token in localStorage first so the API interceptor can use it
      const newToken = loginResult.data.access_token;
      localStorage.setItem(config.tokenStorageKey, newToken);
      setToken(newToken);

      // Now get the current user with the token set
      const userResult = await api.readUserMeApiUsersMeGet();

      if (!userResult.data) {
        return {
          ok: false,
          error: api.parseError(userResult.error),
        };
      }

      localStorage.setItem(config.userStorageKey, JSON.stringify(userResult.data));
      setUser(userResult.data);
      await loadActiveWorkout();

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      console.error(error);
      return {
        ok: false,
        error: api.parseError(error),
      };
    }
  };

  const register = async (userData: UserCreate): Promise<Result<undefined>> => {
    try {
      const registerResult = await api.createUserOpenApiUsersRegisterPost({
        body: userData,
      });

      if (!registerResult.data) {
        return {
          ok: false,
          error: api.parseError(registerResult.error),
        };
      }

      // Try to auto-login, but don't fail if it doesn't work
      try {
        return await login({ email: userData.email, password: userData.password });
      } catch (loginError) {
        // Registration succeeded, but auto-login failed
        // User can manually log in instead, send as succeeded to not show error
        console.warn("Auto-login after registration failed:", loginError);
        return {
          ok: true,
          data: undefined,
        };
      }
    } catch (error) {
      console.error(error);
      return {
        ok: false,
        error: api.parseError(error),
      };
    }
  };

  const logout = () => {
    localStorage.removeItem(config.tokenStorageKey);
    localStorage.removeItem(config.userStorageKey);
    setToken(null);
    setUser(null);
    void loadActiveWorkout();
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    setUser,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
