import { NextResponse } from "next/server";
import { cargarDatos } from "@/lib/datos";
import { calcularSenales } from "@/lib/senales";
import { analizarConSI, ErrorSI, MODELO_SI } from "@/lib/si";

export const maxDuration = 300; // el motor investiga con varias rondas de herramientas
export const dynamic = "force-dynamic";

export async function POST() {
  const datos = await cargarDatos();
  const senales = calcularSenales(datos);
  try {
    const analisis = await analizarConSI(datos, senales);
    return NextResponse.json({ ok: true, modelo: MODELO_SI, fuente: datos.fuente, generado: new Date().toISOString(), analisis, senales });
  } catch (e) {
    const status = e instanceof ErrorSI ? e.status : 500;
    const mensaje = e instanceof ErrorSI ? e.message : `Error al llamar a la SI: ${(e as Error).message ?? "desconocido"}`;
    return NextResponse.json({ ok: false, error: mensaje, senales }, { status });
  }
}
