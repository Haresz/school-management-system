import { useState } from "react";
import type { SchoolClass } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { deleteClass, listClasses } from "../features/classes/api";
import { ClassFormModal } from "../features/classes/class-form-modal";
import { listTeachers } from "../features/teachers/api";
import { getErrorMessage } from "../lib/api-client";
import { useResource } from "../lib/use-resource";

export function ClassesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const classes = useResource(listClasses);
  const teachers = useResource(listTeachers);
  const [formInitial, setFormInitial] = useState<SchoolClass | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SchoolClass | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void {
    setFormInitial(null);
    setIsFormOpen(true);
  }

  function openEdit(schoolClass: SchoolClass): void {
    setFormInitial(schoolClass);
    setIsFormOpen(true);
  }

  function handleSaved(message: string): void {
    setIsFormOpen(false);
    showToast(message, "success");
    void classes.refetch();
  }

  async function confirmDelete(): Promise<void> {
    if (!deleting) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteClass(deleting.id);
      showToast("Kelas dihapus", "success");
      setDeleting(null);
      await classes.refetch();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const baseColumns: Column<SchoolClass>[] = [
    { header: "Nama", render: (c) => c.name },
    { header: "Wali Kelas", render: (c) => c.homeroomTeacher.name },
    {
      header: "Guru Pengampu",
      render: (c) => c.teachers.map((t) => t.name).join(", ") || "—",
    },
    { header: "Siswa Aktif", render: (c) => String(c.activeStudentCount) },
  ];
  const columns: Column<SchoolClass>[] = isAdmin
    ? [
        ...baseColumns,
        {
          header: "Aksi",
          render: (c) => (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="px-2 py-1"
                onClick={() => openEdit(c)}
              >
                Ubah
              </Button>
              <Button
                variant="danger"
                className="px-2 py-1"
                onClick={() => setDeleting(c)}
              >
                Hapus
              </Button>
            </div>
          ),
        },
      ]
    : baseColumns;

  const rows = classes.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Kelas</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Kelas</Button> : null}
      </div>
      {classes.isLoading && classes.data === null ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : classes.error && classes.data === null ? (
        <ErrorState
          message={classes.error}
          onRetry={() => void classes.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum ada kelas"
          description={
            isAdmin
              ? "Tambah kelas dengan tombol Tambah Kelas."
              : "Anda tidak mengampu kelas mana pun."
          }
        />
      ) : (
        <DataTable columns={columns} rows={rows} getRowKey={(c) => c.id} />
      )}
      <ClassFormModal
        open={isFormOpen}
        initial={formInitial}
        teachers={teachers.data ?? []}
        onClose={() => setIsFormOpen(false)}
        onSaved={handleSaved}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Hapus Kelas"
        message={`Hapus kelas ${deleting?.name ?? ""}? Tindakan ini tidak dapat dibatalkan.`}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
