import { useState } from "react";
import type { Teacher } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { Pagination } from "../components/ui/pagination";
import { ScoreCard } from "../components/ui/score-card";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { deleteTeacher, getTeacherStats, listTeachers } from "../features/teachers/api";
import { TeacherFormModal } from "../features/teachers/teacher-form-modal";
import { getErrorMessage } from "../lib/api-client";
import { usePagedResource } from "../lib/use-paged-resource";
import { useResource } from "../lib/use-resource";

function genderLabel(gender: Teacher["gender"]): string { return gender === "MALE" ? "L" : "P"; }

export function TeachersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const teachers = usePagedResource(listTeachers);
  const stats = useResource(getTeacherStats);
  const [formInitial, setFormInitial] = useState<Teacher | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Teacher | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void { setFormInitial(null); setIsFormOpen(true); }
  function openEdit(teacher: Teacher): void { setFormInitial(teacher); setIsFormOpen(true); }
  async function handleSaved(message: string): Promise<void> {
    setIsFormOpen(false); showToast(message, "success");
    await Promise.all([teachers.refetch(), stats.refetch()]);
  }
  async function confirmDelete(): Promise<void> {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteTeacher(deleting.id);
      showToast("Guru dihapus", "success");
      setDeleting(null);
      await Promise.all([teachers.refetch(), stats.refetch()]);
    } catch (error) { showToast(getErrorMessage(error), "error"); }
    finally { setIsDeleting(false); }
  }

  const baseColumns: Column<Teacher>[] = [
    { header: "NIP", render: (t) => t.nip },
    { header: "Nama", render: (t) => t.name },
    { header: "L/P", render: (t) => genderLabel(t.gender) },
    { header: "Email", render: (t) => t.email ?? "—" },
    { header: "Mengajar", render: (t) => t.classes.map((c) => c.name).join(", ") || "—" },
    { header: "Wali Kelas", render: (t) => t.homeroomOf.map((c) => c.name).join(", ") || "—" },
  ];
  const columns: Column<Teacher>[] = isAdmin
    ? [...baseColumns, { header: "Aksi", render: (t) => (
        <div className="flex gap-2">
          <Button variant="secondary" className="px-2 py-1" onClick={() => openEdit(t)}>Ubah</Button>
          <Button variant="danger" className="px-2 py-1" onClick={() => setDeleting(t)}>Hapus</Button>
        </div>
      ) }]
    : baseColumns;

  const hasSearch = teachers.search.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-text">Guru</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Guru</Button> : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ScoreCard label="Guru Aktif" value={stats.data?.total ?? "—"} />
        <ScoreCard label="Laki-laki (aktif)" value={stats.data?.male ?? "—"} />
        <ScoreCard label="Perempuan (aktif)" value={stats.data?.female ?? "—"} />
      </div>

      <div className="max-w-sm">
        <label htmlFor="teacher-search" className="sr-only">Cari guru</label>
        <input id="teacher-search" type="search" value={teachers.search} onChange={(e) => teachers.setSearch(e.target.value)} placeholder="Cari nama atau NIP…" className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
      </div>

      {teachers.isLoading && teachers.rows.length === 0 ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : teachers.error && teachers.rows.length === 0 ? (
        <ErrorState message={teachers.error} onRetry={() => void teachers.refetch()} />
      ) : teachers.rows.length === 0 ? (
        <EmptyState title={hasSearch ? "Tidak ada hasil" : "Belum ada guru"} description={hasSearch ? "Coba kata kunci lain." : (isAdmin ? "Tambah guru dengan tombol Tambah Guru." : "Tidak ada guru di kelas Anda.")} />
      ) : (
        <>
          <DataTable columns={columns} rows={teachers.rows} getRowKey={(t) => t.id} />
          <Pagination page={teachers.page} totalPages={teachers.totalPages} total={teachers.total} onPageChange={teachers.setPage} />
        </>
      )}

      <TeacherFormModal open={isFormOpen} initial={formInitial} onClose={() => setIsFormOpen(false)} onSaved={(m) => { void handleSaved(m); }} />
      <ConfirmDialog open={deleting !== null} title="Hapus Guru" message={`Hapus guru ${deleting?.name ?? ""}? ${deleting?.email ? "Akun login terkait juga akan dihapus. " : ""}Tindakan ini tidak dapat dibatalkan.`} isPending={isDeleting} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
