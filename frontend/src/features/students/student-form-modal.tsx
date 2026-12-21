import { useEffect, useState, type FormEvent } from "react";
import {
  studentInputSchema,
  type SchoolClass,
  type Student,
  type StudentStatus,
} from "@sekolahku/shared";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Modal } from "../../components/ui/modal";
import { Select } from "../../components/ui/select";
import { ApiError, getErrorMessage } from "../../lib/api-client";
import { zodFieldErrors } from "../../lib/validation";
import { createStudent, updateStudent } from "./api";

type StudentFormModalProps = {
  open: boolean;
  initial: Student | null;
  classes: SchoolClass[];
  onClose: () => void;
  onSaved: (message: string) => void;
};

const statusOptions = [
  { value: "ACTIVE", label: "Aktif" },
  { value: "INACTIVE", label: "Nonaktif" },
];

export function StudentFormModal({
  open,
  initial,
  classes,
  onClose,
  onSaved,
}: StudentFormModalProps) {
  const isEdit = initial !== null;
  const [nis, setNis] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<StudentStatus>("ACTIVE");
  const [classId, setClassId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (open) {
      setNis(initial?.nis ?? "");
      setName(initial?.name ?? "");
      setStatus(initial?.status ?? "ACTIVE");
      setClassId(initial?.class?.id ?? "");
      setFieldErrors({});
      setFormError(null);
    }
  }, [open, initial]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    const parsed = studentInputSchema.safeParse({
      nis: nis.trim(),
      name: name.trim(),
      status,
      classId: classId === "" ? null : classId,
    });
    if (!parsed.success) {
      setFieldErrors(zodFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    setFormError(null);
    setIsPending(true);
    try {
      if (isEdit) {
        await updateStudent(initial.id, parsed.data);
        onSaved("Perubahan siswa disimpan");
      } else {
        await createStudent(parsed.data);
        onSaved("Siswa ditambahkan");
      }
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        setFieldErrors(error.fields);
      } else {
        setFormError(getErrorMessage(error));
      }
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? "Ubah Siswa" : "Tambah Siswa"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="NIS"
          value={nis}
          onChange={(event) => setNis(event.target.value)}
          error={fieldErrors.nis}
          disabled={isPending}
        />
        <Input
          label="Nama"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldErrors.name}
          disabled={isPending}
        />
        <Select
          label="Status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as StudentStatus)
          }
          options={statusOptions}
          error={fieldErrors.status}
          disabled={isPending}
        />
        <Select
          label="Kelas"
          value={classId}
          onChange={(event) => setClassId(event.target.value)}
          options={classes.map((cls) => ({ value: cls.id, label: cls.name }))}
          placeholder="Pilih kelas"
          error={fieldErrors.classId}
          disabled={isPending}
        />
        {formError ? (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Menyimpan…" : "Simpan"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
