import { useEffect, useState, type FormEvent } from "react";
import { teacherInputSchema, type Gender, type Teacher } from "@sekolahku/shared";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Modal } from "../../components/ui/modal";
import { Select } from "../../components/ui/select";
import { ApiError, getErrorMessage } from "../../lib/api-client";
import { zodFieldErrors } from "../../lib/validation";
import { createTeacher, updateTeacher } from "./api";

type TeacherFormModalProps = {
  open: boolean;
  initial: Teacher | null;
  onClose: () => void;
  onSaved: (message: string) => void;
};

const genderOptions = [
  { value: "MALE", label: "Laki-laki" },
  { value: "FEMALE", label: "Perempuan" },
];

export function TeacherFormModal({ open, initial, onClose, onSaved }: TeacherFormModalProps) {
  const isEdit = initial !== null;
  const [nip, setNip] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("MALE");
  const [entryYear, setEntryYear] = useState("");
  const [exitYear, setExitYear] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (open) {
      setNip(initial?.nip ?? "");
      setName(initial?.name ?? "");
      setGender(initial?.gender ?? "MALE");
      setEntryYear(initial?.entryYear?.toString() ?? String(new Date().getFullYear()));
      setExitYear(initial?.exitYear?.toString() ?? "");
      setEmail(initial?.email ?? "");
      setPassword("");
      setFieldErrors({});
      setFormError(null);
    }
  }, [open, initial]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const payload: {
      nip: string; name: string; gender: Gender; entryYear: number; exitYear?: number | null;
      email?: string; password?: string;
    } = {
      nip: nip.trim(),
      name: name.trim(),
      gender,
      entryYear: Number(entryYear),
      exitYear: exitYear.trim() === "" ? null : Number(exitYear),
    };
    const trimmedEmail = email.trim();
    if (trimmedEmail !== "" || password !== "") {
      if (trimmedEmail !== "") payload.email = trimmedEmail;
      if (password !== "") payload.password = password;
    }
    const parsed = teacherInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(zodFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    setFormError(null);
    setIsPending(true);
    try {
      if (isEdit) {
        await updateTeacher(initial.id, parsed.data);
        onSaved("Perubahan guru disimpan");
      } else {
        await createTeacher(parsed.data);
        onSaved("Guru ditambahkan");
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
    <Modal open={open} title={isEdit ? "Ubah Guru" : "Tambah Guru"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input label="NIP" value={nip} onChange={(e) => setNip(e.target.value)} error={fieldErrors.nip} disabled={isPending} />
        <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} disabled={isPending} />
        <Select label="Jenis Kelamin" value={gender} onChange={(e) => setGender(e.target.value as Gender)} options={genderOptions} error={fieldErrors.gender} disabled={isPending} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Tahun Masuk" type="number" value={entryYear} onChange={(e) => setEntryYear(e.target.value)} error={fieldErrors.entryYear} disabled={isPending} />
          <Input label="Tahun Keluar" type="number" value={exitYear} onChange={(e) => setExitYear(e.target.value)} error={fieldErrors.exitYear} disabled={isPending} placeholder="Opsional" />
        </div>
        <Input label="Email akun" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErrors.email} disabled={isPending} />
        <Input label="Password akun" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={fieldErrors.password} disabled={isPending} placeholder="Min. 8 karakter" />
        <p className="text-xs text-muted">Isi email dan password bersamaan untuk membuat atau mengubah akun guru. Kosongkan keduanya bila tidak mengubah akun.</p>
        {formError ? <p role="alert" className="text-sm text-danger">{formError}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>Batal</Button>
          <Button type="submit" disabled={isPending}>{isPending ? "Menyimpan…" : "Simpan"}</Button>
        </div>
      </form>
    </Modal>
  );
}
