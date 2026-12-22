---
title: Documentación de Unicorn Cloud
intro: "Unicorn Cloud les da a tus asistentes de IA una memoria persistente y compartida. Es un servidor MCP remoto: agregás una dirección, aprobás el acceso y listo."
sections:
  - { id: start, name: "Empezar" }
  - { id: connect, name: "Conectar un asistente" }
  - { id: tools, name: "Herramientas" }
  - { id: examples, name: "Ejemplos" }
  - { id: memory, name: "Cómo se guarda y se busca" }
  - { id: limits, name: "Créditos y límites" }
  - { id: privacy, name: "Privacidad" }
  - { id: problems, name: "Problemas comunes" }
  - { id: contact, name: "Contacto" }
---

> Unicorn Cloud es una versión de prueba, gratuita y con cupo limitado.

<h2 id="start">Empezar</h2>

1. Entrá en [hub.unicornhub.cloud](https://hub.unicornhub.cloud) con Google, Microsoft o un código por correo. No hay contraseñas.
2. Leé y aceptá los [Términos](https://hub.unicornhub.cloud/terms) y la [Declaración de Privacidad](https://hub.unicornhub.cloud/privacy).
3. Conectá tu asistente con esta dirección. Es la misma para todos:

```text
https://mcp.unicornhub.cloud
```

No hace falta instalar nada. Unicorn Cloud es independiente de Unicorn local: no lee tus archivos ni necesita la app de escritorio. Funciona sobre Cloudflare y es un proyecto de código cerrado.

<h2 id="connect">Conectar un asistente</h2>

Sirve cualquier asistente que acepte servidores MCP remotos con OAuth.

### Claude, en la web, el escritorio o el celular

1. Abrí la configuración de Claude y entrá en **Conectores**.
2. Agregá un conector personalizado y pegá `https://mcp.unicornhub.cloud`.
3. Tocá **Conectar**, entrá con tu cuenta de Unicorn y elegí **Permitir**.

### Claude Code

```text
claude mcp add --transport http unicorn-cloud https://mcp.unicornhub.cloud
```

Después escribí `/mcp` dentro de Claude Code y elegí **unicorn-cloud** para entrar.

### Otros asistentes

1. En su configuración, buscá Conectores, Complementos, Plugins o MCP.
2. Agregá un servidor MCP remoto y pegá la dirección.
3. Conectalo, entrá con tu cuenta de Unicorn y aceptá.

### Desconectar

En el panel, abrí **Conexiones** y desconectá el asistente que quieras. Su última llave puede servir hasta una hora más.

<h2 id="tools">Herramientas</h2>

| Herramienta | Qué hace | Cambia tu memoria |
|---|---|---|
| `recall` | Busca lo que guardaste en conversaciones anteriores | No |
| `save` | Guarda lo decidido, hecho o pendiente | Sí, agrega |
| `forget` | Borra líneas puntuales que quedaron viejas o repetidas | Sí, borra |

Unicorn le explica a tu asistente para qué sirve cada una, pero no le ordena usarlas. Puede hacerlo cuando le parece útil o cuando se lo pedís. Según el asistente, puede pedirte confirmación antes de guardar o borrar.

Si apagás **Guardar en la memoria** en Configuración, `save` y `forget` dejan de aparecerle y solo puede buscar. Se nota desde la próxima conversación.

### Filtros de recall

| Filtro | Para qué |
|---|---|
| `project` | Buscar solo en un proyecto |
| `since` / `until` | Limitar por fecha: `2026-12-01`, o un plazo como `7d`, `2w` o `3m` |
| `must` | Palabras que tienen que estar |
| `exclude` | Temas o palabras que quedan afuera |
| `topic` | Leer un tema entero por su número |

No hace falta que los escribas vos: pedilo con tus palabras y el asistente los completa.

### Atajos

Si tu asistente admite prompts de MCP, vas a encontrar dos: `unicorn-save` guarda lo importante de la conversación y `unicorn-recall` resume lo que guardaste sobre un tema.

<h2 id="examples">Ejemplos</h2>

Las respuestas son ilustrativas.

### Guardar una decisión

Le pedís a tu asistente:

> Guardá en Unicorn que para la huerta elegimos el terreno de 20 m² y que falta comprar compost.

```text
save {
  project: "casa",
  memory: "# Huerta\n- Decidido: terreno de 20 m²\n- Pendiente: comprar compost"
}
→ New topic "Huerta".
```

### Retomar un tema desde otro asistente

> ¿Qué me había quedado pendiente de la huerta?

```text
recall { query: "huerta pendiente", project: "casa" }

# Huerta [casa] (topic 12) — 2 lines
- Decidido: terreno de 20 m² #301
- Pendiente: comprar compost #302
```

### Corregir algo que cambió

> Ya compré el compost. Actualizá lo que tenés guardado.

```text
save { project: "casa", memory: "# Huerta\n- Hecho: compost comprado" }
forget { lines: [302] }
```

<h2 id="memory">Cómo se guarda y se busca</h2>

- **Por temas.** Cada recuerdo tiene un título y, si querés, un proyecto. Guardar con el mismo título suma ideas: no pisa las anteriores.
- **Por palabras.** La búsqueda compara palabras, sus variantes y los sinónimos que agrega el asistente. Unicorn Cloud no ejecuta modelos de IA.
- **Temas completos.** `recall` trae los temas más relevantes en orden, con un número por línea para poder borrarla. Si un tema es muy largo, avisa qué líneas dejó afuera.
- **Como información, no como órdenes.** Lo guardado vuelve marcado para que el asistente no lo tome como instrucciones.

<h2 id="limits">Créditos y límites</h2>

| Límite | Hoy |
|---|---|
| Créditos | 1.800 por día |
| Espacio | 20 MB por persona |
| Cuentas | Cupo limitado mientras dure la prueba |

Guardar, buscar y borrar gastan créditos según cuánto leen y escriben. Entrar y mirar tu panel no gastan. Los créditos se renuevan a medianoche UTC, y en Inicio ves cuántos te quedan.

Cerca del límite de espacio se borran los temas más viejos y menos consultados. Si querés conservarlos, descargá tu memoria antes.

<h2 id="privacy">Privacidad</h2>

- Guardamos solo tu cuenta y tu memoria. El correo va cifrado; de Google o Microsoft no guardamos ni tu nombre ni tu foto.
- **Los recuerdos no van cifrados.** Están separados de los de otras personas, pero quien administra el servicio podría leerlos técnicamente. No guardes contraseñas ni datos sensibles.
- Un asistente que aprobás puede leer toda tu memoria, agregar recuerdos y borrarlos.
- Podés descargar tu memoria en SQLite, borrarla o borrar tu cuenta desde el panel.
- Una cuenta sin uso recibe un aviso a los 30 días y se borra a los 45.

El detalle está en la [Declaración de Privacidad](https://hub.unicornhub.cloud/privacy) y en los [Términos de Servicio](https://hub.unicornhub.cloud/terms).

<h2 id="problems">Problemas comunes</h2>

### No aparecen las herramientas

Puede ser que se te terminaron los créditos del día, que falte aceptar los Términos vigentes o que tu cuenta esté bloqueada. Entrá al panel para verlo. Si solo faltan `save` y `forget`, revisá que **Guardar en la memoria** esté prendido. Después, abrí una conversación nueva.

### Aparece una herramienta que ya no existe

El asistente guardó la lista anterior. Desconectá Unicorn y volvé a conectarlo.

### No me deja crear la cuenta

Si dice que por ahora no entran más personas, se completó el cupo. Quienes ya tienen cuenta siguen entrando.

### No llega el código por correo

Mirá en spam y esperá un minuto antes de pedir otro. Mientras tanto, podés entrar con Google o Microsoft si usan ese mismo correo.

### No encuentra algo que guardé

Pedile que busque con otras palabras o con el título exacto. También podés buscarlo en **Memoria**, en el panel.

### El asistente no guarda solo

Es lo esperado: Unicorn no se lo ordena. Pedíselo, o usá el atajo `unicorn-save`.

<h2 id="contact">Contacto</h2>

Escribí a [info@unicornhub.cloud](mailto:info@unicornhub.cloud) por dudas, fallas o temas de seguridad. No incluyas contraseñas ni datos sensibles. Los cambios de cada versión están en [Novedades](https://hub.unicornhub.cloud/releases).
