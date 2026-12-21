import { useState } from "react";
import { NavLink } from "react-router";
import { useAuth } from "../../features/auth/use-auth";
import { Button } from "../ui/button";

type SidebarProps = {
  onNavigate?: () => void;
};

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/students", label: "Siswa" },
  { to: "/teachers", label: "Guru" },
  { to: "/classes", label: "Kelas" },
  { to: "/reports", label: "Laporan" },
];

export function Sidebar({ onNavigate }: SidebarProps) {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-4 py-4">
        <span className="text-lg font-semibold text-primary">SekolahKu</span>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? "bg-primary text-white"
                  : "text-text hover:bg-background"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-border px-4 py-4">
        <p className="truncate text-sm font-medium text-text">{user?.email}</p>
        <p className="text-xs text-muted">
          {user?.role === "ADMIN" ? "Admin" : "Guru"}
        </p>
        <Button
          variant="secondary"
          className="mt-3 w-full"
          onClick={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? "Keluar…" : "Keluar"}
        </Button>
      </div>
    </div>
  );
}
