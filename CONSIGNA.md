# Práctica: Recetario

Como siempre: **el HTML y el CSS ya están, el JavaScript lo hacés vos.**

Es parecida en dificultad al explorador de personajes (`fetch`, cargando, errores, filtros), pero suma cosas nuevas: **un select que se llena desde la API**, **una ventana de detalle** que pide más datos, y **una respuesta "rara"** que te obliga a pensar.

## La API

Vas a usar **TheMealDB**: pública, sin registro (la clave de prueba `1` ya va en la URL).

Base: `https://www.themealdb.com/api/json/v1/1/`

| Endpoint | Qué devuelve |
| --- | --- |
| `categories.php` | Las categorías (Beef, Chicken, Dessert...) |
| `search.php?s=chicken` | Recetas cuyo nombre contiene "chicken", **completas** |
| `search.php?s=` | Con el texto vacío: un puñado de recetas para arrancar |
| `filter.php?c=Seafood` | Las recetas de una categoría, **resumidas** |
| `lookup.php?i=52772` | **Una** receta completa, por su id |
| `random.php` | Una receta al azar |

**Antes de codear**, abrí en el navegador `search.php?s=chicken` y `search.php?s=zzzz`, y compará. Vas a encontrar tres cosas importantes:

1. Las recetas vienen adentro de **`meals`**, y las categorías adentro de **`categories`**.
2. **Si no hay resultados, la API NO da 404.** Responde `200 OK` con `{ "meals": null }`. O sea, `response.ok` es `true`... y no hay nada. 🤔
3. Los ingredientes **no vienen en un array**: vienen como `strIngredient1`, `strIngredient2`... hasta `strIngredient20`, con sus medidas en `strMeasure1`... `strMeasure20`. Los que no se usan vienen vacíos (`""`) o en `null`.

## Antes de empezar
- **Live Server** (el script es `type="module"`).
- Borrá los **EJEMPLOS** de la grilla y del detalle cuando los generes con JS.
- **El estado en variables, la pantalla con `render()`.**
- Los textos de la API van con **`textContent`**, nunca con `innerHTML`.

---

## Nivel 1: categorías y primeras recetas (≈ 1 hora y media)

1. Estado:
   ```js
   let recetas = [];
   let categorias = [];
   ```
2. Una función que pida `categories.php` y **llene el `<select>`**: un `<option>` por categoría, creado con `createElement`. Su `value` y su texto son `strCategory`. La opción "Todas las categorías" ya está en el HTML; no la borres.
3. Una función `async` que pida `search.php?s=` y guarde las recetas en `recetas`.
4. `render()` dibuja cada receta en `#grilla`: imagen (`strMealThumb`), nombre (`strMeal`), categoría (`strCategory`) y país (`strArea`).
   - Guardá el id en el `<li>` con `li.dataset.id = receta.idMeal` (vas a necesitarlo en el nivel 4).
   - Ojo: algunas recetas traen `strArea` en `null`. En ese caso **no muestres** esa etiqueta.
5. `#resumen` muestra cuántas recetas hay: "25 recetas".

> **Pista:** las dos cosas (categorías y recetas) se piden al abrir la página. ¿Las pedís una después de la otra, o hay forma de pedir las dos a la vez? Investigá **`Promise.all`**.

✅ Al abrir la página, el select tiene 14 categorías y aparecen las recetas.

---

## Nivel 2: buscar, cargando y errores (≈ 1 hora)

1. Estado nuevo: `let busqueda = "";`.
2. En el `submit`: leés el input, lo guardás en `busqueda` y pedís `search.php?s=` + lo buscado. Usá **`URLSearchParams`**, como en el explorador.
3. Lo de siempre: `#cargando` visible mientras se espera, `try`/`catch`/`finally`, `response.ok` con `throw`.
4. **El caso nuevo:** si `meals` viene en `null`, no es un error de red, pero para el usuario sí es "No se encontraron recetas". Pensá **dónde** detectarlo para que termine en tu mismo `catch`.

> **Probá:** "chicken" (varias), "zzzz" (ninguna) y Offline en F12 → Network.

✅ "zzzz" muestra "No se encontraron recetas". Sin internet aparece el error. Nunca queda "Cargando..." colgado.

---

## Nivel 3: filtrar por categoría (≈ 1 hora)

1. Estado nuevo: `let categoria = "";`.
2. Si hay una categoría elegida, pedís `filter.php?c=` + la categoría.
3. **El problema:** `filter.php` devuelve recetas **resumidas**: `idMeal`, `strMeal` y `strMealThumb`, pero **no** trae `strCategory`, y `strArea` viene en `null`. Abrí `filter.php?c=Seafood` en el navegador y comparalo con `search.php?s=chicken`. Tu `render()` tiene que funcionar igual: si falta un dato, esa etiqueta no se muestra. (Lo que ya hiciste con `strArea` en el nivel 1 te sirve.)
4. **Y otro problema:** la API **no** deja buscar por nombre **y** filtrar por categoría en el mismo pedido. Decidí vos cómo combinarlos:
   - **Opción A:** si hay categoría, pedís la categoría y **después filtrás por nombre en tu JS** (`filter` + `includes`, sin importar mayúsculas);
   - **Opción B:** si hay nombre, pedís por nombre y filtrás por categoría en tu JS.

   Las dos funcionan. Elegí una y explicá en un comentario por qué.

✅ "Dessert" + "cake" muestra solo postres que tengan "cake" en el nombre. "Todas" + vacío vuelve al inicio.

---

## Nivel 4: el detalle de la receta (≈ 1 hora y media)

1. Al hacer clic en **"Ver receta"** de una tarjeta, abrís el `<dialog id="detalle">`.
   - Un solo `addEventListener` en `#grilla` (delegación) + `closest(".receta")` para saber en qué tarjeta fue. El id lo sacás de `dataset.id`.
2. Pedís **`lookup.php?i=`** + el id. (Aunque ya tengas algunos datos, en el nivel 3 te faltan los ingredientes. Pedir el detalle por id funciona siempre.)
3. Llenás el detalle: imagen, etiquetas, título, ingredientes, instrucciones (`strInstructions`) y el link de YouTube (`strYoutube`). **Si no hay video, el link no se muestra.**
4. **Los ingredientes:** recorré del 1 al 20 y armá un `<li>` por cada ingrediente que **no** esté vacío ni en `null`, con su medida.
   > **Pista:** a una propiedad se puede acceder con un texto armado: `receta["strIngredient" + i]`. Es lo mismo que `receta.strIngredient1` cuando `i` es 1.
5. Se abre con `dialog.showModal()` y se cierra con `dialog.close()`: con el botón ✕ y también con Escape (eso último el navegador ya lo hace solo).

✅ Cada receta abre su detalle con la lista de ingredientes correcta, sin renglones vacíos.

---

## Bonus (si te sobra tiempo)

- **🎲 Sorprendeme:** pedí `random.php` y abrí directamente el detalle de esa receta. Si armaste bien el nivel 4, reusás casi todo.
- **Favoritos:** un ❤️ en cada tarjeta que guarde el id en `localStorage`, y una opción "Solo favoritas".
- **Cerrar al tocar afuera:** que el detalle se cierre al hacer clic en el fondo oscuro. (Pista: compará `e.target` con el `dialog`.)

---

## Checklist final

- [ ] Los datos (`recetas`, `categorias`, `busqueda`, `categoria`) viven en variables, nunca se leen del DOM.
- [ ] Un solo `render()` para la grilla, y cada cambio termina llamándolo.
- [ ] El `try`/`catch`/`finally` está **una sola vez**, en la función que pide (lo que aprendiste en la v2 del explorador).
- [ ] Sin resultados, sin internet o con datos faltantes: se muestra algo claro, sin romper nada.
- [ ] Nunca queda "Cargando..." colgado.
- [ ] No quedan `console.log` sueltos.

## Lo nuevo que vas a aprender

`Promise.all`, llenar un `<select>` desde una API, una respuesta "vacía" que no es un error HTTP, endpoints que devuelven **datos de distinta forma**, combinar filtrado del servidor con filtrado local, acceso a propiedades con `[]`, y el elemento `<dialog>`.
