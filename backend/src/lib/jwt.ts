import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@sekolahku/shared";
import { env } from "./env.js";

export type SessionPayload = {
  sub: string;
  role: Role;
};

const secret = new TextEncoder().encode(env.JWT_SECRET);
const COOKIE_NAME = "session";
const EXPIRES_IN = "8h";

export function sessionCookieName(): string {
  return COOKIE_NAME;
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.NODE_ENV === "production",
    path: "/",
  };
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(EXPIRES_IN)
    .sign(secret);
}

export async function verifySession(token: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
  const sub = payload.sub;
  const role = payload.role;
  if (typeof sub !== "string" || (role !== "ADMIN" && role !== "GURU")) {
    throw new Error("Payload sesi tidak valid");
  }
  return { sub, role };
}
