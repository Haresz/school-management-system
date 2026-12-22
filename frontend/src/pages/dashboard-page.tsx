import { ScoreCard } from "../components/ui/score-card";
import { getDashboardSummary } from "../features/dashboard/api";
import { YearlyBarChart } from "../features/dashboard/yearly-bar-chart";
import { useResource } from "../lib/use-resource";
import { ErrorState } from "../components/ui/error-state";

export function DashboardPage() {
  const summary = useResource(getDashboardSummary);
  const data = summary.data;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-text">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Ringkasan data sekolah.</p>
      </div>

      {summary.isLoading && !data ? (
        <p className="text-sm text-muted">Memuat…</p>
      ) : summary.error && !data ? (
        <ErrorState message={summary.error} onRetry={() => void summary.refetch()} />
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ScoreCard label="Guru Aktif" value={data.teachers} />
            <ScoreCard label="Siswa Aktif" value={data.students} />
            <ScoreCard label="Total Kelas" value={data.classes} />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <YearlyBarChart
              title="Siswa Masuk"
              items={data.yearly}
              valueKey="studentsIn"
              colorClass="fill-primary"
            />
            <YearlyBarChart
              title="Siswa Keluar"
              items={data.yearly}
              valueKey="studentsOut"
              colorClass="fill-danger"
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
