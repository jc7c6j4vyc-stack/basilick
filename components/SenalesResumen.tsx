import type { Senales } from "@/lib/senales";
import Tarjeta from "./Tarjeta";

// Señales sin SI: lo que se ve aunque la SI no esté disponible.
export default function SenalesResumen({ s, nombres }: { s: Senales; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
  const incong = s.tareas.filter((t) => t.incongruencia);
  const vencidas = s.tareas.filter((t) => t.vencida);
  const fases = s.fases.filter((f) => f.probabilidad_a_tiempo != null);
  const bien = s.personas.filter((p) => p.va_bien);
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <Tarjeta titulo="Reporte vs evidencia (señal)" tono="rojo" className="md:col-span-7">
        {incong.length === 0 && <p className="text-bk-muted">Sin incongruencias detectadas.</p>}
        {incong.map((t) => (
          <p key={t.tarea}>
            <b>{n(t.dueno)}</b> · {t.titulo}: {t.incongruencia} <span className="text-bk-muted">(rama {t.rama})</span>
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Bloqueos (señal)" tono="ambar" className="md:col-span-5">
        {s.bloqueos.length === 0 && <p className="text-bk-muted">Nadie bloquea a nadie.</p>}
        {s.bloqueos.map((b) => (
          <p key={b.bloquea}>
            <b>{n(b.bloquea)}</b> bloquea a {b.a.length} {b.a.length === 1 ? "persona" : "personas"} ({b.a.map(n).join(", ")}) con{" "}
            {b.tareas_que_bloquean.join(", ")}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Tareas vencidas (señal)" tono="ambar" className="md:col-span-5">
        {vencidas.length === 0 && <p className="text-bk-muted">Sin tareas vencidas.</p>}
        {vencidas.map((t) => (
          <p key={t.tarea}>
            <b>{t.titulo}</b> ({n(t.dueno)}) venció el {t.fecha_limite} y sigue {t.estado.replace("_", " ")}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Probabilidad de llegar a tiempo por fase (señal)" tono="ambar" className="md:col-span-7">
        {fases.length === 0 && <p className="text-bk-muted">Sin historial suficiente para proyectar.</p>}
        {fases.map((f) => (
          <div key={f.fase}>
            <p>
              <b>
                {f.nombre} ({f.fase})
              </b>
              : <span className="rounded bg-zinc-700 px-2 py-0.5 font-mono text-xs font-semibold text-white">{Math.round((f.probabilidad_a_tiempo ?? 0) * 100)}% a tiempo</span>
            </p>
            <p className="text-zinc-300">
              Límite {f.fecha_limite} · P50 {f.p50 ?? "—"} · P85 {f.p85 ?? "—"}
            </p>
            {f.advertencia_prediccion && <p className="text-xs text-amber-400">{f.advertencia_prediccion}</p>}
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Va bien (señal)" tono="verde" className="md:col-span-12">
        {bien.length === 0 && <p className="text-bk-muted">Nadie con señales limpias todavía.</p>}
        {bien.map((p) => (
          <p key={p.persona}>
            <b>{p.nombre}</b>: commits recientes (hace {p.dias_sin_commit} d), sin incongruencias ni vencimientos.
          </p>
        ))}
      </Tarjeta>
    </div>
  );
}
