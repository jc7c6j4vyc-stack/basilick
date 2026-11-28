#!/usr/bin/env bash
# Genera el repo demo "basilick-demo": la software factory Mezquite Software entrega a su cliente
# Ruta Norte Logística el sprint "Pagos y facturación del portal de clientes".
# Proyecto FICTICIO creado el 28-nov-2026 con fechas simuladas (GIT_AUTHOR_DATE / GIT_COMMITTER_DATE).
#
# Uso:   bash scripts/crear-demo.sh [carpeta_destino]      (por defecto ../basilick-demo)
# Luego: cd ../basilick-demo && git remote add origin <url> && git push -u origin --all
# Además regenera respaldo/ de este repo con los mismos datos (proyecto, reportes, actividad y diffs).
#
# Casos que deja preparados (§7 de CLAUDE.md):
#   - Incongruencia: Ana reporta 80% en t-pantalla-pagos; su último commit es del 24-nov y es de estilos del header.
#   - Bloqueo: la API de pagos de Luis (t-api-pagos) bloquea a Ana (t-integracion-pagos) y a Carla (t-errores-pago).
#   - Vencida: t-api-pagos venció el 26-nov.
#   - Va bien: Carla, commits casi diarios en carla/design-system.
#   - Riesgo de fase: f2 no llega al 4-dic (fecha comprometida con el cliente) a este ritmo.
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:-$RAIZ/../basilick-demo}"
rm -rf "$DEST"
mkdir -p "$DEST"
cd "$DEST"
git init -q -b main
git config core.autocrlf false

ANA=("Ana Torres" "ana@mezquite.example")
LUIS=("Luis Ramírez" "luis@mezquite.example")
CARLA=("Carla Méndez" "carla@mezquite.example")

# commit <nombre> <correo> <fecha ISO> <mensaje>
commit() {
  git add -A
  GIT_AUTHOR_DATE="$3" GIT_COMMITTER_DATE="$3" git -c user.name="$1" -c user.email="$2" commit -q -m "$4"
}
# escribir <archivo> <contenido> (agrega al final)
escribir() { mkdir -p "$(dirname "$1")"; printf '%s\n' "$2" >> "$1"; }

# ---------- main: arranque del sprint (16-nov) ----------
cp -r "$RAIZ/plantilla/." .
mkdir -p estado avisos reportes
touch estado/.gitkeep avisos/.gitkeep reportes/.gitkeep
cat > README.md <<'EOF'
# Mezquite Software · Portal de clientes de Ruta Norte

> **Proyecto ficticio** para la demo de [Basilick](https://github.com/jc7c6j4vyc-stack/basilick), creado el 28-nov-2026 con fechas simuladas.

Mezquite Software (software factory) entrega a su cliente Ruta Norte Logística el sprint **"Pagos y facturación del portal de clientes"**, con fecha comprometida el 4-dic.

Este es un **repositorio inteligente**: cada desarrollador trabaja con su SI; el repo corre su motor de SI en cada push y deja el análisis en `estado/` y los avisos en `avisos/`.
EOF
cat > package.json <<'EOF'
{ "name": "portal-ruta-norte", "private": true, "version": "0.4.0" }
EOF
escribir src/README.md "Portal de clientes: api/ (Luis, backend), web/ (Ana, frontend), ui/ (Carla, design system)."

escribir_proyecto() {
cat > proyecto.json <<EOF
{
  "proyecto": {
    "id": "portal-pagos-ruta-norte",
    "nombre": "Sprint: pagos y facturación del portal de clientes",
    "agencia": "Mezquite Software",
    "cliente": "Ruta Norte Logística",
    "meta": "Que los clientes de Ruta Norte paguen sus envíos y descarguen su factura desde el portal.",
    "fecha_inicio": "2026-11-16",
    "fecha_entrega": "2026-12-11"
  },
  "fases": [
    { "id": "f1", "nombre": "Diseño técnico", "fecha_limite": "2026-11-18", "compuerta": "El cliente aprueba el contrato de la API y los diseños de las pantallas." },
    { "id": "f2", "nombre": "Construcción", "fecha_limite": "2026-12-04", "compuerta": "Un cliente paga un envío y descarga su factura de punta a punta en staging (fecha comprometida con Ruta Norte)." },
    { "id": "f3", "nombre": "QA y entrega", "fecha_limite": "2026-12-11", "compuerta": "QA aprobado y release en producción del cliente." }
  ],
  "personas": [
    { "id": "ana", "nombre": "Ana Torres", "autor_git": "Ana Torres", "rol": "Frontend" },
    { "id": "luis", "nombre": "Luis Ramírez", "autor_git": "Luis Ramírez", "rol": "Backend" },
    { "id": "carla", "nombre": "Carla Méndez", "autor_git": "Carla Méndez", "rol": "UI y design system" }
  ],
  "tareas": [
    {
      "id": "t-diseno-ui",
      "titulo": "Diseño de pantallas de pagos aprobado por el cliente",
      "fase": "f1",
      "dueno": "carla",
      "fecha_limite": "2026-11-18",
      "estado": "$1",
      "avance": $2,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "carla/diseno-ui", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-contrato-api",
      "titulo": "Contrato de la API de pagos (OpenAPI)",
      "fase": "f1",
      "dueno": "luis",
      "fecha_limite": "2026-11-18",
      "estado": "$1",
      "avance": $2,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/contrato-api", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-api-pagos",
      "titulo": "API de pagos: cobros y facturas",
      "fase": "f2",
      "dueno": "luis",
      "fecha_limite": "2026-11-26",
      "estado": "$4",
      "avance": $5,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/api-pagos", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-pantalla-pagos",
      "titulo": "Pantalla de pagos del portal",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-11-30",
      "estado": "$4",
      "avance": $6,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "ana/pantalla-pagos", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-integracion-pagos",
      "titulo": "Conectar el formulario de pago con la API",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-12-02",
      "estado": "$7",
      "avance": $8,
      "bloqueada_por": $9,
      "nota_bloqueo": ${10},
      "evidencia": { "rama": "ana/integracion-pagos", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-design-system",
      "titulo": "Componentes del design system (tablas, formularios, estados)",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-11-29",
      "estado": "$4",
      "avance": ${11},
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "carla/design-system", "pr": null },
      "ultimo_reporte": "${12}"
    },
    {
      "id": "t-errores-pago",
      "titulo": "Pantallas de error y rechazo de pago",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-12-01",
      "estado": "$7",
      "avance": 0,
      "bloqueada_por": $9,
      "nota_bloqueo": ${13},
      "evidencia": { "rama": "carla/errores-pago", "pr": null },
      "ultimo_reporte": "${12}"
    },
    {
      "id": "t-qa-entrega",
      "titulo": "QA y release del sprint al cliente",
      "fase": "f3",
      "dueno": "luis",
      "fecha_limite": "2026-12-11",
      "estado": "pendiente",
      "avance": 0,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/qa-entrega", "pr": null },
      "ultimo_reporte": "$3"
    }
  ]
}
EOF
}

escribir_proyecto pendiente 0 2026-11-16 pendiente 0 0 pendiente 0 '[]' null 0 2026-11-16 null
commit "${LUIS[@]}" "2026-11-16T09:00:00-06:00" "arranca el sprint de pagos: plan, plantilla de repo inteligente y estructura"

# ---------- Fase 1: diseño técnico (16–18 nov) ----------
git checkout -q -b carla/diseno-ui main
escribir docs/diseno-pagos.md "# Pantallas de pagos
1. Lista de envíos por pagar.
2. Formulario de pago con tarjeta.
3. Confirmación y descarga de factura."
commit "${CARLA[@]}" "2026-11-16T16:20:00-06:00" "wireframes de las pantallas de pagos"
escribir docs/diseno-pagos.md "
Aprobado por Ruta Norte el 17-nov: agregar pago con transferencia (SPEI)."
commit "${CARLA[@]}" "2026-11-17T12:10:00-06:00" "diseño de pagos aprobado por el cliente"

git checkout -q -b luis/contrato-api main
escribir src/api/openapi.yaml "openapi: 3.1.0
info: { title: API de pagos Ruta Norte, version: 0.1.0 }
paths:
  /cobros: { post: { summary: Crear cobro de un envío } }"
commit "${LUIS[@]}" "2026-11-17T10:30:00-06:00" "contrato OpenAPI de cobros"
escribir src/api/openapi.yaml "  /facturas/{id}: { get: { summary: Descargar factura del cobro } }
  /cobros/{id}/estado: { get: { summary: Estado del cobro (pagado, rechazado, pendiente) } }"
commit "${LUIS[@]}" "2026-11-18T11:45:00-06:00" "contrato OpenAPI de facturas y estados de cobro"

# ---------- Fase 2: construcción (19–28 nov) ----------
git checkout -q -b luis/api-pagos main
escribir src/api/servidor.ts "// API de pagos del portal de Ruta Norte
import express from 'express';
export const app = express();"
commit "${LUIS[@]}" "2026-11-19T10:15:00-06:00" "estructura inicial de la API de pagos"
escribir src/api/servidor.ts "app.get('/cobros/:id/estado', async (req, res) => res.json(await estadoCobro(req.params.id)));"
commit "${LUIS[@]}" "2026-11-21T17:30:00-06:00" "endpoint GET /cobros/:id/estado"
escribir src/api/cobros.ts "export interface Cobro { id: string; envio: string; monto: number; estado: 'pendiente' | 'pagado' | 'rechazado'; }"
commit "${LUIS[@]}" "2026-11-23T12:40:00-06:00" "modelo de cobro"
escribir src/api/cobros.ts "// TODO: integrar pasarela y responder POST /cobros (falta) y códigos de error de rechazo
export function validarCobro(c: Partial<Cobro>) { if (!c.monto || c.monto <= 0) throw new Error('monto inválido'); }"
commit "${LUIS[@]}" "2026-11-25T18:10:00-06:00" "valida payload de cobro (sin terminar)"

git checkout -q -b ana/pantalla-pagos main
escribir src/web/pagos/PantallaPagos.tsx "export function PantallaPagos() { return <main><h1>Pagos pendientes</h1></main>; }"
commit "${ANA[@]}" "2026-11-19T11:05:00-06:00" "maqueta de la pantalla de pagos"
escribir src/web/pagos/ListaEnvios.tsx "export function ListaEnvios({ envios }) { return <ul>{envios.map(e => <li key={e.id}>{e.guia}</li>)}</ul>; }"
commit "${ANA[@]}" "2026-11-21T16:45:00-06:00" "lista de envíos por pagar"
escribir src/web/pagos/ListaEnvios.tsx "export const total = (envios) => envios.reduce((s, e) => s + e.monto, 0);"
commit "${ANA[@]}" "2026-11-22T13:20:00-06:00" "total a pagar en la lista de envíos"
escribir src/web/layout/header.css "header { background: #14324a; color: white; padding: 12px; }
header .logo { font-weight: 700; }"
commit "${ANA[@]}" "2026-11-24T17:45:00-06:00" "ajusta estilos del header"

git checkout -q -b ana/integracion-pagos main
escribir src/web/pagos/FormularioPago.tsx "export function FormularioPago() { return <button disabled>Pagar</button>; } // espera POST /cobros de la API"
commit "${ANA[@]}" "2026-11-23T16:20:00-06:00" "formulario de pago sin conectar (espera la API de pagos)"

git checkout -q -b carla/design-system main
ds() { escribir "src/ui/$2" "$3"; commit "${CARLA[@]}" "$1" "$4"; }
ds "2026-11-19T09:30:00-06:00" tokens.css ":root { --color-primario: #14324a; --radio: 8px; }" "tokens de color y espaciado del design system"
ds "2026-11-20T12:00:00-06:00" Boton.tsx "export const Boton = (p) => <button className='btn' {...p} />;" "componente Boton"
ds "2026-11-22T10:40:00-06:00" Campo.tsx "export const Campo = (p) => <input className='campo' {...p} />;" "componente Campo de formulario"
ds "2026-11-24T13:15:00-06:00" Tabla.tsx "export const Tabla = ({ filas }) => <table>{filas}</table>;" "componente Tabla"
ds "2026-11-25T11:20:00-06:00" Tabla.tsx "// ordenar por columna" "orden por columna en Tabla"
ds "2026-11-26T12:00:00-06:00" Estado.tsx "export const Estado = ({ tipo }) => <span className={'estado-' + tipo} />;" "componente Estado (pagado, rechazado, pendiente)"
ds "2026-11-27T13:40:00-06:00" Campo.tsx "// validación visual de errores" "validación visual en Campo"
ds "2026-11-28T10:15:00-06:00" Vacio.tsx "export const Vacio = () => <p>No hay envíos por pagar</p>;" "estado vacío del design system"

# ---------- Reportes en main (27–28 nov) ----------
git checkout -q main
#                estF1 avF1 ult        estF2       api pant estBloq   integ bloqueada_por          nota_integracion                                         ds  ult_carla  nota_errores
escribir_proyecto hecha 100 2026-11-27 en_progreso 50 80 bloqueada 10 '["t-api-pagos"]' '"Necesito el endpoint POST /cobros de Luis."' 75 2026-11-28 '"Necesito los códigos de error de rechazo de la API."'

cat > reportes/2026-11-27-luis.md <<'EOF'
---
persona: luis
fecha: 2026-11-27
tareas: [t-api-pagos]
---
## Lo que hice
- Validación del payload de cobro.
## Qué sigue
- Terminar POST /cobros y los códigos de error de rechazo.
## Bloqueos
- Ninguno.
EOF
cat > reportes/2026-11-27-ana.md <<'EOF'
---
persona: ana
fecha: 2026-11-27
tareas: [t-pantalla-pagos, t-integracion-pagos]
---
## Lo que hice
- Pantalla de pagos casi terminada: lista de envíos, totales y confirmación.
## Qué sigue
- Pulir detalles de la pantalla de pagos.
## Bloqueos
- t-integracion-pagos: necesito POST /cobros de Luis.
EOF
commit "${ANA[@]}" "2026-11-27T19:00:00-06:00" "reporta avance de ana y luis"

cat > reportes/2026-11-28-carla.md <<'EOF'
---
persona: carla
fecha: 2026-11-28
tareas: [t-design-system, t-errores-pago]
---
## Lo que hice
- Componente Estado, validación visual en Campo y estado vacío.
## Qué sigue
- Cerrar el design system mañana.
## Bloqueos
- t-errores-pago: necesito los códigos de error de rechazo de la API de Luis.
EOF
commit "${CARLA[@]}" "2026-11-28T11:00:00-06:00" "reporta avance de carla"

echo "Repo demo creado en $DEST"
git --no-pager log --all --oneline | wc -l | xargs echo "commits:"
git branch --format='  %(refname:short)'

# ---------- Regenera respaldo/ en este repo con los mismos datos ----------
R="$RAIZ/respaldo"
rm -rf "$R/reportes" "$R/diffs"
mkdir -p "$R/reportes" "$R/diffs"
cp proyecto.json "$R/proyecto.json"
cp reportes/*.md "$R/reportes/"
{
  echo '{'
  echo '  "generado": "2026-11-28T11:05:00-06:00",'
  echo '  "ramas": ['
  primera=1
  for rama in $(node -e 'const p=require(process.argv[1]);console.log([...new Set(p.tareas.map(t=>t.evidencia.rama))].join(" "))' "$DEST/proyecto.json"); do
    [ $primera -eq 1 ] || echo '    ,'
    primera=0
    if git rev-parse -q --verify "refs/heads/$rama" >/dev/null; then
      echo "    { \"rama\": \"$rama\", \"existe\": true, \"commits\": ["
      git --no-pager log "$rama" --date=iso-strict --format='      { "sha": "%h", "autor": "%an", "fecha": "%ad", "mensaje": "%s" },' --abbrev=7 | sed '$ s/,$//'
      echo '    ] }'
      for sha in $(git --no-pager log "$rama" --format='%h' --abbrev=7); do
        git --no-pager show "$sha" --date=iso-strict --format='commit %h%nAutor: %an%nFecha: %ad%n%n    %s%n' --stat --patch > "$R/diffs/$sha.patch"
      done
    else
      echo "    { \"rama\": \"$rama\", \"existe\": false, \"commits\": [] }"
    fi
  done
  echo '  ],'
  echo '  "prs": []'
  echo '}'
} > "$R/actividad.json"
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$R/actividad.json"
echo "respaldo/ regenerado en $R"
