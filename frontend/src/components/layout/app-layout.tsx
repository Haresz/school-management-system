import { useState } from "react";
import { Outlet } from "react-router";
import { Sidebar } from "./sidebar";

export function AppLayout() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-surface md:block">
        <Sidebar />
      </aside>

      {isDrawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-text/40"
            onClick={() => setIsDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-surface shadow-lg">
            <Sidebar onNavigate={() => setIsDrawerOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="md:pl-64">
        <header className="flex items-center gap-2 border-b border-border bg-surface px-4 py-3 md:hidden">
          <button
            type="button"
            aria-label="Buka menu"
            className="rounded-md p-2 text-text hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setIsDrawerOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span className="text-base font-semibold text-primary">SekolahKu</span>
        </header>
        <main className="mx-auto w-full max-w-content px-4 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
