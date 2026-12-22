import { useEffect, useState, type FormEvent } from "react";
import { classInputSchema, type SchoolClass, type Teacher } from "@sekolahku/shared";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Modal } from "../../components/ui/modal";
import { Select } from "../../components/ui/select";
import { ApiError, getErrorMessage } from "../../lib/api-client";
import { zodFieldErrors } from "../../lib/validation";
import { createClass, updateClass } from "./api";

type ClassFormModalProps = {
  open: boolean;
  initial: SchoolClass | null;
  teachers: Teacher[];
  onClose: () => void;
  onSaved: (message: string) => void;
};

export function ClassFormModal({ open, initial, teachers, onClose, onSaved }: ClassFormModalProps) {
  const isEdit = initial !== null;
  const [name, setName] = useState("");
  const [major, setMajor] = useState("");
  const [homeroomTeacherId, setHomeroomTeacherId] = useState("");
  const [teacherIds, setTeacherIds] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Guru nonaktif tidak boleh dipilih; saat edit, pertahankan guru yang sudah terpilih.
  const activeTeachers = teachers.filter(
    (t) => t.exitYear === null || t.id === homeroomTeacherId || teacherIds.includes(t.id),
  );

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setMajor(initial?.major ?? "");
      setHomeroomTeacherId(initial?.homeroomTeacher.id ?? "");
      setTeacherIds(initial?.teachers.map((t) => t.id) ?? []);
      setFieldErrors({});
      setFormError(null);
    }
  }, [open, initial]);

  function toggleTeacher(id: string): void {
    setTeacherIds((prev) => (prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const parsed = classInputSchema.safeParse({
      name: name.trim(),
      major: major.trim(),
      homeroomTeacherId,
      teacherIds,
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
        await updateClass(initial.id, parsed.data);
        onSaved("Perubahan kelas disimpan");
      } else {
        await createClass(parsed.data);
        onSaved("Kelas ditambahkan");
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
    <Modal open={open} title={isEdit ? "Ubah Kelas" : "Tambah Kelas"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input label="Nama Kelas" value={name} onChange={(e) => setName(e.target.value)} error={fieldErrors.name} disabled={isPending} />
        <Input label="Jurusan" value={major} onChange={(e) => setMajor(e.target.value)} error={fieldErrors.major} disabled={isPending} />
        <Select
          label="Wali Kelas"
          value={homeroomTeacherId}
          onChange={(e) => setHomeroomTeacherId(e.target.value)}
          options={activeTeachers.map((t) => ({ value: t.id, label: t.name }))}
          placeholder="Pilih wali kelas"
          error={fieldErrors.homeroomTeacherId}
          disabled={isPending}
        />
        <fieldset className="flex flex-col gap-1">
          <legend className="text-sm font-medium text-text">Guru Pengampu</legend>
          {activeTeachers.length === 0 ? (
            <p className="text-sm text-muted">Belum ada data guru.</p>
          ) : (
            <div className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-md border border-border bg-surface px-3 py-2">
              {activeTeachers.map((teacher) => (
                <label key={teacher.id} className="flex items-center gap-2 text-sm text-text">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={teacherIds.includes(teacher.id)}
                    onChange={() => toggleTeacher(teacher.id)}
                    disabled={isPending}
                  />
                  {teacher.name}
                </label>
              ))}
            </div>
          )}
          {fieldErrors.teacherIds ? <p className="text-sm text-danger">{fieldErrors.teacherIds}</p> : null}
        </fieldset>
        {formError ? <p role="alert" className="text-sm text-danger">{formError}</p> : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>Batal</Button>
          <Button type="submit" disabled={isPending}>{isPending ? "Menyimpan…" : "Simpan"}</Button>
        </div>
      </form>
    </Modal>
  );
}
