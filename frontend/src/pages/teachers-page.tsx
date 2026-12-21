import { useState } from "react";
import type { Teacher } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { deleteTeacher, listTeachers } from "../features/teachers/api";
import { TeacherFormModal } from "../features/teachers/teacher-form-modal";
import { getErrorMessage } from "../lib/api-client";
import { useResource } from "../lib/use-resource";

export function TeachersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const teachers = useResource(listTeachers);
  const [formInitial, setFormInitial] = useState<Teacher | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Teacher | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void {
    setFormInitial(null);
    setIsFormOpen(true);
  }

  function openEdit(teacher: Teacher): void {
    setFormInitial(teacher);
    setIsFormOpen(true);
  }

  function handleSaved(message: string): void {
    setIsFormOpen(false);
    showToast(message, "success");
    void teachers.refetch();
  }

  async function confirmDelete(): Promise<void> {
    if (!deleting) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteTeacher(deleting.id);
      showToast("Guru dihapus", "success");
      setDeleting(null);
      await teachers.refetch();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const baseColumns: Column<Teacher>[] = [
    { header: "NIP", render: (t) => t.nip },
    { header: "Nama", render: (t) => t.name },
    { header: "Email", render: (t) => t.email ?? "—" },
    {
      header: "Mengajar",
      render: (t) => t.classes.map((c) => c.name).join(", ") || "—",
    },
    {
      header: "Wali Kelas",
      render: (t) => t.homeroomOf.map((c) => c.name).join(", ") || "—",
    },
  ];
  const columns: Column<Teacher>[] = isAdmin
    ? [
        ...baseColumns,
        {
          header: "Aksi",
          render: (t) => (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="px-2 py-1"
                onClick={() => openEdit(t)}
              >
                Ubah
              </Button>
              <Button
                variant="danger"
                className="px-2 py-1"
                onClick={() => setDeleting(t)}
              >
                Hapus
              </Button>
            </div>
          ),
        },
      ]
    : baseColumns;

  const rows = teachers.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Guru</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Guru</Button> : null}
      </div>
      {teachers.isLoading && teachers.data === null ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : teachers.error && teachers.data === null ? (
        <ErrorState
          message={teachers.error}
          onRetry={() => void teachers.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum ada guru"
          description={
            isAdmin
              ? "Tambah guru dengan tombol Tambah Guru."
              : "Tidak ada guru di kelas Anda."
          }
        />
      ) : (
        <DataTable columns={columns} rows={rows} getRowKey={(t) => t.id} />
      )}
      <TeacherFormModal
        open={isFormOpen}
        initial={formInitial}
        onClose={() => setIsFormOpen(false)}
        onSaved={handleSaved}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Hapus Guru"
        message={`Hapus guru ${deleting?.name ?? ""}? ${
          deleting?.email ? "Akun login terkait juga akan dihapus. " : ""
        }Tindakan ini tidak dapat dibatalkan.`}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
