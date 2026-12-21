import { createContext } from "react";
import type { LoginInput, User } from "@sekolahku/shared";

export type AuthContextValue = {
  user: User | null;
  isRestoring: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
