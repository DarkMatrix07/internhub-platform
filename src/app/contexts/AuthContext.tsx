import { createContext, useContext, useMemo, useState } from "react";
import type { Role, User } from "../../shared/types/domain";
import { usersRepo } from "../../shared/storage/repositories";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (payload: RegisterInput) => { ok: boolean; error?: string; devOtp?: string };
  verifyOtp: (email: string, otp: string) => { ok: boolean; error?: string };
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(usersRepo.getCurrentUser());

  const login = (email: string, password: string) => {
    const result = usersRepo.login(email, password);
    if (!result.ok) return result;

    setUser(result.user ?? null);
    return { ok: true };
  };

  const register = (payload: RegisterInput) => {
    return usersRepo.register(payload);
  };

  const verifyOtp = (email: string, otp: string) => {
    const result = usersRepo.verifyOtp(email, otp);
    if (!result.ok) return result;
    setUser(result.user ?? null);
    return { ok: true };
  };

  const logout = () => {
    usersRepo.logout();
    setUser(null);
  };

  const refreshUser = () => {
    setUser(usersRepo.getCurrentUser());
  };

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      verifyOtp,
      logout,
      refreshUser,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return ctx;
}
