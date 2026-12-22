import { AppError } from "../lib/app-error.js";
import { verifyPassword } from "../lib/password.js";
import { findUserByEmailForLogin } from "../repositories/user-repository.js";
import type { AuthUser } from "../repositories/user-repository.js";

export async function login(email: string, password: string): Promise<AuthUser> {
  const user = await findUserByEmailForLogin(email);
  if (!user) {
    throw new AppError(401, "Email atau password salah");
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    throw new AppError(401, "Email atau password salah");
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    teacherId: user.teacherId,
  };
}
