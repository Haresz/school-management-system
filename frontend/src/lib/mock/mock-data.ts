import type {
  ClassRef,
  Role,
  SchoolClass,
  Student,
  StudentStatus,
  Teacher,
  TeacherRef,
  User,
} from "@sekolahku/shared";

export type UserAccount = {
  id: string;
  email: string;
  password: string;
  role: Role;
  teacherId: string | null;
};

export type TeacherRecord = {
  id: string;
  nip: string;
  name: string;
};

export type ClassRecord = {
  id: string;
  name: string;
  homeroomTeacherId: string;
  teacherIds: string[];
};

export type StudentRecord = {
  id: string;
  nis: string;
  name: string;
  status: StudentStatus;
  classId: string | null;
};

type CounterKey = "user" | "teacher" | "class" | "student";

export type MockDb = {
  users: UserAccount[];
  teachers: TeacherRecord[];
  classes: ClassRecord[];
  students: StudentRecord[];
  counters: Record<CounterKey, number>;
};

function createSeedDb(): MockDb {
  return {
    users: [
      {
        id: "u-1",
        email: "admin@sekolah.id",
        password: "admin123",
        role: "ADMIN",
        teacherId: null,
      },
      {
        id: "u-2",
        email: "guru@sekolah.id",
        password: "guru12345",
        role: "GURU",
        teacherId: "t-1",
      },
    ],
    teachers: [
      { id: "t-1", nip: "19700101200001", name: "Budi Santoso" },
      { id: "t-2", nip: "19850515201002", name: "Siti Rahayu" },
      { id: "t-3", nip: "19920310201703", name: "Dewi Anggraini" },
    ],
    classes: [
      {
        id: "c-1",
        name: "X IPA 1",
        homeroomTeacherId: "t-2",
        teacherIds: ["t-1", "t-2"],
      },
      {
        id: "c-2",
        name: "X IPA 2",
        homeroomTeacherId: "t-3",
        teacherIds: ["t-2", "t-3"],
      },
    ],
    students: [
      { id: "s-1", nis: "1001", name: "Andi Wijaya", status: "ACTIVE", classId: "c-1" },
      { id: "s-2", nis: "1002", name: "Bunga Lestari", status: "ACTIVE", classId: "c-1" },
      { id: "s-3", nis: "1003", name: "Citra Maharani", status: "ACTIVE", classId: "c-1" },
      { id: "s-4", nis: "1004", name: "Dimas Saputra", status: "ACTIVE", classId: "c-2" },
      { id: "s-5", nis: "1005", name: "Eka Fitriani", status: "INACTIVE", classId: null },
    ],
    counters: { user: 3, teacher: 4, class: 3, student: 6 },
  };
}

export const db = createSeedDb();

export function nextId(resource: CounterKey, prefix: string): string {
  const value = db.counters[resource];
  db.counters[resource] += 1;
  return `${prefix}-${value}`;
}

export function toUser(account: UserAccount): User {
  return {
    id: account.id,
    email: account.email,
    role: account.role,
    teacherId: account.teacherId,
  };
}

export function classRefOf(record: ClassRecord): ClassRef {
  return { id: record.id, name: record.name };
}

export function teacherRefOf(record: TeacherRecord): TeacherRef {
  return { id: record.id, nip: record.nip, name: record.name };
}

export function toStudent(record: StudentRecord): Student {
  const cls = record.classId
    ? db.classes.find((c) => c.id === record.classId)
    : undefined;
  return {
    id: record.id,
    nis: record.nis,
    name: record.name,
    status: record.status,
    class: cls ? classRefOf(cls) : null,
  };
}

export function toTeacher(record: TeacherRecord): Teacher {
  const account = db.users.find((u) => u.teacherId === record.id);
  return {
    id: record.id,
    nip: record.nip,
    name: record.name,
    email: account?.email ?? null,
    classes: db.classes
      .filter((c) => c.teacherIds.includes(record.id))
      .map(classRefOf),
    homeroomOf: db.classes
      .filter((c) => c.homeroomTeacherId === record.id)
      .map(classRefOf),
  };
}

export function toSchoolClass(record: ClassRecord): SchoolClass {
  const homeroom = db.teachers.find((t) => t.id === record.homeroomTeacherId);
  if (!homeroom) {
    throw new Error("Data wali kelas tidak konsisten");
  }
  return {
    id: record.id,
    name: record.name,
    homeroomTeacher: teacherRefOf(homeroom),
    teachers: record.teacherIds.map((id) => {
      const teacher = db.teachers.find((t) => t.id === id);
      if (!teacher) {
        throw new Error("Data guru pengampu tidak konsisten");
      }
      return teacherRefOf(teacher);
    }),
    activeStudentCount: db.students.filter(
      (s) => s.classId === record.id && s.status === "ACTIVE",
    ).length,
  };
}

// Ruang lingkup GURU: kelas yang dia ampu atau yang dia walikan.
export function scopedClassIds(teacherId: string): string[] {
  return db.classes
    .filter(
      (c) =>
        c.homeroomTeacherId === teacherId || c.teacherIds.includes(teacherId),
    )
    .map((c) => c.id);
}

// Guru yang terlihat oleh GURU: pengampu/wali di kelas dalam lingkupnya.
export function visibleTeachers(teacherId: string): TeacherRecord[] {
  const classIds = scopedClassIds(teacherId);
  const ids = new Set<string>([teacherId]);
  for (const cls of db.classes.filter((c) => classIds.includes(c.id))) {
    ids.add(cls.homeroomTeacherId);
    for (const id of cls.teacherIds) {
      ids.add(id);
    }
  }
  return db.teachers.filter((t) => ids.has(t.id));
}
