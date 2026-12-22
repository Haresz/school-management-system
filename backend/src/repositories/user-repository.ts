import type { Role, User } from "@sekolahku/shared";
import { pool } from "../lib/db.js";
import type { DbClient } from "../lib/db.js";

export type AuthUser = User;

type UserRow = {
  id: string;
  email: string;
  role: Role;
  teacherId: string | null;
};

type UserWithPasswordRow = UserRow & {
  passwordHash: string;
};

const USER_COLUMNS = `
  id,
  email,
  role,
  teacher_id AS "teacherId"
`;

export async function findUserByEmailForLogin(
  email: string,
  client: DbClient = pool,
): Promise<UserWithPasswordRow | null> {
  const result = await client.query<UserWithPasswordRow>(
    `SELECT ${USER_COLUMNS}, password_hash AS "passwordHash"
     FROM users
     WHERE email = $1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findUserById(
  id: string,
  client: DbClient = pool,
): Promise<AuthUser | null> {
  const result = await client.query<UserRow>(
    `SELECT ${USER_COLUMNS}
     FROM users
     WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}
