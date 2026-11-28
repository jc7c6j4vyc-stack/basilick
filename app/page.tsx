import { cargarDatos } from "@/lib/datos";
import { calcularSenales } from "@/lib/senales";
import PanelSI from "@/components/PanelSI";
import Metricas from "@/components/Metricas";
import { Building2, CalendarDays, Hexagon } from "lucide-react";

// Siempre lee datos frescos (botón "Actualizar")
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  const datos = await cargarDatos();
  const senales = calcularSenales(datos);
  const nombres = Object.fromEntries(datos.proyecto.personas.map((p) => [p.id, p.nombre]));

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-4 md:gap-8 md:p-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <p className="flex items-center gap-2 font-display text-sm font-medium tracking-wide text-bk-brand">
            <Hexagon className="h-5 w-5 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" aria-hidden />
            Basilick · SI for Teams
            <a href="/nuevo" className="ml-2 rounded-full border border-emerald-500/40 px-2 py-0.5 text-xs text-emerald-300 hover:bg-emerald-500/10">+ Nuevo proyecto</a>
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">{datos.proyecto.proyecto.nombre}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-bk-muted">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-4 w-4" aria-hidden />
              {datos.proyecto.proyecto.agencia}
              {datos.proyecto.proyecto.cliente && (
                <>
                  <span aria-hidden>→</span>
                  <span className="font-medium text-zinc-200">{datos.proyecto.proyecto.cliente}</span>
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden />
              Entrega <span className="font-mono text-xs text-zinc-200">{datos.proyecto.proyecto.fecha_entrega}</span>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-bk-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full glass rounded-full px-3 py-1">
            <span className={`h-1.5 w-1.5 rounded-full ${datos.fuente === "github" ? "bg-bk-ok" : "bg-bk-warn"}`} aria-hidden />
            Fuente: <b className="font-medium text-zinc-200">{datos.fuente === "github" ? "GitHub (en vivo)" : "respaldo local"}</b>
          </span>
          <span className="rounded-full glass rounded-full px-3 py-1">
            hoy <span className="font-mono text-zinc-200">{senales.hoy}</span>
          </span>
        </div>
      </header>

      {datos.aviso_fuente && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">{datos.aviso_fuente}</div>
      )}

      <PanelSI senales={senales} nombres={nombres} inicial={datos.analisis ?? null} />

      <Metricas datos={datos} senales={senales} nombres={nombres} />
    </main>
  );
}
