"use client";

import dynamic from "next/dynamic";

// Solo en el cliente (ssr: false) y cargado aparte: no pesa en la primera carga del servidor.
// Mientras llega, se ve un orbe CSS con el mismo color.
function OrbeCSS({ color }: { color: string }) {
  return (
    <div className="grid h-full w-full place-items-center">
      <div
        className="h-1/2 w-1/2 animate-pulse rounded-full blur-[2px]"
        style={{ background: `radial-gradient(circle at 30% 30%, #fff8, ${color} 40%, transparent 72%)` }}
      />
    </div>
  );
}

const Orbe = dynamic(() => import("./OrbeSI"), { ssr: false });

export default function OrbeCliente({ color }: { color: string }) {
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0"><OrbeCSS color={color} /></div>
      <div className="absolute inset-0">
        <Orbe color={color} />
      </div>
    </div>
  );
}
