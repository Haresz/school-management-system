# SekolahKu — School Management System

Aplikasi manajemen sekolah (siswa, guru, kelas, laporan) dengan frontend React + backend Express + PostgreSQL.

## Stack
- `frontend/`: React + Vite + TypeScript + Tailwind
- `backend/`: Node.js + Express + TypeScript
- `shared/`: Zod schemas (dipakai frontend & backend)
- Database: PostgreSQL (`pg`, SQL mentah, tanpa ORM)

## Prasyarat
- Node.js 20+
- Database PostgreSQL (mis. Supabase)

## Konfigurasi
1. Salin env backend:
   ```bash
   cp backend/.env.example backend/.env
   ```
2. Isi `backend/.env` (jangan commit):
   - `DATABASE_URL` — connection string PostgreSQL
   - `JWT_SECRET` — secret JWT
   - `PORT` — default `3000`
   - `NODE_ENV` — `development` / `production`

Frontend: `frontend/.env` mengatur `VITE_USE_MOCK`. Untuk mode API nyata set `VITE_USE_MOCK=false` (default pada repo ini).

## Install
```bash
npm install
```

## Migrasi & seed
```bash
npm run migrate
npm run seed
```
Migrasi bersifat idempotent (mencatat file di `schema_migrations`, tiap file 1 transaksi). Seed idempotent (`ON CONFLICT DO NOTHING`). **Jangan reset database tanpa izin.**

Akun demo (hasil seed):
- Admin: `admin@sekolah.id` / `admin123`
- Guru: `guru@sekolah.id` / `guru12345`

## Development
Jalankan backend dan frontend terpisah (Vite proxy `/api` ke `http://localhost:3000`):
```bash
npm run dev:backend
npm run dev:frontend
```

## Build & start (production / API nyata)
```bash
npm run build
npm run start
```
`build` membangun `shared`, `backend`, lalu `frontend`. Backend akan melayani `frontend/dist` (SPA fallback, `/api` tidak ditangkap fallback).

## Verifikasi
```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy (Vercel)
- Target: 1 project Vercel dari root repo (Hobby).
- Konfigurasi sudah disiapkan di `vercel.json` (root): build `npm run build`, output static `frontend/dist`, rewrite `/api/(.*)` ke function `/api`, dan fallback SPA ke `/index.html`.
- Entry function: `api/index.ts` (default-export Express app yang sama, tanpa `listen()`).
- Set Environment Variables di Vercel Project Settings: `DATABASE_URL`, `JWT_SECRET` (opsional `NODE_ENV=production`). **Jangan commit secret/.env**.
- Endpoint API tetap same-origin `/api/*`; frontend memakai path relatif `/api`.
- Dev lokal tetap: `npm run dev:backend` + `npm run dev:frontend`. Start lokal tetap: `npm run build && npm run start`.

## Catatan
- Kontrak API: `.opencode/skills/api-contract/SKILL.md` (sumber kebenaran).
- Aturan role: ADMIN akses penuh; GURU read-only dan hanya data kelas yang dia ampu/wali.
- Jangan commit `.env` / secret.
