import type { Senales } from "@/lib/senales";
import Tarjeta from "./Tarjeta";

// Señales sin SI: lo que se ve aunque la SI no esté disponible.
export default function SenalesResumen({ s, nombres }: { s: Senales; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
  const incong = s.tareas.filter((t) => t.incongruencia);
  const vencidas = s.tareas.filter((t) => t.vencida);
  const fases = s.fases.filter((f) => f.en_riesgo);
  const bien = s.personas.filter((p) => p.va_bien);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Tarjeta titulo="Reporte vs evidencia (señal)" tono="rojo">
        {incong.length === 0 && <p className="text-slate-500">Sin incongruencias detectadas.</p>}
        {incong.map((t) => (
          <p key={t.tarea}>
            <b>{n(t.dueno)}</b> · {t.titulo}: {t.incongruencia} <span className="text-slate-500">(rama {t.rama})</span>
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Bloqueos (señal)" tono="ambar">
        {s.bloqueos.length === 0 && <p className="text-slate-500">Nadie bloquea a nadie.</p>}
        {s.bloqueos.map((b) => (
          <p key={b.bloquea}>
            <b>{n(b.bloquea)}</b> bloquea a {b.a.length} {b.a.length === 1 ? "persona" : "personas"} ({b.a.map(n).join(", ")}) con{" "}
            {b.tareas_que_bloquean.join(", ")}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Vencidas y riesgo de fase (señal)" tono="ambar">
        {vencidas.length === 0 && fases.length === 0 && <p className="text-slate-500">Sin vencimientos ni fases en riesgo.</p>}
        {vencidas.map((t) => (
          <p key={t.tarea}>
            <b>{t.titulo}</b> ({n(t.dueno)}) venció el {t.fecha_limite} y sigue {t.estado.replace("_", " ")}.
          </p>
        ))}
        {fases.map((f) => (
          <p key={f.fase}>
            <b>
              {f.nombre} ({f.fase})
            </b>
            : {f.avance_promedio}% de avance; a este ritmo termina {f.proyeccion ?? "sin fecha"}, límite {f.fecha_limite}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Va bien (señal)" tono="verde">
        {bien.length === 0 && <p className="text-slate-500">Nadie con señales limpias todavía.</p>}
        {bien.map((p) => (
          <p key={p.persona}>
            <b>{p.nombre}</b>: commits recientes (hace {p.dias_sin_commit} d), sin incongruencias ni vencimientos.
          </p>
        ))}
      </Tarjeta>
    </div>
  );
}
