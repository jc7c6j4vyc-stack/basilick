import { NextResponse } from "next/server";
import { planearProyecto, type EntradaPlan } from "@/motor/planear";
import { ErrorSI } from "@/motor/agente";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

// POST: la SI planea fases y tareas a partir de la meta, las fechas y el equipo. Devuelve el proyecto.json propuesto.
export async function POST(req: Request) {
  let e: EntradaPlan;
  try {
    e = (await req.json()) as EntradaPlan;
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }
  const fecha = /^\d{4}-\d{2}-\d{2}$/;
  if (!e?.nombre || !e?.meta || !fecha.test(e.fecha_inicio ?? "") || !fecha.test(e.fecha_entrega ?? "") || !e.personas?.length) {
    return NextResponse.json({ ok: false, error: "Faltan datos: nombre, meta, fechas (AAAA-MM-DD) y al menos una persona." }, { status: 400 });
  }
  if (e.personas.length > 10) return NextResponse.json({ ok: false, error: "Máximo 10 personas por proyecto." }, { status: 400 });

  try {
    const proyecto = await planearProyecto(e);
    return NextResponse.json({ ok: true, proyecto });
  } catch (err) {
    const status = err instanceof ErrorSI ? err.status : 500;
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status });
  }
}
