import type { DatosProyecto } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";

const ETIQUETA: Record<string, string> = {
  pendiente: "Pendiente",
  en_progreso: "En progreso",
  bloqueada: "Bloqueada",
  hecha: "Hecha",
};

export default function Metricas({ datos, senales, nombres }: { datos: DatosProyecto; senales: Senales; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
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
              {f.probabilidad_a_tiempo != null && ` · ${Math.round(f.probabilidad_a_tiempo * 100)}% a tiempo`}
              {f.p50 && ` · P50 ${f.p50}`}
              {f.p85 && ` · P85 ${f.p85}`}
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
            {senales.tareas.map((t) => (
              <tr key={t.tarea} className="border-t border-slate-100">
                <td className="p-2">
                  {t.titulo}
                  <div className="text-xs text-slate-400">{t.rama}</div>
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
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-slate-400">
        {datos.reportes.length} reportes leídos · {datos.actividad.ramas.length} ramas · {datos.actividad.prs.length} PRs
      </p>
    </section>
  );
}
