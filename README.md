# Recetario: recetas de todo el mundo con JavaScript vanilla

Buscador de recetas hecho con **HTML, CSS y JavaScript puro** (sin frameworks ni librerías), consumiendo una **API pública real**: [TheMealDB](https://www.themealdb.com/api.php).

Es mi cuarto proyecto de práctica, después de [tienda-js-vanilla](https://github.com/nazareno11414/tienda-js-vanilla), [chat-ia-js-vanilla](https://github.com/nazareno11414/chat-ia-js-vanilla) y [explorador-personajes-js-vanilla](https://github.com/nazareno11414/explorador-personajes-js-vanilla). Esta vez el desafío fue trabajar con una API "rara": respuestas vacías que no son errores, datos que cambian de forma según el endpoint e ingredientes que no vienen en un array.

![Inicio](capturas/01-inicio.png)

## Cómo se hizo

| Parte | Quién lo hizo |
| --- | --- |
| **HTML** | Generado con IA (Claude), como base para practicar |
| **CSS** | Generado con IA (Claude) |
| **Consigna por niveles** ([CONSIGNA.md](CONSIGNA.md)) | Generada con IA (Claude) |
| **JavaScript** | **Escrito por mí** |

Como en los proyectos anteriores, le pedí a la IA solo la estructura y los estilos para concentrarme en JavaScript. Usé a Claude como **tutor y revisor**: yo escribía el código, le pedía que lo revisara, me explicaba los errores y los conceptos, y yo los corregía. La única excepción: le pedí que pasara el `<dialog>` del detalle al HTML y que adaptara el principio de `mdReceta()` para que use ese dialog en vez de crear uno nuevo. El resto del cambio lo hice yo.

## Funcionalidades

- Al abrir, carga las categorías en el select y un primer grupo de recetas; los dos pedidos salen a la vez.
- **Búsqueda por nombre** y **filtro por categoría**, los dos resueltos por la API.
- **Detalle de cada receta** en un `<dialog>`: imagen, categoría, país, ingredientes con sus medidas, preparación y video.
- **🎲 Sorprendeme**: abre una receta al azar.
- "Cargando..." mientras se espera y mensajes de error claros ("No se encontraron recetas", "Error al conectar con el servidor").
- Diseño adaptado a celular.

| Detalle de una receta | Filtro por categoría |
| --- | --- |
| ![Detalle](capturas/02-detalle.png) | ![Categoría](capturas/03-categoria.png) |

| Cargando | Sin resultados |
| --- | --- |
| ![Cargando](capturas/04-cargando.png) | ![Error](capturas/05-error.png) |

<p align="center"><img src="capturas/06-celular.png" alt="Celular" width="300"></p>

## Las trampas de la API (y cómo las resolví)

**1. "Sin resultados" no es un error HTTP.** Si buscás algo que no existe, la API responde `200 OK` con `{ "meals": null }`, así que `response.ok` no alcanza. `fetchApi.js` revisa las dos cosas y en los dos casos hace `throw`, con un mensaje pensado para el usuario. Comparo con `=== null` a propósito: `categories.php` no tiene `meals`, y no quiero que eso cuente como error.

![fetch](capturas/07-codigo-fetch.png)

**2. Los errores se manejan en un solo lugar.** `cargarRecetas()` es la única función que pide recetas para la grilla: muestra el cargando, dibuja si sale bien y, si algo falla, deja todo en vacío y muestra el error.

![cargarRecetas](capturas/08-codigo-cargar.png)

**3. Los ingredientes no vienen en un array.** Vienen como `strIngredient1` … `strIngredient20`, muchos vacíos o en `null`. Los recorro accediendo a la propiedad con un texto armado (`meals[\`strIngredient${i}\`]`), y creo cada renglón con `createElement` y `append`, sin `innerHTML`, para que los textos de la API no puedan inyectar HTML.

![Ingredientes](capturas/09-codigo-ingredientes.png)

**4. Cada endpoint devuelve los datos con distinta forma.** `filter.php` (por categoría) trae recetas **resumidas**, sin ingredientes ni categoría. Para las tarjetas alcanza: la categoría ya la sé, porque es la que se eligió. Y el detalle completo se pide recién al abrir una receta, con `lookup.php?i=` + el id. Así la lista hace **un solo pedido** y no uno por receta.

![Categoría](capturas/11-codigo-categoria.png)

![Detalle](capturas/10-codigo-detalle.png)

## Lo que aprendí

- `fetch` + `response.ok` no alcanza: una API puede responder "bien" sin datos.
- Un `try`/`catch` que solo hace `console.log` **se come** el error: el archivo que hace el `fetch` tiene que **tirar** errores, y los atrapa quien puede mostrarlos.
- `addEventListener("click", dialog.close())` ejecuta `close()` en el momento: hay que pasar una función, `() => dialog.close()`.
- Crear un `<dialog>` nuevo en cada apertura deja copias con el mismo id (cerrar con Escape no las borra). Es mejor **uno solo fijo**, al que se le cambia el contenido.
- `textContent` no interpreta HTML: para mezclar estructura y datos se crean los elementos y se usa `append`.
- Para listas se pide lo mínimo, y el detalle completo solo del elemento que se abre.

## Pendiente

- Combinar búsqueda por nombre y categoría a la vez (la API no lo permite en un solo pedido: habría que filtrar en el JS).
- Ocultar el botón de YouTube y las etiquetas cuando la receta no tiene esos datos.
- Pasar "Sorprendeme" por la misma función con `try`/`catch` que usa el detalle.

## Estructura

```
recetario/
├── index.html                  # estructura (IA)
├── style.css                   # estilos (IA)
├── CONSIGNA.md                 # ejercicio por niveles (IA)
├── app.js                      # estado, eventos, carga y detalle (mío)
└── funciones/                  # (mío)
    ├── fetchApi.js             # recetaCocina(): fetch + errores
    ├── rellenarCategorias.js   # <option> de categorías y tarjetas de recetas
    └── modaReceta.js           # rellena el detalle de una receta
```

## Cómo verlo

El script es un módulo (`type="module"`), así que hay que abrirlo con un servidor local, por ejemplo **Live Server** en VS Code. No necesita clave ni instalación.
