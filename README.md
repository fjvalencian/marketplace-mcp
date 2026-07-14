# Facebook Marketplace MCP Server

Servidor **MCP** (Model Context Protocol) que permite buscar en **Facebook Marketplace** desde Claude (Claude Code o Claude Desktop), hablando directamente con la API interna de Facebook. No abre un navegador: reutiliza tu sesión de Facebook ya iniciada en Chrome.

> Fork mejorado de [`jdcodes1/facebook-marketplace-mcp`](https://github.com/jdcodes1/facebook-marketplace-mcp). Ver [Novedades de este fork](#-novedades-de-este-fork).

---

## ⚠️ Léelo antes de instalar (transparencia y seguridad)

Este proyecto es de código abierto y queremos ser **100% transparentes** sobre lo que hace:

- 🍪 **Lee las cookies de tu sesión de Facebook desde Chrome.** Para hacerse pasar por ti ante Facebook, el servidor copia la base de datos de cookies de Chrome y la **descifra usando la clave guardada en el Llavero (Keychain) de macOS**. La primera vez, macOS te pedirá tu contraseña para autorizar ese acceso. Las cookies se usan solo en tu equipo, para hablar con `facebook.com`; **no se envían a ningún tercero**.
- 📜 **Automatizar Facebook viola sus Términos de Servicio.** Facebook puede pedir CAPTCHAs, limitar o **bloquear la cuenta** que uses.
- 🧑‍🔧 **Recomendación fuerte: usa una cuenta secundaria de Facebook, NO tu cuenta principal.** Crea una cuenta aparte (idealmente en un **perfil de Chrome distinto**) e inicia sesión ahí solo para esto. Así, si Facebook marca o bloquea la cuenta, no pierdes tu cuenta personal. Configura ese perfil con la variable `CHROME_PROFILE` (ver más abajo).
- 🐢 **Uso responsable.** El servidor se auto-limita a pocas solicitudes por minuto para no llamar la atención. No subas ese límite de forma agresiva.
- 🔍 **Solo lectura.** Busca y lee publicaciones; no publica, no envía mensajes, no modifica nada en tu cuenta.

Al usar este software aceptas estos riesgos bajo tu propia responsabilidad.

---

## 🧠 ¿Cómo funciona? (en simple)

1. **Toma tu sesión:** copia las cookies de Facebook desde Chrome y las descifra con la clave del Llavero de macOS.
2. **Consigue los tokens:** abre `facebook.com/marketplace/` (como una página normal) y extrae los tokens de seguridad (`fb_dtsg`, `lsd`, etc.) que Facebook exige.
3. **Habla el protocolo de Facebook:** hace las mismas llamadas `POST /api/graphql/` que hace el sitio web de Facebook, usando identificadores de consulta (`doc_id`) y tu sesión.
4. **Te devuelve resultados limpios:** título, precio, ubicación, vendedor, fecha, foto y enlace de cada publicación.

Es la misma idea que [pypush](https://github.com/JJTech0130/pypush) para iMessage: protocolo directo, sin navegador en tiempo de ejecución.

---

## ✅ Requisitos

- **macOS** (la extracción de cookies usa el Llavero de Apple).
- **Google Chrome** con una sesión de Facebook **iniciada** (idealmente una cuenta secundaria).
- **Node.js 20 o superior.** Verifica con `node --version`. Si no lo tienes, instálalo desde [nodejs.org](https://nodejs.org/) o con `brew install node`.

---

## 🐣 Guía paso a paso "para dummies"

> Sigue esto tal cual, línea por línea. No necesitas saber programar.

### 1) Abre la Terminal
En Spotlight (⌘ + Espacio) escribe **"Terminal"** y ábrela.

### 2) Descarga el proyecto
Copia y pega estos comandos, uno a uno, y presiona Enter después de cada uno:

```bash
git clone https://github.com/fjvalencian/marketplace-mcp.git
cd marketplace-mcp
npm install
npm run build
```

Si todo salió bien, se creó una carpeta `dist/` con el servidor compilado.

### 3) Averigua la ruta completa del proyecto
Ejecuta:

```bash
pwd
```

Copia lo que aparece (por ejemplo `/Users/tunombre/marketplace-mcp`). La ruta al servidor será eso **+ `/dist/index.js`**. La necesitarás en el paso siguiente.

### 4) Inicia sesión en Facebook (cuenta secundaria) en Chrome
Abre **Google Chrome** e inicia sesión en la cuenta de Facebook que vas a usar. Déjala con sesión abierta.

### 5) Conéctalo a Claude
Elige tu caso: **Claude Code** o **Claude Desktop** (más abajo). Reinicia la app después de configurar.

### 6) Pruébalo
Escríbele a Claude algo como:

> Busca un "BMW E30" en Santiago de Chile, entre 2 y 8 millones de pesos, ordenado por precio.

La **primera vez**, macOS mostrará una ventana pidiendo tu contraseña para acceder al Llavero ("Chrome Safe Storage"). Escríbela y dale **Permitir siempre**. ¡Listo!

---

## 🔌 Conectar con Claude Code

Ejecuta esto reemplazando la ruta por la tuya (paso 3):

```bash
claude mcp add facebook-marketplace --scope user -- node /RUTA/COMPLETA/marketplace-mcp/dist/index.js
```

Verifica que quedó conectado:

```bash
claude mcp list
```

Debe aparecer `facebook-marketplace ... ✔ Connected`. Reinicia Claude Code para que las herramientas estén disponibles.

---

## 🖥️ Conectar con Claude Desktop

1. Abre (o crea) el archivo de configuración de Claude Desktop en macOS:

   ```
   ~/Library/Application Support/Claude/claude_desktop_config.json
   ```

   Truco: en la Terminal puedes abrirlo con
   ```bash
   open -e ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```
   (Si el archivo no existe, créalo con ese mismo nombre y contenido.)

2. Pega esta configuración (reemplaza la **ruta** por la tuya del paso 3). Si ya tienes otros servidores en `mcpServers`, solo agrega el bloque `"facebook-marketplace"`:

   ```json
   {
     "mcpServers": {
       "facebook-marketplace": {
         "command": "node",
         "args": ["/RUTA/COMPLETA/marketplace-mcp/dist/index.js"],
         "env": {
           "CHROME_PROFILE": "Default"
         }
       }
     }
   }
   ```

3. Guarda el archivo y **cierra y vuelve a abrir Claude Desktop** por completo. El servidor aparecerá en el ícono de herramientas (🔌) del chat.

> 💡 Si usas una cuenta secundaria en otro perfil de Chrome, cambia `"Default"` por el nombre de la carpeta de ese perfil (ver [Perfiles de Chrome](#perfiles-de-chrome)).

---

## 🛠️ Herramientas disponibles

### `search_listings`
Busca publicaciones por texto, ubicación y filtros.

| Parámetro | Tipo | Requerido | Descripción |
|-----------|------|-----------|-------------|
| `query` | string | sí | Texto a buscar (ej: `"BMW E30"`) |
| `latitude` | number | sí | Latitud del centro de búsqueda |
| `longitude` | number | sí | Longitud del centro de búsqueda |
| `radius_km` | number | no | Radio en km (por defecto: 50) |
| `min_price` | number | no | Precio mínimo, en pesos/dólares (la unidad de la moneda) |
| `max_price` | number | no | Precio máximo, en pesos/dólares |
| `condition` | string[] | no | Estado: `new`, `used_like_new`, `used_good`, `used_fair` |
| `days_since_listed` | number | no | Solo publicaciones de los últimos N días |
| `sort_by` | string | no | `best_match` (def.), `price_asc`, `price_desc`, `date_desc` |
| `category` | string | no | ID de categoría |
| `cursor` | string | no | Cursor para traer la página siguiente (paginación) |
| `limit` | number | no | Máximo de resultados (por defecto: 20) |

> 💰 **Sobre los precios:** escribe `min_price`/`max_price` en la unidad normal de la moneda (ej. `2000000` para 2 millones de pesos). El servidor hace la conversión que Facebook espera internamente. Muchos vendedores ponen precios falsos ($0, $123, $12.345.678); esos aparecen marcados con **⚠️ precio dudoso**.

### `get_listing`
Devuelve el detalle completo de una publicación. Parámetro: `listing_id` (string).

### `search_location`
Convierte el nombre de una ciudad/comuna en coordenadas para usar en `search_listings`. Parámetro: `query` (ej: `"Santiago, Chile"`, `"Providencia"`).

### Monitores (seguimiento de búsquedas)
- `monitor_search` — guarda una búsqueda como monitor.
- `check_monitors` — revisa si hay publicaciones nuevas desde la última vez.
- `list_monitors` — lista los monitores guardados.
- `delete_monitor` — elimina un monitor.

---

## 💬 Ejemplos de uso (lenguaje natural en Claude)

- *"Busca un BMW E30 en Santiago de Chile, entre 2 y 8 millones, ordenado por precio."*
- *"Muéstrame Golf GTI en Providencia publicados en los últimos 7 días."*
- *"Crea un monitor llamado 'e30' para BMW E30 en Santiago y avísame de lo nuevo."*
- *"Dame el detalle de la publicación con id 1726115965212924."*

---

## ⚙️ Variables de entorno

| Variable | Por defecto | Descripción |
|----------|-------------|-------------|
| `CHROME_PROFILE` | `Default` | Nombre de la carpeta del perfil de Chrome del que se leen las cookies |
| `FB_MAX_RPM` | `3` | Máximo de solicitudes por minuto (sube con cuidado; más = más riesgo) |

### Perfiles de Chrome
Si tu cuenta secundaria está en otro perfil de Chrome, indica su carpeta en `CHROME_PROFILE`. Los perfiles se guardan en `~/Library/Application Support/Google/Chrome/`. El primero es `Default`; los siguientes son `Profile 1`, `Profile 2`, etc.

---

## 🔄 Cuando Facebook cambia sus `doc_id`

Facebook rota sus identificadores de consulta (`doc_id`) en cada despliegue. Si las búsquedas dejan de funcionar de golpe, recaptúralos:

```bash
npm install -D playwright
npx playwright install chromium
npm run capture-queries
```

Esto abre un navegador, navega por Marketplace y captura los IDs actuales. Actualiza los valores en `src/facebook/queries.ts` y vuelve a compilar con `npm run build`.

---

## 🚫 Limitaciones

- Solo **macOS** (por el descifrado con el Llavero).
- Requiere **Chrome con sesión de Facebook** activa.
- **Frágil:** los `doc_id` cambian cuando Facebook actualiza su sitio.
- **Con límite de tasa:** un uso agresivo puede gatillar CAPTCHAs o bloqueos.
- **Solo lectura:** no mensajea ni publica.

---

## ✨ Novedades de este fork

Mejoras respecto al proyecto original, todas verificadas con búsquedas reales:

- **🐛 Reintento de sesión arreglado.** Antes, la primera búsqueda tras expirar la sesión siempre fallaba (el código limpiaba la sesión pero no reintentaba). Ahora reinicializa y reintenta automáticamente.
- **💰 Filtro de precio correcto y configurable.** El factor de conversión de precios ahora es explícito y verificado para pesos chilenos (`price_scale`, por defecto 100).
- **📄 Paginación.** `search_listings` acepta un `cursor` y devuelve el cursor de la página siguiente.
- **🔎 Filtros y orden nuevos.** `condition`, `days_since_listed` y `sort_by` (por precio o fecha).
- **🧾 Resultados más ricos.** Ahora incluye fecha de publicación, foto, `id` para usar en `get_listing`, y marca los precios claramente falsos con ⚠️.
- **🚦 Rate limit configurable** por `FB_MAX_RPM`.
- **🛡️ Manejo de errores más honesto.** Distingue "sesión expirada" de otros errores en lugar de fallar en silencio.

---

## 🙏 Créditos

Basado en el excelente trabajo original de [**jdcodes1**](https://github.com/jdcodes1/facebook-marketplace-mcp). Este fork añade correcciones, filtros y documentación en español.

## 📄 Licencia

Uso educativo y personal. Respeta los Términos de Servicio de Facebook y las leyes aplicables. El autor y los contribuyentes no se hacen responsables del uso indebido ni de bloqueos de cuenta.
