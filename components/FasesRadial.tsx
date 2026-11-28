"use client";

import { CalendarClock, HelpCircle } from "lucide-react";
import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { AnalisisSI } from "@/lib/tipos";
import type { Senales } from "@/lib/senales";
import { cn } from "@/lib/utils";

// Umbrales de color (propuestos; validar con sinaloa10): >=70 verde, 40-69 ámbar, <40 rosa.
const colorPorPct = (pct: number) => (pct >= 70 ? "#34D399" : pct >= 40 ? "#F59E0B" : "#F43F5E");

const DIA = 86_400_000;
const dias = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const corta = (iso: string) => iso.slice(5); // MM-DD

function RadialFase({ pct }: { pct: number }) {
  const color = colorPorPct(pct);
  const config = { v: { label: "A tiempo", color } } satisfies ChartConfig;
  return (
    <div className="relative mx-auto h-36 w-36">
      <ChartContainer config={config} className="aspect-square h-36 w-36">
        <RadialBarChart data={[{ v: pct, fill: color }]} innerRadius="75%" outerRadius="100%" startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="v" background={{ fill: "#27272A" }} cornerRadius={10} isAnimationActive={false} />
        </RadialBarChart>
      </ChartContainer>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="text-2xl font-semibold tabular-nums" style={{ color }}>
            {pct}%
          </p>
          <p className="text-[11px] text-bk-muted">a tiempo</p>
        </div>
      </div>
    </div>
  );
}

// Riel de fechas sin librería: marcadores de hoy, límite, P50 y P85 posicionados en %.
function RielFechas({ hoy, limite, p50, p85 }: { hoy: string; limite: string; p50?: string | null; p85?: string | null }) {
  const marcas = [
    { id: "hoy", etiqueta: "hoy", fecha: hoy, clase: "bg-zinc-400" },
    { id: "limite", etiqueta: "límite", fecha: limite, clase: "bg-white" },
    ...(p50 ? [{ id: "p50", etiqueta: "P50", fecha: p50, clase: "bg-bk-info" }] : []),
    ...(p85 ? [{ id: "p85", etiqueta: "P85", fecha: p85, clase: "bg-bk-warn" }] : []),
  ].filter((m) => !Number.isNaN(dias(m.fecha)));
  if (marcas.length < 2) return null;
  const ts = marcas.map((m) => dias(m.fecha));
  const min = Math.min(...ts);
  const max = Math.max(...ts);
  const span = Math.max(max - min, 3 * DIA);
  const pos = (f: string) => 4 + ((dias(f) - min) / span) * 92;
  const lim = pos(limite);
  return (
    <div className="mt-1" role="img" aria-label={`Riel de fechas: ${marcas.map((m) => `${m.etiqueta} ${m.fecha}`).join(", ")}`}>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-bk-border" />
        {/* zona después del límite = tarde */}
        <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded-r bg-rose-500/30" style={{ left: `${lim}%`, right: 0 }} />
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
    <span className={cn("inline-flex items-center rounded-md border border-bk-border bg-bk-surface-2 px-2 py-0.5 font-mono text-xs text-zinc-200", clase)}>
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
  // Con análisis se usa riesgo_fases (lo dice la SI); si no, las señales calculadas.
  const porId = new Map(senales.fases.map((f) => [f.fase, f]));
  const fases: FaseVista[] = analisis && analisis.riesgo_fases.length > 0
    ? analisis.riesgo_fases.map((r) => {
        const s = porId.get(r.fase);
        return {
          id: r.fase,
          nombre: s?.nombre ?? r.fase,
          limite: r.fecha_limite,
          p50: r.p50 ?? r.proyeccion,
          p85: r.p85,
          prob: r.probabilidad_a_tiempo,
          avance: s?.avance_promedio,
          porQue: r.por_que,
          advertencia: s?.advertencia_prediccion,
        };
      })
    : senales.fases.map((f) => ({
        id: f.fase,
        nombre: f.nombre,
        limite: f.fecha_limite,
        p50: f.p50 ?? f.proyeccion,
        p85: f.p85,
        prob: f.probabilidad_a_tiempo,
        avance: f.avance_promedio,
        advertencia: f.advertencia_prediccion,
      }));

  if (fases.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Probabilidad de llegar a tiempo por fase</h2>
        <p className="text-sm text-bk-muted">
          {analisis ? "Según el análisis de la SI (simulación Monte Carlo sobre el historial)." : "Señales calculadas sin SI (simulación Monte Carlo sobre el historial)."}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {fases.map((f) => {
          const sinDato = f.prob == null || f.prob < 0;
          const pct = sinDato ? 0 : Math.round((f.prob as number) * 100);
          const retraso = f.p50 && !Number.isNaN(dias(f.p50)) ? Math.round((dias(f.p50) - dias(f.limite)) / DIA) : 0;
          return (
            <article key={f.id} className="flex flex-col gap-4 rounded-xl border border-bk-border bg-bk-surface p-5">
              <header className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-medium text-bk-text">{f.nombre}</h3>
                  <p className="font-mono text-xs text-bk-muted">{f.id}</p>
                </div>
                {f.avance != null && <Chip>avance {f.avance}%</Chip>}
              </header>

              {sinDato ? (
                <div className="grid h-36 place-items-center rounded-lg border border-dashed border-bk-border text-center text-sm text-bk-muted">
                  <div className="flex flex-col items-center gap-2">
                    <HelpCircle className="h-6 w-6" aria-hidden />
                    Sin historial suficiente
                  </div>
                </div>
              ) : (
                <RadialFase pct={pct} />
              )}

              <div className="flex flex-wrap gap-1.5">
                <Chip>
                  <CalendarClock className="mr-1 h-3 w-3" aria-hidden />
                  Límite {corta(f.limite)}
                </Chip>
                {f.p50 && <Chip>P50 {corta(f.p50)}</Chip>}
                {f.p85 && <Chip>P85 {corta(f.p85)}</Chip>}
                {retraso > 0 && <Chip clase="border-rose-500/40 bg-rose-500/15 text-rose-300">+{retraso} d</Chip>}
              </div>

              <RielFechas hoy={senales.hoy} limite={f.limite} p50={f.p50} p85={f.p85} />

              {f.porQue && <p className="text-sm text-zinc-300">{f.porQue}</p>}
              {f.advertencia && <p className="text-xs text-amber-400">{f.advertencia}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
