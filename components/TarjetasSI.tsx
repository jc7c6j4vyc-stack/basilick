import type { AnalisisSI } from "@/lib/tipos";
import Tarjeta from "./Tarjeta";

const Vacio = () => <p className="text-bk-muted">Nada que reportar.</p>;

export default function TarjetasSI({ a, nombres }: { a: AnalisisSI; nombres: Record<string, string> }) {
  const n = (id: string) => nombres[id] ?? id;
  const avisos = [...a.avisos].sort((x, y) => x.orden - y.orden);
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <Tarjeta titulo="Reporte vs evidencia" tono="rojo" className="md:col-span-7">
        {a.incongruencias.length === 0 && <Vacio />}
        {a.incongruencias.map((i, k) => (
          <div key={k}>
            <p className="font-semibold">
              {n(i.persona)} · {i.tarea}: reporta {i.reportado}
            </p>
            <p className="text-zinc-300">Evidencia: {i.evidencia}</p>
            <p>{i.lectura}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Quién bloquea a quién" tono="ambar" className="md:col-span-5">
        {a.dependencias.length === 0 && <Vacio />}
        {a.dependencias.map((d, k) => (
          <div key={k}>
            <p className="font-semibold">
              {n(d.bloquea)} bloquea a {d.a.map(n).join(" y ")}
            </p>
            <p className="text-zinc-300">Tareas: {d.tareas.join(", ")}</p>
            <p>{d.impacto}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Riesgo por fase" tono="ambar" className="md:col-span-7">
        {a.riesgo_fases.length === 0 && <Vacio />}
        {a.riesgo_fases.map((r, k) => (
          <div key={k}>
            <p className="font-semibold">
              {r.fase}: límite {r.fecha_limite}
              {r.probabilidad_a_tiempo != null && r.probabilidad_a_tiempo >= 0 && (
                <span className="ml-2 rounded bg-zinc-700 px-2 py-0.5 font-mono text-xs text-white">
                  {Math.round(r.probabilidad_a_tiempo * 100)}% a tiempo
                </span>
              )}
            </p>
            <p className="text-zinc-300">
              P50 {r.p50 ?? r.proyeccion} · P85 {r.p85 ?? "—"}
            </p>
            <p>{r.por_que}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Necesitan ayuda" tono="azul" className="md:col-span-5">
        {a.necesitan_ayuda.length === 0 && <Vacio />}
        {a.necesitan_ayuda.map((h, k) => (
          <div key={k}>
            <p className="font-semibold">{n(h.persona)}</p>
            <p>{h.por_que}</p>
            <p className="text-zinc-300">Sugerencia: {h.sugerencia}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="A quién avisar (en orden)" tono="azul" className="md:col-span-7">
        {avisos.length === 0 && <Vacio />}
        <ol className="space-y-2">
          {avisos.map((v, k) => (
            <li key={k}>
              <span className="mr-2 inline-block rounded bg-zinc-700 px-2 font-mono text-xs font-bold text-white">{v.orden}</span>
              <b>{v.tipo === "gerencia" ? "Gerencia" : n(v.a)}</b>
              {v.condicion && <span className="text-bk-muted"> ({v.condicion})</span>}: {v.mensaje}
            </li>
          ))}
        </ol>
      </Tarjeta>
      <Tarjeta titulo="Va bien" tono="verde" className="md:col-span-5">
        {a.va_bien.length === 0 && <Vacio />}
        {a.va_bien.map((b, k) => (
          <p key={k}>
            <b>{n(b.persona)}</b>: {b.por_que}
          </p>
        ))}
      </Tarjeta>
    </div>
  );
}
