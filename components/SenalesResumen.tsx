import type { Senales } from "@/lib/senales";
import { CheckCircle2 } from "lucide-react";
import Tarjeta from "./Tarjeta";

const Vacio = ({ texto }: { texto: string }) => (
  <p className="flex items-center gap-2 text-bk-muted">
    <CheckCircle2 className="h-4 w-4 text-bk-ok" aria-hidden />
    {texto}
  </p>
);

// Señales sin SI: lo que se ve aunque la SI no esté disponible.
export default function SenalesResumen({ s, nombres }: { s: Senales; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
  const incong = s.tareas.filter((t) => t.incongruencia);
  const vencidas = s.tareas.filter((t) => t.vencida);
  const bien = s.personas.filter((p) => p.va_bien);
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <Tarjeta titulo="Reporte vs evidencia (señal)" tono="rojo" className="md:col-span-7">
        {incong.length === 0 && <Vacio texto="Sin incongruencias detectadas." />}
        {incong.map((t) => (
          <p key={t.tarea}>
            <b>{n(t.dueno)}</b> · {t.titulo}: {t.incongruencia} <span className="text-bk-muted">(rama {t.rama})</span>
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Bloqueos (señal)" tono="ambar" className="md:col-span-5">
        {s.bloqueos.length === 0 && <Vacio texto="Nadie bloquea a nadie." />}
        {s.bloqueos.map((b) => (
          <p key={b.bloquea}>
            <b>{n(b.bloquea)}</b> bloquea a {b.a.length} {b.a.length === 1 ? "persona" : "personas"} ({b.a.map(n).join(", ")}) con{" "}
            {b.tareas_que_bloquean.join(", ")}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Tareas vencidas (señal)" tono="ambar" className="md:col-span-5">
        {vencidas.length === 0 && <Vacio texto="Sin tareas vencidas." />}
        {vencidas.map((t) => (
          <p key={t.tarea}>
            <b>{t.titulo}</b> ({n(t.dueno)}) venció el {t.fecha_limite} y sigue {t.estado.replace("_", " ")}.
          </p>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Va bien (señal)" tono="verde" className="md:col-span-12">
        {bien.length === 0 && <Vacio texto="Nadie con señales limpias todavía." />}
        {bien.map((p) => (
          <p key={p.persona}>
            <b>{p.nombre}</b>: commits recientes (hace {p.dias_sin_commit} d), sin incongruencias ni vencimientos.
          </p>
        ))}
      </Tarjeta>
    </div>
  );
}
