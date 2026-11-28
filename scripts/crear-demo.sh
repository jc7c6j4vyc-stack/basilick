#!/usr/bin/env bash
# Genera el repo demo "tiendita-demo": Agencia Nopal construye la app de pedidos de la Tiendita Doña Lupe.
# Proyecto FICTICIO creado el 28-nov-2026 con fechas simuladas (GIT_AUTHOR_DATE / GIT_COMMITTER_DATE).
#
# Uso:   bash scripts/crear-demo.sh [carpeta_destino]      (por defecto ../tiendita-demo)
# Luego: cd ../tiendita-demo && git remote add origin <url> && git push -u origin --all
# Además regenera respaldo/ de este repo con los mismos datos (proyecto, reportes, actividad y diffs).
#
# Casos que deja preparados (§7 de CLAUDE.md):
#   - Incongruencia: Ana reporta 80% en t-checkout; su último commit es del 24-nov y es de estilos del header.
#   - Bloqueo: la API de Luis (t-api-pedidos) bloquea a Ana (t-pago-ui) y a Carla (t-fotos).
#   - Vencida: t-api-pedidos venció el 26-nov.
#   - Va bien: Carla, commits casi diarios en carla/catalogo.
#   - Riesgo de fase: f2 no llega al 4-dic a este ritmo (10 días de historial para el Monte Carlo).
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:-$RAIZ/../tiendita-demo}"
rm -rf "$DEST"
mkdir -p "$DEST"
cd "$DEST"
git init -q -b main
git config core.autocrlf false

ANA=("Ana Torres" "ana@agencianopal.example")
LUIS=("Luis Ramírez" "luis@agencianopal.example")
CARLA=("Carla Méndez" "carla@agencianopal.example")

# commit <nombre> <correo> <fecha ISO> <mensaje>
commit() {
  git add -A
  GIT_AUTHOR_DATE="$3" GIT_COMMITTER_DATE="$3" git -c user.name="$1" -c user.email="$2" commit -q -m "$4"
}
# escribir <archivo> <contenido> (agrega al final)
escribir() { mkdir -p "$(dirname "$1")"; printf '%s\n' "$2" >> "$1"; }

# ---------- main: arranque del proyecto (16-nov) ----------
cp -r "$RAIZ/plantilla/." .
mkdir -p estado avisos reportes
touch estado/.gitkeep avisos/.gitkeep reportes/.gitkeep
cat > README.md <<'EOF'
# Tiendita Doña Lupe · app de pedidos

> **Proyecto ficticio** para la demo de [Basilick](https://github.com/jc7c6j4vyc-stack/basilick), creado el 28-nov-2026 con fechas simuladas.

Agencia Nopal construye la app para que los clientes del barrio pidan por web y la tienda vea los pedidos en una sola pantalla.

Este es un **repositorio inteligente**: cada integrante trabaja con su SI; el repo corre su motor de SI en cada push y deja el análisis en `estado/` y los avisos en `avisos/`.
EOF
cat > package.json <<'EOF'
{ "name": "tiendita-dona-lupe", "private": true, "version": "0.1.0" }
EOF
escribir src/README.md "Código de la app: api/ (Luis), web/ (Ana), catalogo/ (Carla)."

escribir_proyecto() {
cat > proyecto.json <<EOF
{
  "proyecto": {
    "id": "tiendita-dona-lupe",
    "nombre": "App de pedidos — Tiendita Doña Lupe",
    "agencia": "Agencia Nopal",
    "meta": "Que los clientes del barrio pidan por web y la tienda vea los pedidos en una sola pantalla.",
    "fecha_inicio": "2026-11-16",
    "fecha_entrega": "2026-12-11"
  },
  "fases": [
    { "id": "f1", "nombre": "Descubrimiento", "fecha_limite": "2026-11-18", "compuerta": "Doña Lupe aprueba el flujo de pedido y el modelo de datos." },
    { "id": "f2", "nombre": "Construcción", "fecha_limite": "2026-12-04", "compuerta": "Un cliente hace un pedido de punta a punta en pruebas." },
    { "id": "f3", "nombre": "Lanzamiento", "fecha_limite": "2026-12-11", "compuerta": "La tienda recibe pedidos reales 3 días sin incidentes." }
  ],
  "personas": [
    { "id": "ana", "nombre": "Ana Torres", "autor_git": "Ana Torres", "rol": "Frontend" },
    { "id": "luis", "nombre": "Luis Ramírez", "autor_git": "Luis Ramírez", "rol": "Backend" },
    { "id": "carla", "nombre": "Carla Méndez", "autor_git": "Carla Méndez", "rol": "Diseño y catálogo" }
  ],
  "tareas": [
    {
      "id": "t-flujo-pedido",
      "titulo": "Flujo de pedido aprobado por Doña Lupe",
      "fase": "f1",
      "dueno": "carla",
      "fecha_limite": "2026-11-18",
      "estado": "$1",
      "avance": $2,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "carla/flujo", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-modelo-datos",
      "titulo": "Modelo de datos de pedidos y productos",
      "fase": "f1",
      "dueno": "luis",
      "fecha_limite": "2026-11-18",
      "estado": "$1",
      "avance": $2,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/modelo", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-api-pedidos",
      "titulo": "API de pedidos",
      "fase": "f2",
      "dueno": "luis",
      "fecha_limite": "2026-11-26",
      "estado": "$4",
      "avance": $5,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/api-pedidos", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-checkout",
      "titulo": "Pantalla de carrito y checkout",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-11-30",
      "estado": "$4",
      "avance": $6,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "ana/checkout", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-pago-ui",
      "titulo": "Conectar el pago en la UI",
      "fase": "f2",
      "dueno": "ana",
      "fecha_limite": "2026-12-02",
      "estado": "$7",
      "avance": $8,
      "bloqueada_por": $9,
      "nota_bloqueo": ${10},
      "evidencia": { "rama": "ana/pago-ui", "pr": null },
      "ultimo_reporte": "$3"
    },
    {
      "id": "t-catalogo",
      "titulo": "Catálogo con precios y categorías",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-11-29",
      "estado": "$4",
      "avance": ${11},
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "carla/catalogo", "pr": null },
      "ultimo_reporte": "${12}"
    },
    {
      "id": "t-fotos",
      "titulo": "Subir fotos de productos",
      "fase": "f2",
      "dueno": "carla",
      "fecha_limite": "2026-12-01",
      "estado": "$7",
      "avance": 0,
      "bloqueada_por": $9,
      "nota_bloqueo": ${13},
      "evidencia": { "rama": "carla/fotos", "pr": null },
      "ultimo_reporte": "${12}"
    },
    {
      "id": "t-piloto",
      "titulo": "Piloto con pedidos reales en la tienda",
      "fase": "f3",
      "dueno": "luis",
      "fecha_limite": "2026-12-11",
      "estado": "pendiente",
      "avance": 0,
      "bloqueada_por": [],
      "nota_bloqueo": null,
      "evidencia": { "rama": "luis/piloto", "pr": null },
      "ultimo_reporte": "$3"
    }
  ]
}
EOF
}

escribir_proyecto pendiente 0 2026-11-16 pendiente 0 0 pendiente 0 '[]' null 0 2026-11-16 null
commit "${LUIS[@]}" "2026-11-16T09:00:00-06:00" "arranca el proyecto: plan, plantilla de repo inteligente y estructura"

# ---------- Fase 1 (16–18 nov) ----------
git checkout -q -b carla/flujo main
escribir docs/flujo-pedido.md "# Flujo de pedido
1. El cliente elige productos del catálogo.
2. Revisa su carrito y confirma.
3. Paga en línea o al recoger."
commit "${CARLA[@]}" "2026-11-16T16:20:00-06:00" "boceto del flujo de pedido"
escribir docs/flujo-pedido.md "
Aprobado por Doña Lupe el 17-nov: agregar opción de recoger en tienda."
commit "${CARLA[@]}" "2026-11-17T12:10:00-06:00" "flujo de pedido aprobado por Doña Lupe"

git checkout -q -b luis/modelo main
escribir src/api/modelo.sql "CREATE TABLE producto (id serial primary key, nombre text, precio numeric, categoria text);"
commit "${LUIS[@]}" "2026-11-17T10:30:00-06:00" "modelo de datos de productos"
escribir src/api/modelo.sql "CREATE TABLE pedido (id serial primary key, cliente text, total numeric, estado text, creado timestamptz);
CREATE TABLE pedido_item (pedido int references pedido(id), producto int references producto(id), cantidad int);"
commit "${LUIS[@]}" "2026-11-18T11:45:00-06:00" "modelo de datos de pedidos"

# ---------- Fase 2 (19–28 nov) ----------
git checkout -q -b luis/api-pedidos main
escribir src/api/servidor.js "// API de pedidos de la Tiendita
const rutas = {};
module.exports = rutas;"
commit "${LUIS[@]}" "2026-11-19T10:15:00-06:00" "estructura inicial de la API de pedidos"
escribir src/api/servidor.js "rutas['GET /productos'] = async () => db.query('select * from producto');"
commit "${LUIS[@]}" "2026-11-21T17:30:00-06:00" "endpoint GET /productos"
escribir src/api/pedidos.js "// Modelo de pedido
function nuevoPedido(cliente, items) { return { cliente, items, total: 0, estado: 'nuevo' }; }
module.exports = { nuevoPedido };"
commit "${LUIS[@]}" "2026-11-23T12:40:00-06:00" "agrega modelo de pedido"
escribir src/api/pedidos.js "// TODO: validar payload y crear pedido en la base (falta POST /pedidos)
function validar(payload) { if (!payload.items?.length) throw new Error('pedido vacío'); }"
commit "${LUIS[@]}" "2026-11-25T18:10:00-06:00" "valida payload de pedido (sin terminar)"

git checkout -q -b ana/checkout main
escribir src/web/checkout.html "<main id=\"checkout\"><h1>Tu pedido</h1></main>"
commit "${ANA[@]}" "2026-11-19T11:05:00-06:00" "maqueta del checkout"
escribir src/web/carrito.js "export function agregar(carrito, producto) { carrito.push(producto); return carrito; }"
commit "${ANA[@]}" "2026-11-21T16:45:00-06:00" "pantalla de carrito"
escribir src/web/carrito.js "export function total(carrito) { return carrito.reduce((s, p) => s + p.precio, 0); }"
commit "${ANA[@]}" "2026-11-22T13:20:00-06:00" "suma de totales en el carrito"
escribir src/web/header.css "header { background: #1f7a3a; color: white; padding: 12px; }
header .logo { font-weight: 700; }"
commit "${ANA[@]}" "2026-11-24T17:45:00-06:00" "ajusta estilos del header"

git checkout -q -b ana/pago-ui main
escribir src/web/pago.html "<button id=\"pagar\" disabled>Pagar</button> <!-- espera POST /pedidos de la API -->"
commit "${ANA[@]}" "2026-11-23T16:20:00-06:00" "botón de pago sin conectar (espera la API de pedidos)"

git checkout -q -b carla/catalogo main
cat_commit() { escribir src/catalogo/productos.json "$2"; commit "${CARLA[@]}" "$1" "$3"; }
cat_commit "2026-11-19T09:30:00-06:00" '{"categorias": []}' "estructura del catálogo"
cat_commit "2026-11-20T12:00:00-06:00" '{"producto": "Leche 1L", "precio": 28}' "primeros productos del catálogo"
cat_commit "2026-11-22T10:40:00-06:00" '{"producto": "Huevo 12 pzas", "precio": 45}' "agrega lácteos y huevo"
cat_commit "2026-11-24T13:15:00-06:00" '{"producto": "Tortillas 1kg", "precio": 24}' "agrega tortillería"
cat_commit "2026-11-25T11:20:00-06:00" '{"categoria": "Abarrotes"}' "agrega categorías al catálogo"
cat_commit "2026-11-26T12:00:00-06:00" '{"producto": "Frijol 1kg", "precio": 38}' "agrega abarrotes básicos"
cat_commit "2026-11-27T13:40:00-06:00" '{"precios": "revisados con Doña Lupe"}' "precios revisados con Doña Lupe"
cat_commit "2026-11-28T10:15:00-06:00" '{"buscador": true}' "buscador por categoría en el catálogo"

# ---------- Reportes en main (27–28 nov) ----------
git checkout -q main
#                estF1  avF1 ult        estF2       api chk estBloq    pago bloqueada_por        nota_pago                                       cat ult_carla  nota_fotos
escribir_proyecto hecha 100 2026-11-27 en_progreso 50 80 bloqueada 10 '["t-api-pedidos"]' '"Necesito el endpoint POST /pedidos."' 75 2026-11-28 '"Falta el endpoint de imágenes en la API."'

cat > reportes/2026-11-27-luis.md <<'EOF'
---
persona: luis
fecha: 2026-11-27
tareas: [t-api-pedidos]
---
## Lo que hice
- Validación del payload de pedido.
## Qué sigue
- Terminar POST /pedidos y el endpoint de imágenes.
## Bloqueos
- Ninguno.
EOF
cat > reportes/2026-11-27-ana.md <<'EOF'
---
persona: ana
fecha: 2026-11-27
tareas: [t-checkout, t-pago-ui]
---
## Lo que hice
- Checkout casi terminado: carrito, totales y confirmación.
## Qué sigue
- Pulir detalles del checkout.
## Bloqueos
- t-pago-ui: necesito POST /pedidos de Luis.
EOF
commit "${ANA[@]}" "2026-11-27T19:00:00-06:00" "reporta avance de ana y luis"

cat > reportes/2026-11-28-carla.md <<'EOF'
---
persona: carla
fecha: 2026-11-28
tareas: [t-catalogo, t-fotos]
---
## Lo que hice
- Buscador por categoría y precios revisados con Doña Lupe.
## Qué sigue
- Cerrar el catálogo mañana.
## Bloqueos
- t-fotos: falta el endpoint de imágenes en la API de Luis.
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
