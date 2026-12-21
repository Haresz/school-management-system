import type { SchoolClass, Student, Teacher, User } from "@sekolahku/shared";

export type MockUserAccount = {
  user: User;
  password: string;
};

export type MockDb = {
  users: MockUserAccount[];
  teachers: Teacher[];
  classes: SchoolClass[];
  students: Student[];
};

function createSeedDb(): MockDb {
  const teachers: Teacher[] = [
    {
      id: "t-1",
      nip: "19700101200001",
      name: "Budi Santoso",
      email: "guru@sekolah.id",
      classes: [],
      homeroomOf: [],
    },
  ];

  const users: MockUserAccount[] = [
    {
      user: {
        id: "u-1",
        email: "admin@sekolah.id",
        role: "ADMIN",
        teacherId: null,
      },
      password: "admin123",
    },
    {
      user: {
        id: "u-2",
        email: "guru@sekolah.id",
        role: "GURU",
        teacherId: "t-1",
      },
      password: "guru12345",
    },
  ];

  return { users, teachers, classes: [], students: [] };
}

export const db = createSeedDb();
