export default function Tarjeta({
  titulo,
  tono = "slate",
  children,
}: {
  titulo: string;
  tono?: "rojo" | "ambar" | "verde" | "azul" | "slate";
  children: React.ReactNode;
}) {
  const borde = {
    rojo: "border-l-red-500",
    ambar: "border-l-amber-500",
    verde: "border-l-emerald-500",
    azul: "border-l-sky-500",
    slate: "border-l-slate-400",
  }[tono];
  return (
    <section className={`rounded-lg border border-slate-200 border-l-4 ${borde} bg-white p-4 shadow-sm`}>
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">{titulo}</h3>
      <div className="space-y-2 text-sm">{children}</div>
    </section>
  );
}
