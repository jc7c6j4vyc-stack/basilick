import { cargarDatos } from "@/lib/datos";
import { calcularSenales } from "@/lib/senales";
import PanelSI from "@/components/PanelSI";
import Metricas from "@/components/Metricas";

// Siempre lee datos frescos (botón "Actualizar")
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Home() {
  const datos = await cargarDatos();
  const senales = calcularSenales(datos);
  const nombres = Object.fromEntries(datos.proyecto.personas.map((p) => [p.id, p.nombre]));

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
      <header className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Basilick · SI for Teams · <a href="/nuevo" className="underline">Nuevo proyecto</a>
          </p>
          <h1 className="text-2xl font-bold md:text-3xl">{datos.proyecto.proyecto.nombre}</h1>
          <p className="text-slate-600">
            {datos.proyecto.proyecto.agencia} · entrega {datos.proyecto.proyecto.fecha_entrega}
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Fuente: <b>{datos.fuente === "github" ? "GitHub (en vivo)" : "respaldo local"}</b> · hoy {senales.hoy}
        </p>
      </header>

      {datos.aviso_fuente && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{datos.aviso_fuente}</div>
      )}

      <PanelSI senales={senales} nombres={nombres} inicial={datos.analisis ?? null} />

      <Metricas datos={datos} senales={senales} nombres={nombres} />
    </main>
  );
}
