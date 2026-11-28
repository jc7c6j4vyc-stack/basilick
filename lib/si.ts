// La SI vive en el motor (motor/). Este archivo mantiene la firma que usa la ruta "Analizar ahora".
import type { AnalisisSI, DatosProyecto } from "./tipos";
import type { Senales } from "../motor/senales";
import { ejecutarMotor, ErrorSI, MODELO_SI } from "../motor/agente";
import { fuenteParaDatos } from "../motor/evidencia";

export { ErrorSI, MODELO_SI };

export async function analizarConSI(datos: DatosProyecto, senales: Senales): Promise<AnalisisSI> {
  const { analisis, evidencia_revisada, rondas } = await ejecutarMotor(datos, senales, fuenteParaDatos(datos));
  return { ...analisis, evidencia_revisada, rondas };
}
