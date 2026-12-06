export const addCategorias = (categoria) => {
  const option = document.createElement("option");
  option.value = categoria;
  option.textContent = categoria;
  return option;
};

export const addMeals = (meals, categoria) => {
  const li = document.createElement("li");
  li.className = "receta";
  li.dataset.id = meals.idMeal;

  li.innerHTML = `
          <img class="receta-img" src="" alt="">
          <div class="receta-info">
            <div class="receta-tags">
              <span class="tag"></span>
              <span class="tag tag-pais"></span>
            </div>
            <h2 class="receta-nombre"></h2>
            <button type="button" class="receta-btn">Ver receta →</button>
          </div>
       
    `;
  const img = li.querySelector(".receta-img");
  img.src = meals.strMealThumb;
  img.alt = meals.strMeal;
  const tag = li.querySelector(".tag");
  tag.textContent = meals.strCategory || categoria;
  const tagPais = li.querySelector(".tag-pais");
  tagPais.textContent = meals.strCountry;
  const recetaNombre = li.querySelector(".receta-nombre");
  recetaNombre.textContent = meals.strMeal;
  return li;
};
