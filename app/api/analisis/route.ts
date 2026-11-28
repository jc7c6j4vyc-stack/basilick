import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { cargarDatos } from "@/lib/datos";
import { calcularSenales } from "@/lib/senales";
import { analizarConSI, ErrorSI, MODELO_SI } from "@/lib/si";
import type { AnalisisSI } from "@/lib/tipos";

export const maxDuration = 300; // el motor investiga con varias rondas de herramientas
export const dynamic = "force-dynamic";

// Cuida el saldo: si los datos del repo no cambiaron, se devuelve el último análisis sin volver a llamar a la SI.
// Vive en la memoria de la instancia (se pierde si Vercel la recicla; en ese caso solo se recalcula).
const VIGENCIA_MS = 10 * 60 * 1000;
let ultimo: { clave: string; t: number; analisis: AnalisisSI; generado: string } | null = null;

export async function POST(req: Request) {
  const datos = await cargarDatos();
  const senales = calcularSenales(datos);
  const forzar = new URL(req.url).searchParams.get("forzar") === "1";
  const clave = createHash("sha256")
    .update(JSON.stringify({ p: datos.proyecto, r: datos.reportes, a: datos.actividad.ramas, prs: datos.actividad.prs, m: MODELO_SI }))
    .digest("hex");

  if (!forzar && ultimo && ultimo.clave === clave && Date.now() - ultimo.t < VIGENCIA_MS) {
    return NextResponse.json({
      ok: true,
      modelo: MODELO_SI,
      fuente: datos.fuente,
      generado: ultimo.generado,
      reutilizado: true,
      analisis: ultimo.analisis,
      senales,
    });
  }

  try {
    const analisis = await analizarConSI(datos, senales);
    const generado = new Date().toISOString();
    ultimo = { clave, t: Date.now(), analisis, generado };
    return NextResponse.json({ ok: true, modelo: MODELO_SI, fuente: datos.fuente, generado, analisis, senales });
  } catch (e) {
    const status = e instanceof ErrorSI ? e.status : 500;
    const mensaje = e instanceof ErrorSI ? e.message : `Error al llamar a la SI: ${(e as Error).message ?? "desconocido"}`;
    return NextResponse.json({ ok: false, error: mensaje, senales }, { status });
  }
}
