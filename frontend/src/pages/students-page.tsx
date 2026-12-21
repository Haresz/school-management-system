import { useState } from "react";
import type { Student, StudentStatus } from "@sekolahku/shared";
import { Button } from "../components/ui/button";
import { ConfirmDialog } from "../components/ui/confirm-dialog";
import { DataTable, type Column } from "../components/ui/data-table";
import { EmptyState } from "../components/ui/empty-state";
import { ErrorState } from "../components/ui/error-state";
import { useToast } from "../components/ui/use-toast";
import { useAuth } from "../features/auth/use-auth";
import { listClasses } from "../features/classes/api";
import { deleteStudent, listStudents } from "../features/students/api";
import { StudentFormModal } from "../features/students/student-form-modal";
import { getErrorMessage } from "../lib/api-client";
import { useResource } from "../lib/use-resource";

function StatusBadge({ status }: { status: StudentStatus }) {
  const isActive = status === "ACTIVE";
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
        isActive ? "bg-success/10 text-success" : "bg-muted/10 text-muted"
      }`}
    >
      {isActive ? "Aktif" : "Nonaktif"}
    </span>
  );
}

export function StudentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const students = useResource(listStudents);
  const classes = useResource(listClasses);
  const [formInitial, setFormInitial] = useState<Student | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openCreate(): void {
    setFormInitial(null);
    setIsFormOpen(true);
  }

  function openEdit(student: Student): void {
    setFormInitial(student);
    setIsFormOpen(true);
  }

  function handleSaved(message: string): void {
    setIsFormOpen(false);
    showToast(message, "success");
    void students.refetch();
  }

  async function confirmDelete(): Promise<void> {
    if (!deleting) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteStudent(deleting.id);
      showToast("Siswa dihapus", "success");
      setDeleting(null);
      await students.refetch();
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  const baseColumns: Column<Student>[] = [
    { header: "NIS", render: (s) => s.nis },
    { header: "Nama", render: (s) => s.name },
    { header: "Kelas", render: (s) => s.class?.name ?? "—" },
    { header: "Status", render: (s) => <StatusBadge status={s.status} /> },
  ];
  const columns: Column<Student>[] = isAdmin
    ? [
        ...baseColumns,
        {
          header: "Aksi",
          render: (s) => (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="px-2 py-1"
                onClick={() => openEdit(s)}
              >
                Ubah
              </Button>
              <Button
                variant="danger"
                className="px-2 py-1"
                onClick={() => setDeleting(s)}
              >
                Hapus
              </Button>
            </div>
          ),
        },
      ]
    : baseColumns;

  const rows = students.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-text">Siswa</h1>
        {isAdmin ? <Button onClick={openCreate}>Tambah Siswa</Button> : null}
      </div>
      {students.isLoading && students.data === null ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : students.error && students.data === null ? (
        <ErrorState
          message={students.error}
          onRetry={() => void students.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="Belum ada siswa"
          description={
            isAdmin
              ? "Tambah siswa dengan tombol Tambah Siswa."
              : "Tidak ada siswa di kelas Anda."
          }
        />
      ) : (
        <DataTable columns={columns} rows={rows} getRowKey={(s) => s.id} />
      )}
      <StudentFormModal
        open={isFormOpen}
        initial={formInitial}
        classes={classes.data ?? []}
        onClose={() => setIsFormOpen(false)}
        onSaved={handleSaved}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="Hapus Siswa"
        message={`Hapus siswa ${deleting?.name ?? ""}? Tindakan ini tidak dapat dibatalkan.`}
        isPending={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
