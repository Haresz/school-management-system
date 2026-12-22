import { useEffect, useState, type FormEvent } from "react";
import {
  studentInputSchema,
  type Gender,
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
const genderOptions = [
  { value: "MALE", label: "Laki-laki" },
  { value: "FEMALE", label: "Perempuan" },
];

export function StudentFormModal({ open, initial, classes, onClose, onSaved }: StudentFormModalProps) {
  const isEdit = initial !== null;
  const [nis, setNis] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("MALE");
  const [entryYear, setEntryYear] = useState("");
  const [exitYear, setExitYear] = useState("");
  const [status, setStatus] = useState<StudentStatus>("ACTIVE");
  const [classId, setClassId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (open) {
      setNis(initial?.nis ?? "");
      setName(initial?.name ?? "");
      setGender(initial?.gender ?? "MALE");
      setEntryYear(initial?.entryYear?.toString() ?? String(new Date().getFullYear()));
      setExitYear(initial?.exitYear?.toString() ?? "");
      setStatus(initial?.status ?? "ACTIVE");
      setClassId(initial?.class?.id ?? "");
      setFieldErrors({});
      setFormError(null);
    }
  }, [open, initial]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const exitYearValue = exitYear.trim() === "" ? null : Number(exitYear);
    const parsed = studentInputSchema.safeParse({
      nis: nis.trim(),
      name: name.trim(),
      gender,
      entryYear: Number(entryYear),
      exitYear: exitYearValue,
      status: exitYearValue !== null ? "INACTIVE" : status,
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

  const exitYearSet = exitYear.trim() !== "";

  return (
    <Modal open={open} title={isEdit ? "Ubah Siswa" : "Tambah Siswa"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input label="NIS" value={nis} onChange={(e) => setNis(e.target.value)} error={fieldErrors.nis} disabled={isPending} />
        <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} disabled={isPending} />
        <Select label="Jenis Kelamin" value={gender} onChange={(e) => setGender(e.target.value as Gender)} options={genderOptions} error={fieldErrors.gender} disabled={isPending} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Tahun Masuk" type="number" value={entryYear} onChange={(e) => setEntryYear(e.target.value)} error={fieldErrors.entryYear} disabled={isPending} />
          <Input label="Tahun Keluar" type="number" value={exitYear} onChange={(e) => { setExitYear(e.target.value); if (e.target.value.trim() !== "") setStatus("INACTIVE"); }} error={fieldErrors.exitYear} disabled={isPending} placeholder="Opsional" />
        </div>
        <Select label="Status" value={exitYearSet ? "INACTIVE" : status} onChange={(e) => setStatus(e.target.value as StudentStatus)} options={statusOptions} error={fieldErrors.status} disabled={isPending || exitYearSet} />
        <Select label="Kelas" value={classId} onChange={(e) => setClassId(e.target.value)} options={classes.map((cls) => ({ value: cls.id, label: `${cls.name} (${cls.major})` }))} placeholder="Pilih kelas" error={fieldErrors.classId} disabled={isPending} />
        {formError ? <p role="alert" className="text-sm text-danger">{formError}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>Batal</Button>
          <Button type="submit" disabled={isPending}>{isPending ? "Menyimpan…" : "Simpan"}</Button>
        </div>
      </form>
    </Modal>
  );
}
