import { useState } from "react";
import type { SchoolClass } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { Pagination } from "../components/ui/pagination";
import { ScoreCard } from "../components/ui/score-card";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { deleteClass, getClassStats, listClasses } from "../features/classes/api";
import { ClassFormModal } from "../features/classes/class-form-modal";
import { listAllTeachers } from "../features/teachers/api";
import { getErrorMessage } from "../lib/api-client";
import { usePagedResource } from "../lib/use-paged-resource";
import { useResource } from "../lib/use-resource";

export function ClassesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const classes = usePagedResource(listClasses);
  const stats = useResource(getClassStats);
  const teachers = useResource(listAllTeachers); // semua opsi untuk dropdown
  const [formInitial, setFormInitial] = useState<SchoolClass | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SchoolClass | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void { setFormInitial(null); setIsFormOpen(true); }
  function openEdit(schoolClass: SchoolClass): void { setFormInitial(schoolClass); setIsFormOpen(true); }
  async function handleSaved(message: string): Promise<void> {
    setIsFormOpen(false); showToast(message, "success");
    await Promise.all([classes.refetch(), stats.refetch()]);
  }
  async function confirmDelete(): Promise<void> {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteClass(deleting.id);
      showToast("Kelas dihapus", "success");
      setDeleting(null);
      await Promise.all([classes.refetch(), stats.refetch()]);
    } catch (error) { showToast(getErrorMessage(error), "error"); }
    finally { setIsDeleting(false); }
  }

  const baseColumns: Column<SchoolClass>[] = [
    { header: "Nama", render: (c) => c.name },
    { header: "Jurusan", render: (c) => c.major },
    { header: "Wali Kelas", render: (c) => c.homeroomTeacher.name },
    { header: "Guru Pengampu", render: (c) => c.teachers.map((t) => t.name).join(", ") || "—" },
    { header: "Siswa Aktif", render: (c) => String(c.activeStudentCount) },
  ];
  const columns: Column<SchoolClass>[] = isAdmin
    ? [...baseColumns, { header: "Aksi", render: (c) => (
        <div className="flex gap-2">
          <Button variant="secondary" className="px-2 py-1" onClick={() => openEdit(c)}>Ubah</Button>
          <Button variant="danger" className="px-2 py-1" onClick={() => setDeleting(c)}>Hapus</Button>
        </div>
      ) }]
    : baseColumns;

  const hasSearch = classes.search.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-text">Kelas</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Kelas</Button> : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ScoreCard label="Total Kelas" value={stats.data?.total ?? "—"} />
        <ScoreCard label="Jumlah Jurusan" value={stats.data?.majors ?? "—"} note="Jurusan berbeda" />
      </div>

      <div className="max-w-sm">
        <label htmlFor="class-search" className="sr-only">Cari kelas</label>
        <input id="class-search" type="search" value={classes.search} onChange={(e) => classes.setSearch(e.target.value)} placeholder="Cari nama atau jurusan…" className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
      </div>

      {classes.isLoading && classes.rows.length === 0 ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : classes.error && classes.rows.length === 0 ? (
        <ErrorState message={classes.error} onRetry={() => void classes.refetch()} />
      ) : classes.rows.length === 0 ? (
        <EmptyState title={hasSearch ? "Tidak ada hasil" : "Belum ada kelas"} description={hasSearch ? "Coba kata kunci lain." : (isAdmin ? "Tambah kelas dengan tombol Tambah Kelas." : "Anda tidak mengampu kelas mana pun.")} />
      ) : (
        <>
          <DataTable columns={columns} rows={classes.rows} getRowKey={(c) => c.id} />
          <Pagination page={classes.page} totalPages={classes.totalPages} total={classes.total} onPageChange={classes.setPage} />
        </>
      )}

      <ClassFormModal open={isFormOpen} initial={formInitial} teachers={teachers.data ?? []} onClose={() => setIsFormOpen(false)} onSaved={(m) => { void handleSaved(m); }} />
      <ConfirmDialog open={deleting !== null} title="Hapus Kelas" message={`Hapus kelas ${deleting?.name ?? ""}? Tindakan ini tidak dapat dibatalkan.`} isPending={isDeleting} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
