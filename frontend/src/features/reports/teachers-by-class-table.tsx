import { Fragment } from "react";
import { ResourceView } from "../../components/ui/resource-view";
import { useResource } from "../../lib/use-resource";
import { listTeachersByClass } from "./api";

export function TeachersByClassTable() {
  const report = useResource(listTeachersByClass);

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
                <th className="px-4 py-3 font-semibold text-text">NIP</th>
                <th className="px-4 py-3 font-semibold text-text">
                  Nama Guru
                </th>
                <th className="px-4 py-3 font-semibold text-text">Peran</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <Fragment key={item.class.id}>
                  {item.teachers.map((teacher, index) => (
                    <tr
                      key={`${item.class.id}-${teacher.id}`}
                      className="border-b border-border last:border-0"
                    >
                      {index === 0 ? (
                        <td
                          rowSpan={item.teachers.length}
                          className="border-r border-border px-4 py-3 align-top font-medium text-text"
                        >
                          {item.class.name}
                        </td>
                      ) : null}
                      <td className="px-4 py-3 text-text">{teacher.nip}</td>
                      <td className="px-4 py-3 text-text">{teacher.name}</td>
                      <td className="px-4 py-3">
                        {teacher.isHomeroom ? (
                          <span className="inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            Wali Kelas
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ResourceView>
  );
}
