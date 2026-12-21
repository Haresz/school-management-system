import { Fragment } from "react";
import { ResourceView } from "../../components/ui/resource-view";
import { useResource } from "../../lib/use-resource";
import { listHomeroomReport } from "./api";

export function HomeroomTable() {
  const report = useResource(listHomeroomReport);

  return (
    <ResourceView
      resource={report}
      emptyTitle="Belum ada laporan"
      emptyDescription="Belum ada kelas untuk ditampilkan."
    >
      {(items) => (
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 font-semibold text-text">Kelas</th>
                <th className="px-4 py-3 font-semibold text-text">
                  Wali Kelas
                </th>
                <th className="px-4 py-3 font-semibold text-text">NIS</th>
                <th className="px-4 py-3 font-semibold text-text">
                  Nama Siswa
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Fragment key={item.class.id}>
                  {item.students.length === 0 ? (
                    <tr className="border-b border-border last:border-0">
                      <td className="border-r border-border px-4 py-3 font-medium text-text">
                        {item.class.name}
                      </td>
                      <td className="border-r border-border px-4 py-3">
                        <p className="font-medium text-text">
                          {item.homeroomTeacher.name}
                        </p>
                        <p className="text-xs text-muted">
                          {item.homeroomTeacher.nip}
                        </p>
                      </td>
                      <td colSpan={2} className="px-4 py-3 text-muted">
                        Belum ada siswa aktif
                      </td>
                    </tr>
                  ) : (
                    item.students.map((student, index) => (
                      <tr
                        key={`${item.class.id}-${student.id}`}
                        className="border-b border-border last:border-0"
                      >
                        {index === 0 ? (
                          <td
                            rowSpan={item.students.length}
                            className="border-r border-border px-4 py-3 align-top font-medium text-text"
                          >
                            {item.class.name}
                          </td>
                        ) : null}
                        {index === 0 ? (
                          <td
                            rowSpan={item.students.length}
                            className="border-r border-border px-4 py-3 align-top"
                          >
                            <p className="font-medium text-text">
                              {item.homeroomTeacher.name}
                            </p>
                            <p className="text-xs text-muted">
                              {item.homeroomTeacher.nip}
                            </p>
                          </td>
                        ) : null}
                        <td className="px-4 py-3 text-text">{student.nis}</td>
                        <td className="px-4 py-3 text-text">{student.name}</td>
                      </tr>
                    ))
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ResourceView>
  );
}
