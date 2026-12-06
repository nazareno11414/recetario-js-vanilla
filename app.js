import { recetaCocina } from "./funciones/fetchApi.js";
import { addCategorias, addMeals } from "./funciones/rellenarCategorias.js";
import { mdReceta } from "./funciones/modaReceta.js";
const selectCategoria = document.querySelector("#select-categoria");
const grilla = document.querySelector("#grilla");
const resumen = document.querySelector("#resumen");
const recetaAleatoria = document.querySelector("#btn-sorpresa");
const inputBusqueda = document.querySelector("#input-busqueda");
const form = document.querySelector("#form-filtros");
const cargando = document.querySelector("#cargando");
const error = document.querySelector("#error");
const btnCerrar = document.querySelector(".detalle-cerrar");
const dialog = document.querySelector("#detalle");
let recetas = [];
let categorias = [];

const obtenerCategorias = async () => {
  categorias = await recetaCocina(`categories.php`);
};
const insertarCategorias = async () => {
  await obtenerCategorias();
  categorias.categories.forEach((e) => {
    selectCategoria.appendChild(addCategorias(e.strCategory));
  });
};

const modResumen = () => {
  const cantidad = recetas.meals ? recetas.meals.length : 0;
  resumen.textContent = `${cantidad} recetas`;
};

const insertarRecetas = (receta, cantidad, valor = null) => {
  cargando.hidden = false;
  grilla.innerHTML = "";
  cargando.hidden = true;
  for (let i = 0; i < cantidad; i++) {
    grilla.appendChild(addMeals(receta[i], valor));
  }
  modResumen();
};

const mostrarRecetaModal = () => {
  dialog.showModal();
};

btnCerrar.addEventListener("click", () => {
  dialog.close();
});
async function cargarRecetas(endpoint, valor = null) {
  cargando.hidden = false;
  error.hidden = true;
  try {
    recetas = await recetaCocina(endpoint);
    insertarRecetas(recetas.meals, recetas.meals.length, valor);
  } catch (err) {
    grilla.innerHTML = "";
    error.hidden = false;
    error.textContent = err.message;
    recetas = { meals: [] };
  } finally {
    cargando.hidden = true;
    modResumen();
  }
}

const obtenerRecetaAleatoria = async () => {
  const recetaRandom = await recetaCocina(`random.php`);
  mdReceta(recetaRandom.meals[0]);

  mostrarRecetaModal();
};

recetaAleatoria.addEventListener("click", () => obtenerRecetaAleatoria());

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const palabra = inputBusqueda.value;
  cargarRecetas(`search.php?s=${palabra}`);
});

const selectFiltro = (valor) => {
  if (valor.trim().length != 0) {
    cargarRecetas(`filter.php?c=${valor}`, valor);

    return;
  }

  cargarRecetas(`search.php?s=`);
};

selectCategoria.addEventListener("change", () =>
  selectFiltro(selectCategoria.value),
);

async function recetaModal(endpoint) {
  try {
    const detalle = await recetaCocina(endpoint);
    mdReceta(detalle.meals[0]);
    mostrarRecetaModal();
  } catch (err) {
    error.hidden = false;
    error.textContent = err.message;
  }
}

grilla.addEventListener("click", async (evet) => {
  if (evet.target.closest(".receta-btn")) {
    const receta = evet.target.closest(".receta").dataset.id;
    recetaModal(`lookup.php?i=${receta}`);
  }
});

insertarCategorias();
cargarRecetas(`search.php?s=`);
