import type {
  ClassRef,
  Gender,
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
  gender: Gender;
  entryYear: number;
  exitYear: number | null;
};

export type ClassRecord = {
  id: string;
  name: string;
  major: string;
  homeroomTeacherId: string;
  teacherIds: string[];
};

export type StudentRecord = {
  id: string;
  nis: string;
  name: string;
  gender: Gender;
  entryYear: number;
  exitYear: number | null;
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
  const teachers: TeacherRecord[] = [
    { id: "t-1", nip: "19700101200001", name: "Budi Santoso", gender: "MALE", entryYear: 2005, exitYear: null },
    { id: "t-2", nip: "19850515201002", name: "Siti Rahayu", gender: "FEMALE", entryYear: 2010, exitYear: null },
    { id: "t-3", nip: "19920310201703", name: "Dewi Anggraini", gender: "FEMALE", entryYear: 2017, exitYear: null },
    { id: "t-4", nip: "19801120200504", name: "Agus Prasetyo", gender: "MALE", entryYear: 2005, exitYear: null },
    { id: "t-5", nip: "19880712201205", name: "Rina Wulandari", gender: "FEMALE", entryYear: 2012, exitYear: null },
    { id: "t-6", nip: "19791203200606", name: "Joko Hartono", gender: "MALE", entryYear: 2006, exitYear: null },
    { id: "t-7", nip: "19910525201807", name: "Maya Sari", gender: "FEMALE", entryYear: 2018, exitYear: null },
    { id: "t-8", nip: "19830418200908", name: "Hendra Gunawan", gender: "MALE", entryYear: 2009, exitYear: null },
    { id: "t-9", nip: "19950630201909", name: "Putri Amelia", gender: "FEMALE", entryYear: 2019, exitYear: null },
    { id: "t-10", nip: "19860914201110", name: "Tri Wahyuni", gender: "FEMALE", entryYear: 2011, exitYear: null },
    { id: "t-11", nip: "19940101202011", name: "Rizky Maulana", gender: "MALE", entryYear: 2020, exitYear: null },
    { id: "t-12", nip: "19750808199812", name: "Eko Saputra", gender: "MALE", entryYear: 1998, exitYear: 2023 }, // nonaktif
    { id: "t-13", nip: "19821212200713", name: "Lilis Handayani", gender: "FEMALE", entryYear: 2007, exitYear: 2024 }, // nonaktif
    { id: "t-14", nip: "19970707202114", name: "Dian Pratama", gender: "MALE", entryYear: 2021, exitYear: null },
  ];

  const users: UserAccount[] = [
    { id: "u-1", email: "admin@sekolah.id", password: "admin123", role: "ADMIN", teacherId: null },
    { id: "u-2", email: "guru@sekolah.id", password: "guru12345", role: "GURU", teacherId: "t-1" },
  ];

  const classes: ClassRecord[] = [
    { id: "c-1", name: "X IPA 1", major: "IPA", homeroomTeacherId: "t-2", teacherIds: ["t-1", "t-2", "t-4"] },
    { id: "c-2", name: "X IPA 2", major: "IPA", homeroomTeacherId: "t-3", teacherIds: ["t-2", "t-3", "t-5"] },
    { id: "c-3", name: "X IPS 1", major: "IPS", homeroomTeacherId: "t-6", teacherIds: ["t-6", "t-7"] },
    { id: "c-4", name: "X IPS 2", major: "IPS", homeroomTeacherId: "t-5", teacherIds: ["t-5", "t-8"] },
    { id: "c-5", name: "XI IPA 1", major: "IPA", homeroomTeacherId: "t-4", teacherIds: ["t-1", "t-4", "t-9"] },
    { id: "c-6", name: "XI IPS 1", major: "IPS", homeroomTeacherId: "t-8", teacherIds: ["t-7", "t-8"] },
    { id: "c-7", name: "XII IPA 1", major: "IPA", homeroomTeacherId: "t-10", teacherIds: ["t-1", "t-10", "t-11"] },
    { id: "c-8", name: "XII Bahasa 1", major: "Bahasa", homeroomTeacherId: "t-9", teacherIds: ["t-9", "t-11"] },
  ];

  const students: StudentRecord[] = [
    // X IPA 1 (c-1)
    { id: "s-1", nis: "24001", name: "Andi Wijaya", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-1" },
    { id: "s-2", nis: "24002", name: "Bunga Lestari", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-1" },
    { id: "s-3", nis: "24003", name: "Citra Maharani", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-1" },
    { id: "s-4", nis: "24004", name: "Dimas Saputra", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-1" },
    // X IPA 2 (c-2)
    { id: "s-5", nis: "24005", name: "Eka Fitriani", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-2" },
    { id: "s-6", nis: "24006", name: "Fajar Nugroho", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-2" },
    { id: "s-7", nis: "24007", name: "Gita Puspita", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-2" },
    // X IPS 1 (c-3)
    { id: "s-8", nis: "24008", name: "Hadi Kurniawan", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-3" },
    { id: "s-9", nis: "24009", name: "Indah Permata", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-3" },
    { id: "s-10", nis: "24010", name: "Joko Susilo", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-3" },
    // X IPS 2 (c-4)
    { id: "s-11", nis: "24011", name: "Kartika Dewi", gender: "FEMALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-4" },
    { id: "s-12", nis: "24012", name: "Lukman Hakim", gender: "MALE", entryYear: 2024, exitYear: null, status: "ACTIVE", classId: "c-4" },
    // XI IPA 1 (c-5)
    { id: "s-13", nis: "23001", name: "Mega Utami", gender: "FEMALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-5" },
    { id: "s-14", nis: "23002", name: "Nanda Pratama", gender: "MALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-5" },
    { id: "s-15", nis: "23003", name: "Oki Setiawan", gender: "MALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-5" },
    { id: "s-16", nis: "23004", name: "Putra Aditya", gender: "MALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-5" },
    // XI IPS 1 (c-6)
    { id: "s-17", nis: "23005", name: "Qori Ananda", gender: "FEMALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-6" },
    { id: "s-18", nis: "23006", name: "Rani Oktavia", gender: "FEMALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-6" },
    { id: "s-19", nis: "23007", name: "Satria Ramadhan", gender: "MALE", entryYear: 2023, exitYear: null, status: "ACTIVE", classId: "c-6" },
    // XII IPA 1 (c-7)
    { id: "s-20", nis: "22001", name: "Tia Marlina", gender: "FEMALE", entryYear: 2022, exitYear: null, status: "ACTIVE", classId: "c-7" },
    { id: "s-21", nis: "22002", name: "Umar Fauzi", gender: "MALE", entryYear: 2022, exitYear: null, status: "ACTIVE", classId: "c-7" },
    { id: "s-22", nis: "22003", name: "Vina Aprilia", gender: "FEMALE", entryYear: 2022, exitYear: null, status: "ACTIVE", classId: "c-7" },
    // XII Bahasa 1 (c-8)
    { id: "s-23", nis: "22004", name: "Wawan Setiadi", gender: "MALE", entryYear: 2022, exitYear: null, status: "ACTIVE", classId: "c-8" },
    { id: "s-24", nis: "22005", name: "Yuni Astuti", gender: "FEMALE", entryYear: 2022, exitYear: null, status: "ACTIVE", classId: "c-8" },
    // Alumni / keluar (INACTIVE, exitYear set) - untuk chart "Siswa Keluar" beberapa tahun
    { id: "s-25", nis: "21001", name: "Zaki Rahman", gender: "MALE", entryYear: 2021, exitYear: 2024, status: "INACTIVE", classId: null },
    { id: "s-26", nis: "21002", name: "Ayu Kartini", gender: "FEMALE", entryYear: 2021, exitYear: 2024, status: "INACTIVE", classId: null },
    { id: "s-27", nis: "20001", name: "Bagus Prakoso", gender: "MALE", entryYear: 2020, exitYear: 2023, status: "INACTIVE", classId: null },
    { id: "s-28", nis: "20002", name: "Della Safitri", gender: "FEMALE", entryYear: 2020, exitYear: 2023, status: "INACTIVE", classId: null },
    { id: "s-29", nis: "23008", name: "Farhan Akbar", gender: "MALE", entryYear: 2023, exitYear: 2024, status: "INACTIVE", classId: null },
  ];

  return { users, teachers, classes, students, counters: { user: 3, teacher: 15, class: 9, student: 30 } };
}

export const db = createSeedDb();

export function nextId(resource: CounterKey, prefix: string): string {
  const value = db.counters[resource];
  db.counters[resource] += 1;
  return `${prefix}-${value}`;
}

export function toUser(account: UserAccount): User {
  return { id: account.id, email: account.email, role: account.role, teacherId: account.teacherId };
}

export function classRefOf(record: ClassRecord): ClassRef {
  return { id: record.id, name: record.name };
}

export function teacherRefOf(record: TeacherRecord): TeacherRef {
  return { id: record.id, nip: record.nip, name: record.name };
}

export function toStudent(record: StudentRecord): Student {
  const cls = record.classId ? db.classes.find((c) => c.id === record.classId) : undefined;
  return {
    id: record.id,
    nis: record.nis,
    name: record.name,
    gender: record.gender,
    entryYear: record.entryYear,
    exitYear: record.exitYear,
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
    gender: record.gender,
    entryYear: record.entryYear,
    exitYear: record.exitYear,
    email: account?.email ?? null,
    classes: db.classes.filter((c) => c.teacherIds.includes(record.id)).map(classRefOf),
    homeroomOf: db.classes.filter((c) => c.homeroomTeacherId === record.id).map(classRefOf),
  };
}

export function toSchoolClass(record: ClassRecord): SchoolClass {
  const homeroom = db.teachers.find((t) => t.id === record.homeroomTeacherId);
  if (!homeroom) throw new Error("Data wali kelas tidak konsisten");
  return {
    id: record.id,
    name: record.name,
    major: record.major,
    homeroomTeacher: teacherRefOf(homeroom),
    teachers: record.teacherIds.map((id) => {
      const teacher = db.teachers.find((t) => t.id === id);
      if (!teacher) throw new Error("Data guru pengampu tidak konsisten");
      return teacherRefOf(teacher);
    }),
    activeStudentCount: db.students.filter((s) => s.classId === record.id && s.status === "ACTIVE").length,
  };
}

// Ruang lingkup GURU: kelas yang dia ampu atau yang dia walikan.
export function scopedClassIds(teacherId: string): string[] {
  return db.classes
    .filter((c) => c.homeroomTeacherId === teacherId || c.teacherIds.includes(teacherId))
    .map((c) => c.id);
}

// Guru yang terlihat oleh GURU: pengampu/wali di kelas dalam lingkupnya.
export function visibleTeachers(teacherId: string): TeacherRecord[] {
  const classIds = scopedClassIds(teacherId);
  const ids = new Set<string>([teacherId]);
  for (const cls of db.classes.filter((c) => classIds.includes(c.id))) {
    ids.add(cls.homeroomTeacherId);
    for (const id of cls.teacherIds) ids.add(id);
  }
  return db.teachers.filter((t) => ids.has(t.id));
}
