export const mdReceta = (meals) => {
  // El dialog ya existe en el HTML: no se crea, solo se le cambia el contenido.
  const dialog = document.querySelector("#detalle");

  const detalleTitulo = dialog.querySelector(".detalle-titulo");
  detalleTitulo.textContent = meals.strMeal;
  const detalleImg = dialog.querySelector(".detalle-img");
  detalleImg.src = meals.strMealThumb;
  detalleImg.alt = meals.strMeal;
  const tag = dialog.querySelector(".tag");
  tag.textContent = meals.strCategory;
  const tagPais = dialog.querySelector(".tag-pais");
  tagPais.textContent = meals.strCountry;
  const instucciones = dialog.querySelector(".instrucciones");
  instucciones.textContent = meals.strInstructions;
  const detalleVideo = dialog.querySelector(".detalle-video");
  detalleVideo.href = meals.strYoutube;
  const ingredientes = dialog.querySelector(".ingredientes");

  const crearLi = (ingrediente, medida) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "ingrediente-medida";
    span.textContent = medida;
    li.append(span, " " + ingrediente);
    return li;
  };
  ingredientes.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    const ingrediente = meals[`strIngredient${i}`];
    const cantidad = meals[`strMeasure${i}`];
    if (ingrediente && ingrediente.trim() !== "") {
      ingredientes.appendChild(crearLi(ingrediente, cantidad));
    }
  }
};
