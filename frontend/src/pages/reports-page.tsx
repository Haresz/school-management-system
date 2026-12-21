import { useState } from "react";
import { HomeroomTable } from "../features/reports/homeroom-table";
import { StudentsByClassTable } from "../features/reports/students-by-class-table";
import { TeachersByClassTable } from "../features/reports/teachers-by-class-table";

type ReportTab = "students" | "teachers" | "homeroom";

const tabs: { key: ReportTab; label: string }[] = [
  { key: "students", label: "Siswa per Kelas" },
  { key: "teachers", label: "Guru per Kelas" },
  { key: "homeroom", label: "Wali Kelas & Siswa" },
];

export function ReportsPage() {
  const [activeTab, setActiveTab] = useState<ReportTab>("students");

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-text">Laporan</h1>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Jenis laporan">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-md border px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeTab === tab.key
                ? "border-primary bg-surface text-primary"
                : "border-border bg-surface text-muted hover:bg-background"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {activeTab === "students" ? <StudentsByClassTable /> : null}
      {activeTab === "teachers" ? <TeachersByClassTable /> : null}
      {activeTab === "homeroom" ? <HomeroomTable /> : null}
    </div>
  );
}
