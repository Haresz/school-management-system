import { useAuth } from "../features/auth/use-auth";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-text">Dashboard</h1>
      <p className="mt-2 text-sm text-muted">
        Selamat datang, {user?.email}. Anda masuk sebagai{" "}
        {user?.role === "ADMIN" ? "Admin" : "Guru"}.
      </p>
    </div>
  );
}
