---
title: Documentación de Unicorn
intro: "Tu agente puede buscar una definición en el código, una tabla en un documento o qué archivos suelen cambiar juntos. Todo corre en tu equipo."
sections:
  - { id: ranking, name: "Cómo se ordena una búsqueda" }
  - { id: code, name: "Buscar en código" }
  - { id: paths, name: "Explorar rutas" }
  - { id: documents, name: "Leer documentos" }
  - { id: relations, name: "Relaciones de archivos" }
  - { id: agent, name: "Integración con tu agente" }
  - { id: manager, name: "Unicorn Manager" }
---

Los ejemplos de esta página son ilustrativos.

<h2 id="ranking">Cómo se ordena una búsqueda</h2>

1. **Encontrar por palabras.** La búsqueda léxica reúne los fragmentos candidatos. BM25F les da más peso a los términos poco frecuentes y tiene en cuenta dónde aparecen. En una función, por ejemplo, una coincidencia en el nombre pesa más que en el cuerpo.
2. **Comparar por significado.** Para buscar por significado, Unicorn compara tu consulta con los mejores candidatos mediante embeddings locales. Un embedding representa un texto como un vector de números. La similitud coseno mide si dos vectores apuntan en direcciones parecidas, incluso cuando los textos usan palabras distintas.
3. **Combinar los resultados.** Reciprocal Rank Fusion (RRF) combina los puestos de cada fragmento en las listas léxica y semántica. Un pasaje bien situado en ambas gana prioridad. Unicorn entrega primero los fragmentos más relevantes que caben en el presupuesto de salida.

> Unicorn elige el modelo según el contenido de cada candidato. `blink-code-16M` compara fragmentos de código y `blink-multilingual-64M` compara prosa y documentos. Ambos corren en tu equipo; Unicorn no ejecuta ningún LLM generativo. Los modelos se descargan de la memoria cuando dejás de buscar.

<h2 id="code">Buscar en código</h2>

Con rg o grep, el patrón determina qué líneas coinciden. Si el agente agrega `--words` o `--weight`, Unicorn puede acortar la respuesta y mostrar las coincidencias dentro de su función. Si los extractos ocupan más que las líneas originales, devuelve las líneas ordenadas.

```text
unicorn rg timeout src/ --words "http client" --weight "src/net/"
```

### Buscar

El patrón timeout encuentra tanto el tiempo de espera de una petición HTTP como el de una consulta a la base de datos. Sin opciones de relevancia, Unicorn reordena las líneas hasta el límite de salida y puede añadir definiciones relacionadas y sugerencias de archivos.

```text
$ unicorn rg timeout src/
src/net/client.py:8:def fetch(url, timeout=30):
src/db.py:21:    db.connect(timeout=5)
…
```

### Priorizar

Con `--words "http client"`, el agente indica el tema. Dos o más palabras conceptuales permiten que Blink compare los resultados por significado. Con `--weight "src/net/"`, las coincidencias de esa carpeta ganan prioridad. El patrón sigue buscando en todo `src/`.

```text
--words "http client"
--weight "src/net/"

1   src/net/client.py
2   src/db.py
```

### Acortar

Si la búsqueda original ocupa 2000 tokens, con cualquiera de las dos opciones Unicorn asigna por defecto hasta 800 a los mejores resultados (40 %) y 400 al resto (20 %). Puede devolver menos si hay pocas coincidencias útiles.

```text
-- high relevance (2 of 84 matches in 12 files):
[1] src/net/client.py:8-9 fetch
8:def fetch(url, timeout=30):
9:    return http.get(url, timeout=timeout)
…
```

> Por defecto, Unicorn aplica los porcentajes cuando la salida supera los 600 tokens. El límite total se ajusta entre 600 y 5000 tokens. Podés cambiar estos valores en las opciones avanzadas de Unicorn Manager.

<h2 id="paths">Explorar rutas</h2>

Con find, fd, ls o tree, Unicorn ejecuta la herramienta elegida y ordena las rutas según tu consulta. Así el agente llega antes al archivo correcto sin abrir decenas de carpetas.

```text
unicorn find src/ --words "auth session"
```

### Listar

Unicorn respeta las opciones de la herramienta original y excluye carpetas de ruido como `.git` o `dist/` según tu configuración.

```text
src/auth/session.ts
src/auth/tokens.ts
src/ui/header.ts
…
```

### Ordenar

Las rutas que coinciden con `--words` o `--weight` suben primero, combinando coincidencias léxicas en nombres de archivo con significado local.

```text
1   src/auth/session.ts
2   src/auth/tokens.ts
```

### Leer directo

Una vez ubicado el archivo, el agente puede pedir solo un rango (`FILE:A-B`) o una definición puntual por nombre (`FILE#name`).

```text
$ unicorn cat src/auth/session.ts#refreshSession
export async function refreshSession(...) { … }
```

<h2 id="documents">Leer documentos</h2>

Unicorn convierte archivos de Office y LibreOffice a Markdown. Con cat, tu agente recibe el texto completo hasta el límite de salida, de 5000 tokens por defecto. Si agrega `--words`, puede leer solo los pasajes relevantes.

```text
unicorn cat rollout.docx --words "rollback criteria"
```

### Leer

Unicorn abre el archivo y reconoce su formato. También puede leer una ruta dentro de un archivo comprimido (`.zip`, `.7z`, `.tar.gz`) sin extraerlo.

```text
rollout.docx
backup.zip/docs/rollout.docx
```

### Convertir

Los títulos y las tablas pasan a una representación de texto que conserva su estructura.

```text
# Rollout
## Rollback criteria
| Signal | Threshold |
| Errors | > 5%      |
```

### Seleccionar

Con `--words`, los términos de la consulta guían la selección. El resultado conserva el texto y los números tal como figuran en el documento.

```text
## Rollback criteria
Roll back if errors exceed 5% for two minutes.
```

<h2 id="relations">Relaciones de archivos</h2>

Unicorn registra localmente qué archivos cambian juntos en Git y cuáles se abren o editan en un mismo período de trabajo. No usa LLM ni guarda texto de conversaciones: solo rutas relativas, puntajes y huellas de palabras.

```text
unicorn rg relations_mb crates/ --words "space limit"
```

### Aprender

Cada commit en Git y cada turno de trabajo suman peso a los pares de archivos tocados juntos. Los pares que dejan de usarse en un proyecto activo se olvidan de a poco.

```text
config/mod.rs  ↔  memory/store.rs
memory/store.rs ↔  memory/batch.rs
```

### Sugerir

Al buscar con rg o grep, Unicorn verifica vecinos que compartan términos con la consulta y sugiere hasta 3 rutas útiles al pie de la respuesta.

```text
-- often used with:
  crates/unicorn-core/src/memory/store.rs
```

### Evitar repeticiones

La memoria corta recuerda por 2 minutos qué archivos ya vio ese agente en el proyecto y los baja al final si vuelve a buscar enseguida.

```text
-- 2 files already shown 40 s ago, now last:
  config/mod.rs, memory/store.rs
```

> Las relaciones viven en `~/.unicorn/memory/relations.db` con un tope configurable (300 MB por defecto). Podés explorar, excluir proyectos o borrar relaciones desde Unicorn Manager.

<h2 id="agent">Integración con tu agente</h2>

> Unicorn no oculta automáticamente archivos `.env`, claves ni certificados. Los permisos siempre son los de tu agente.

Unicorn Manager instala una skill en cada cliente que elegís. Esta guía breve le indica al agente cuándo llamar a Unicorn. En los clientes compatibles, un hook adapta automáticamente las búsquedas y lecturas.

```text
unicorn rg timeout src/
```

### Al iniciar

En clientes compatibles, el hook `SessionStart` añade la guía al contexto inicial para que el agente conozca los comandos desde el primer turno.

```text
SessionStart
  → Put `unicorn` in front of the usual tools
```

### Con hook

Si el cliente permite adaptar una llamada antes de ejecutarla, el hook transforma una búsqueda común en unicorn y mantiene los permisos propios del agente.

```text
rg timeout src/
  → unicorn rg timeout src/
```

### Sin hook

En clientes con solo skill, el agente sigue las instrucciones de `SKILL.md` y llama directamente a unicorn cuando busca o lee archivos.

```text
$ unicorn cat src/config.ts#timeout
```

> Unicorn sigue siendo experimental. Cada cliente define sus propios eventos y el formato de sus respuestas, por lo que algunos comandos pueden comportarse distinto según el cliente o su versión.

<h2 id="manager">Unicorn Manager</h2>

Podés abrir Unicorn Manager rápido desde [npm](https://www.npmjs.com/package/@unicornhub/unicorn) con `npx @unicornhub/unicorn` (requiere Node.js) o bajar el instalador directo desde [GitHub Releases](https://github.com/quiro90/unicorn/releases). Si ya tenés una instalación desde GitHub, al abrirlo te ofrece actualizarla.

Unicorn Manager instala todo para tu usuario en `~/.unicorn` sin permisos de administrador. Desde ahí elegís agentes, revisás estadísticas locales y administrás las relaciones de archivos. También ajustás límites, actualizás o desinstalás. Una vez configurado, Unicorn funciona aunque cierres el Manager.

Solo se conecta a internet para bajar modelos o buscar actualizaciones.

```text
npx @unicornhub/unicorn
```

### Elegir

Elegís el idioma, los agentes y sus perfiles. Antes de instalar, el Manager muestra un resumen claro para confirmar.

```text
Claude Code · Codex · Gemini CLI
Antigravity · Cursor · OpenCode
```

### Instalar

Copia unicorn y `unicorn-manager` en `~/.unicorn/bin`, agrega la carpeta a tu PATH, instala la skill y registra el hook donde el cliente lo admite.

```text
~/.unicorn/bin/
  unicorn
  unicorn-manager
```

### Descargar modelos

Descarga los dos modelos locales Blink (\~318 MB en total) y verifica su integridad con SHA-256. No descarga LLMs generativos ni pide claves API.

```text
~/.unicorn/models/
  blink-code-16m
  blink-multilingual-64m
```
