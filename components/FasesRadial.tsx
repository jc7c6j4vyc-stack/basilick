"use client";

import { CalendarClock, HelpCircle } from "lucide-react";
import type { AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import { cn } from "@/lib/utils";
import Aparece from "./Aparece";

// Umbrales de color (propuestos; validar con sinaloa10): >=70 verde, 40-69 ámbar, <40 rosa.
const colorPorPct = (pct: number) => (pct >= 70 ? "#34D399" : pct >= 40 ? "#F59E0B" : "#F43F5E");

const DIA = 86_400_000;
const ts = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const corta = (iso: string) => iso.slice(5); // MM-DD

function RadialFase({ pct }: { pct: number }) {
  const color = colorPorPct(pct);
  const r = 54;
  const circ = 2 * Math.PI * r;
  const arco = (Math.max(0, Math.min(100, pct)) / 100) * circ;
  return (
    <div className="relative mx-auto h-40 w-40">
      {/* resplandor detrás del anillo */}
      <div aria-hidden className="absolute inset-6 rounded-full blur-2xl" style={{ background: color, opacity: 0.22 }} />
      <svg viewBox="0 0 140 140" className="relative h-40 w-40 -rotate-90" aria-hidden>
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${arco} ${circ}`}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="font-mono text-4xl font-semibold tabular-nums leading-none" style={{ color }}>
            {pct}%
          </p>
          <p className="mt-1 text-[11px] text-bk-muted">a tiempo</p>
        </div>
      </div>
    </div>
  );
}

// Riel de fechas sin librería: hoy, límite, P50 y P85 posicionados en %.
function RielFechas({ hoy, limite, p50, p85 }: { hoy: string; limite: string; p50?: string | null; p85?: string | null }) {
  const marcas = [
    { id: "hoy", etiqueta: "hoy", fecha: hoy, clase: "bg-zinc-400" },
    { id: "limite", etiqueta: "límite", fecha: limite, clase: "bg-white" },
    ...(p50 ? [{ id: "p50", etiqueta: "P50", fecha: p50, clase: "bg-bk-info" }] : []),
    ...(p85 ? [{ id: "p85", etiqueta: "P85", fecha: p85, clase: "bg-bk-warn" }] : []),
  ].filter((m) => !Number.isNaN(ts(m.fecha)));
  if (marcas.length < 2) return null;
  const vals = marcas.map((m) => ts(m.fecha));
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(max - min, 3 * DIA);
  const pos = (f: string) => 4 + ((ts(f) - min) / span) * 92;
  const lim = pos(limite);
  return (
    <div className="mt-1" role="img" aria-label={`Riel de fechas: ${marcas.map((m) => `${m.etiqueta} ${m.fecha}`).join(", ")}`}>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-white/10" />
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-r bg-rose-500/35" style={{ left: `${lim}%`, right: 0 }} />
        {marcas.map((m) => (
          <span
            key={m.id}
            className={cn("absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-sm", m.clase)}
            style={{ left: `${pos(m.fecha)}%` }}
            title={`${m.etiqueta} ${m.fecha}`}
          />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-bk-muted">
        {marcas.map((m) => (
          <span key={m.id} className="inline-flex items-center gap-1">
            <span className={cn("h-2 w-2 rounded-sm", m.clase)} aria-hidden />
            {m.etiqueta}
          </span>
        ))}
      </div>
    </div>
  );
}

function Chip({ children, clase }: { children: React.ReactNode; clase?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs text-zinc-200", clase)}>
      {children}
    </span>
  );
}

interface FaseVista {
  id: string;
  nombre: string;
  limite: string;
  p50?: string | null;
  p85?: string | null;
  prob?: number | null;
  avance?: number;
  porQue?: string;
  advertencia?: string | null;
}

export default function FasesRadial({ senales, analisis }: { senales: Senales; analisis: AnalisisSI | null }) {
  // Base: todas las fases de las señales. Si hay análisis, se superponen los datos de la SI (probabilidad, P50/P85, por qué).
  const porAnalisis = new Map((analisis?.riesgo_fases ?? []).map((r) => [r.fase, r]));
  const fases: FaseVista[] = senales.fases.map((f) => {
    const r = porAnalisis.get(f.fase);
    return {
      id: f.fase,
      nombre: f.nombre,
      limite: r?.fecha_limite ?? f.fecha_limite,
      p50: r?.p50 ?? r?.proyeccion ?? f.p50 ?? f.proyeccion,
      p85: r?.p85 ?? f.p85,
      prob: r?.probabilidad_a_tiempo ?? f.probabilidad_a_tiempo,
      avance: f.avance_promedio,
      porQue: r?.por_que,
      advertencia: f.advertencia_prediccion,
    };
  });
  // Si la SI reportó una fase que no está en las señales, también se muestra.
  for (const r of analisis?.riesgo_fases ?? []) {
    if (fases.some((f) => f.id === r.fase)) continue;
    fases.push({
      id: r.fase,
      nombre: r.fase,
      limite: r.fecha_limite,
      p50: r.p50 ?? r.proyeccion,
      p85: r.p85,
      prob: r.probabilidad_a_tiempo,
      porQue: r.por_que,
    });
  }

  if (fases.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-semibold tracking-tight">Probabilidad de llegar a tiempo por fase</h2>
        <p className="text-sm text-bk-muted">
          {analisis
            ? "Según el análisis de la SI (simulación Monte Carlo sobre el historial)."
            : "Señales calculadas sin SI (simulación Monte Carlo sobre el historial)."}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {fases.map((f, i) => {
          const sinDato = f.prob == null || f.prob < 0;
          const pct = sinDato ? 0 : Math.round((f.prob as number) * 100);
          const retraso = f.p50 && !Number.isNaN(ts(f.p50)) ? Math.round((ts(f.p50) - ts(f.limite)) / DIA) : 0;
          return (
            <Aparece key={f.id} delay={0.08 * i} y={16}>
              <article className="glass group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl p-5">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl transition-opacity group-hover:opacity-100"
                  style={{ background: sinDato ? "rgba(161,161,170,0.2)" : colorPorPct(pct), opacity: 0.28 }}
                />
                <header className="relative flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-medium text-bk-text">{f.nombre}</h3>
                    <p className="font-mono text-xs text-bk-muted">{f.id}</p>
                  </div>
                  {f.avance != null && <Chip>avance {f.avance}%</Chip>}
                </header>

                {sinDato ? (
                  <div className="grid h-40 place-items-center rounded-xl border border-dashed border-white/10 text-center text-sm text-bk-muted">
                    <div className="flex flex-col items-center gap-2">
                      <HelpCircle className="h-6 w-6" aria-hidden />
                      Sin historial suficiente
                    </div>
                  </div>
                ) : (
                  <RadialFase pct={pct} />
                )}

                <div className="relative flex flex-wrap gap-1.5">
                  <Chip>
                    <CalendarClock className="mr-1 h-3 w-3" aria-hidden />
                    Límite {corta(f.limite)}
                  </Chip>
                  {f.p50 && <Chip>P50 {corta(f.p50)}</Chip>}
                  {f.p85 && <Chip>P85 {corta(f.p85)}</Chip>}
                  {retraso > 0 && <Chip clase="border-rose-500/40 bg-rose-500/15 text-rose-300">+{retraso} d</Chip>}
                </div>

                <RielFechas hoy={senales.hoy} limite={f.limite} p50={f.p50} p85={f.p85} />

                {f.porQue && <p className="relative text-sm leading-relaxed text-zinc-300">{f.porQue}</p>}
                {f.advertencia && <p className="relative text-xs text-amber-400">{f.advertencia}</p>}
              </article>
            </Aparece>
          );
        })}
      </div>
    </section>
  );
}
