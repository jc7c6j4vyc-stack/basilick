import type { DatosProyecto } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";

const ETIQUETA: Record<string, string> = {
  pendiente: "Pendiente",
  en_progreso: "En progreso",
  bloqueada: "Bloqueada",
  hecha: "Hecha",
};

const ESTADO_PR: Record<string, string> = {
  open: "Abierto",
  closed: "Cerrado",
  merged: "Integrado",
};

export default function Metricas({ datos, senales, nombres }: { datos: DatosProyecto; senales: Senales; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
  const tareasPorId = new Map(datos.proyecto.tareas.map((tarea) => [tarea.id, tarea]));
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Métricas</h2>

      <div className="grid gap-3 md:grid-cols-3">
        {senales.fases.map((f) => (
          <div key={f.fase} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-sm font-semibold">
              {f.nombre} <span className="text-slate-400">({f.fase})</span>
            </p>
            <div className="mt-2 h-2 rounded bg-slate-200">
              <div className={`h-2 rounded ${f.en_riesgo ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${f.avance_promedio}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {f.avance_promedio}% · límite {f.fecha_limite}
              {f.proyeccion && ` · proyección ${f.proyeccion}`}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-600">
            <tr>
              <th className="p-2">Tarea</th>
              <th className="p-2">Dueño</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Avance</th>
              <th className="p-2">Límite</th>
              <th className="p-2">Último commit</th>
              <th className="p-2">PR</th>
            </tr>
          </thead>
          <tbody>
            {senales.tareas.map((t) => {
              const tarea = tareasPorId.get(t.tarea);
              const dependientes = t.estado === "hecha" ? [] : senales.tareas.filter(
                (otra) => otra.estado !== "hecha" && otra.bloqueada_por.some((b) => b.tarea === t.tarea)
              );

              return (
                <tr key={t.tarea} className="border-t border-slate-100">
                  <td className="p-2">
                    <details>
                      <summary className="cursor-pointer font-medium text-slate-900 hover:text-emerald-800">
                        {t.titulo}
                      </summary>
                      <dl className="mt-2 space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                        <div><dt className="font-semibold">Responsable</dt><dd>{n(t.dueno)}</dd></div>
                        <div><dt className="font-semibold">Avance reportado</dt><dd>{t.avance}%</dd></div>
                        <div>
                          <dt className="font-semibold">Fecha límite</dt>
                          <dd>{t.fecha_limite}{t.vencida && " · Vencida"}</dd>
                        </div>
                        <div><dt className="font-semibold">Último reporte</dt><dd>{tarea?.ultimo_reporte || "Sin registro"}</dd></div>
                        <div><dt className="font-semibold">Rama</dt><dd className="break-all">{t.rama || "Sin rama asociada"}</dd></div>
                        <div>
                          <dt className="font-semibold">Pull request</dt>
                          <dd>{t.pr ? `#${t.pr.numero} · ${ESTADO_PR[t.pr.estado] ?? t.pr.estado}` : "Sin registro"}</dd>
                        </div>
                        {tarea?.nota_bloqueo && (
                          <div><dt className="font-semibold">Motivo del bloqueo</dt><dd>{tarea.nota_bloqueo}</dd></div>
                        )}
                        {t.bloqueada_por.length > 0 && (
                          <div>
                            <dt className="font-semibold">Depende de</dt>
                            <dd>{t.bloqueada_por.map((b) => tareasPorId.get(b.tarea)?.titulo ?? b.tarea).join(", ")}</dd>
                          </div>
                        )}
                        {dependientes.length > 0 && (
                          <div>
                            <dt className="font-semibold">Tareas pendientes que dependen de esta</dt>
                            <dd>
                              <ul className="list-disc pl-4">
                                {dependientes.map((otra) => (
                                  <li key={otra.tarea}>{otra.titulo} · {n(otra.dueno)}</li>
                                ))}
                              </ul>
                            </dd>
                          </div>
                        )}
                      </dl>
                    </details>
                  </td>
                  <td className="p-2">{n(t.dueno)}</td>
                  <td className="p-2">
                    {ETIQUETA[t.estado] ?? t.estado}
                    {t.bloqueada_por.length > 0 && (
                      <div className="text-xs text-amber-700">por {t.bloqueada_por.map((b) => n(b.dueno)).join(", ")}</div>
                    )}
                  </td>
                  <td className="p-2">{t.avance}%</td>
                  <td className={`p-2 ${t.vencida ? "font-semibold text-red-700" : ""}`}>
                    {t.fecha_limite}
                    {t.vencida && " (vencida)"}
                  </td>
                  <td className="p-2">
                    {t.ultimo_commit ? `${t.ultimo_commit} (hace ${t.dias_sin_commit} d)` : "sin commits"}
                  </td>
                  <td className="p-2">{t.pr ? `#${t.pr.numero} ${t.pr.estado}` : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        {datos.reportes.length} reportes leídos · {datos.actividad.ramas.length} ramas · {datos.actividad.prs.length} PRs
      </p>
    </section>
  );
}
