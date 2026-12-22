import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool, withTransaction } from "../lib/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.resolve(__dirname, "../../migrations");

export async function runMigrations(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  // Baseline aman: jika schema_migrations kosong tapi tabel inti 001 sudah ada
  // (mis. migrasi dijalankan manual sebelumnya), catat 001 sebagai terpakai
  // tanpa mengeksekusi ulang SQL-nya. Tidak ada reset/drop data.
  const applied = await pool.query<{ filename: string }>(
    "SELECT filename FROM schema_migrations",
  );
  if (applied.rowCount === 0) {
    const teachers = await pool.query<{ exists: string | null }>(
      "SELECT to_regclass('public.teachers')::text AS exists",
    );
    const teachersExists = teachers.rows[0]?.exists != null;
    if (teachersExists && files.includes("001_init.sql")) {
      await pool.query(
        "INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING",
        ["001_init.sql"],
      );
      console.log("[migrate] baseline: 001_init.sql sudah ada, ditandai sebagai applied");
    }
  }

  for (const file of files) {
    const existing = await pool.query<{ filename: string }>(
      "SELECT filename FROM schema_migrations WHERE filename = $1",
      [file],
    );
    if (existing.rowCount && existing.rowCount > 0) {
      continue;
    }

    const sql = await readFile(path.join(migrationsDir, file), "utf8");
    await withTransaction(async (client) => {
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (filename) VALUES ($1)",
        [file],
      );
    });
    console.log(`[migrate] applied ${file}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(async () => {
      await pool.end();
      console.log("[migrate] selesai");
    })
    .catch(async (error: unknown) => {
      const message = error instanceof Error ? error.message : "unknown error";
      console.error("[migrate] gagal:", message);
      await pool.end();
      process.exit(1);
    });
}
