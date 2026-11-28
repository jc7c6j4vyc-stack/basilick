import { CheckCircle2 } from "lucide-react";
import type { AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Tarjeta from "./Tarjeta";

// Regla de severidad (propuesta; validar con sinaloa10):
// Crítico = incongruencia, o bloqueo con una tarea vencida · Riesgo = bloqueo · Info = ayuda.
type Severidad = "Crítico" | "Riesgo" | "Info";
const CLASE_SEV: Record<Severidad, string> = {
  Crítico: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  Riesgo: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  Info: "border-sky-500/40 bg-sky-500/15 text-sky-300",
};

function Sev({ nivel }: { nivel: Severidad }) {
  return (
    <Badge className={cn("shrink-0 rounded-full px-2 py-0 text-[11px] font-medium shadow-none hover:opacity-100", CLASE_SEV[nivel])}>
      {nivel}
    </Badge>
  );
}

const Vacio = ({ texto }: { texto: string }) => (
  <p className="flex items-center gap-2 text-bk-muted">
    <CheckCircle2 className="h-4 w-4 text-bk-ok" aria-hidden />
    {texto}
  </p>
);

function Avatar({ nombre }: { nombre: string }) {
  const iniciales = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-[11px] font-semibold text-zinc-200" aria-hidden>
      {iniciales || "?"}
    </span>
  );
}

export default function TarjetasSI({ a, nombres, senales }: { a: AnalisisSI; nombres: Record<string, string>; senales: Senales }) {
  const n = (id: string) => nombres[id] ?? id;
  const avisos = [...a.avisos].sort((x, y) => x.orden - y.orden);
  const vencidas = new Set(senales.tareas.filter((t) => t.vencida).map((t) => t.tarea));
  return (
    <div className="grid gap-4 md:grid-cols-12">
      <Tarjeta titulo="Reporte vs evidencia" tono="rojo" className="md:col-span-7">
        {a.incongruencias.length === 0 && <Vacio texto="Sin incongruencias" />}
        {a.incongruencias.map((i, k) => (
          <div key={k} className="space-y-1">
            <p className="flex items-start justify-between gap-2 font-semibold text-zinc-100">
              <span>
                {n(i.persona)} · {i.tarea}: reporta {i.reportado}
              </span>
              <Sev nivel="Crítico" />
            </p>
            <p className="text-bk-muted">Evidencia: {i.evidencia}</p>
            <p>{i.lectura}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Quién bloquea a quién" tono="ambar" className="md:col-span-5">
        {a.dependencias.length === 0 && <Vacio texto="Nadie bloquea a nadie" />}
        {a.dependencias.map((d, k) => (
          <div key={k} className="space-y-1">
            <p className="flex items-start justify-between gap-2 font-semibold text-zinc-100">
              <span>
                {n(d.bloquea)} bloquea a {d.a.map(n).join(" y ")}
              </span>
              <Sev nivel={d.tareas.some((t) => vencidas.has(t)) ? "Crítico" : "Riesgo"} />
            </p>
            <p className="font-mono text-xs text-bk-muted">Tareas: {d.tareas.join(", ")}</p>
            <p>{d.impacto}</p>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="Necesitan ayuda" tono="azul" className="md:col-span-5">
        {a.necesitan_ayuda.length === 0 && <Vacio texto="Nadie necesita ayuda" />}
        {a.necesitan_ayuda.map((h, k) => (
          <div key={k} className="flex gap-3">
            <Avatar nombre={n(h.persona)} />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="flex items-start justify-between gap-2 font-semibold text-zinc-100">
                {n(h.persona)}
                <Sev nivel="Info" />
              </p>
              <p>{h.por_que}</p>
              <p className="text-bk-muted">Sugerencia: {h.sugerencia}</p>
            </div>
          </div>
        ))}
      </Tarjeta>
      <Tarjeta titulo="A quién avisar (en orden)" tono="azul" className="md:col-span-7">
        {avisos.length === 0 && <Vacio texto="Sin avisos pendientes" />}
        <ol>
          {avisos.map((v, k) => {
            const quien = v.tipo === "gerencia" ? "Gerencia" : n(v.a);
            return (
              <li key={k} className="relative flex gap-3 pb-4 last:pb-0">
                {k < avisos.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px bg-white/10" aria-hidden />}
                <span className="z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-bk-info/15 font-mono text-xs font-bold text-bk-info">
                  {v.orden}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p>
                    <b className="text-zinc-100">{quien}</b>
                    {v.condicion && <span className="text-bk-muted"> ({v.condicion})</span>}
                  </p>
                  <p>{v.mensaje}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Tarjeta>
      <Tarjeta titulo="Va bien" tono="verde" className="md:col-span-12">
        {a.va_bien.length === 0 && <Vacio texto="Todavía nadie con señales limpias" />}
        {a.va_bien.map((b, k) => (
          <div key={k} className="flex gap-3">
            <Avatar nombre={n(b.persona)} />
            <p>
              <b className="text-zinc-100">{n(b.persona)}</b>: {b.por_que}
            </p>
          </div>
        ))}
      </Tarjeta>
    </div>
  );
}
