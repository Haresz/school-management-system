import { useState } from "react";
import type { Student, StudentStatus } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { Pagination } from "../components/ui/pagination";
import { ScoreCard } from "../components/ui/score-card";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { listAllClasses } from "../features/classes/api";
import { deleteStudent, getStudentStats, listStudents } from "../features/students/api";
import { StudentFormModal } from "../features/students/student-form-modal";
import { getErrorMessage } from "../lib/api-client";
import { usePagedResource } from "../lib/use-paged-resource";
import { useResource } from "../lib/use-resource";

function StatusBadge({ status }: { status: StudentStatus }) {
  const isActive = status === "ACTIVE";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${isActive ? "bg-success/10 text-success" : "bg-muted/10 text-muted"}`}>
      {isActive ? "Aktif" : "Nonaktif"}
    </span>
  );
}
function genderLabel(gender: Student["gender"]): string { return gender === "MALE" ? "L" : "P"; }

export function StudentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const students = usePagedResource(listStudents);
  const stats = useResource(getStudentStats);
  const classes = useResource(listAllClasses); // semua opsi untuk dropdown
  const [formInitial, setFormInitial] = useState<Student | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void { setFormInitial(null); setIsFormOpen(true); }
  function openEdit(student: Student): void { setFormInitial(student); setIsFormOpen(true); }
  async function handleSaved(message: string): Promise<void> {
    setIsFormOpen(false);
    showToast(message, "success");
    await Promise.all([students.refetch(), stats.refetch()]);
  }
  async function confirmDelete(): Promise<void> {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteStudent(deleting.id);
      showToast("Siswa dihapus", "success");
      setDeleting(null);
      await Promise.all([students.refetch(), stats.refetch()]);
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const baseColumns: Column<Student>[] = [
    { header: "NIS", render: (s) => s.nis },
    { header: "Nama", render: (s) => s.name },
    { header: "L/P", render: (s) => genderLabel(s.gender) },
    { header: "Angkatan", render: (s) => String(s.entryYear) },
    { header: "Kelas", render: (s) => s.class?.name ?? "—" },
    { header: "Status", render: (s) => <StatusBadge status={s.status} /> },
  ];
  const columns: Column<Student>[] = isAdmin
    ? [...baseColumns, { header: "Aksi", render: (s) => (
        <div className="flex gap-2">
          <Button variant="secondary" className="px-2 py-1" onClick={() => openEdit(s)}>Ubah</Button>
          <Button variant="danger" className="px-2 py-1" onClick={() => setDeleting(s)}>Hapus</Button>
        </div>
      ) }]
    : baseColumns;

  const hasSearch = students.search.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-text">Siswa</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Siswa</Button> : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ScoreCard label="Siswa Aktif" value={stats.data?.active ?? "—"} />
        <ScoreCard label="Laki-laki (aktif)" value={stats.data?.male ?? "—"} />
        <ScoreCard label="Perempuan (aktif)" value={stats.data?.female ?? "—"} />
      </div>

      <div className="max-w-sm">
        <label htmlFor="student-search" className="sr-only">Cari siswa</label>
        <input
          id="student-search"
          type="search"
          value={students.search}
          onChange={(e) => students.setSearch(e.target.value)}
          placeholder="Cari nama atau NIS…"
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      {students.isLoading && students.rows.length === 0 ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : students.error && students.rows.length === 0 ? (
        <ErrorState message={students.error} onRetry={() => void students.refetch()} />
      ) : students.rows.length === 0 ? (
        <EmptyState
          title={hasSearch ? "Tidak ada hasil" : "Belum ada siswa"}
          description={hasSearch ? "Coba kata kunci lain." : (isAdmin ? "Tambah siswa dengan tombol Tambah Siswa." : "Tidak ada siswa di kelas Anda.")}
        />
      ) : (
        <>
          <DataTable columns={columns} rows={students.rows} getRowKey={(s) => s.id} />
          <Pagination page={students.page} totalPages={students.totalPages} total={students.total} onPageChange={students.setPage} />
        </>
      )}

      <StudentFormModal open={isFormOpen} initial={formInitial} classes={classes.data ?? []} onClose={() => setIsFormOpen(false)} onSaved={(m) => { void handleSaved(m); }} />
      <ConfirmDialog open={deleting !== null} title="Hapus Siswa" message={`Hapus siswa ${deleting?.name ?? ""}? Tindakan ini tidak dapat dibatalkan.`} isPending={isDeleting} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
