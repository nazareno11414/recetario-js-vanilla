export async function recetaCocina(endpoint) {
  const url = `https://www.themealdb.com/api/json/v1/1/${endpoint}`;
  const responde = await fetch(url);

  if (!responde.ok) {
    throw new Error("Error al conectar con el servidor");
  }
  const data = await responde.json();
  if (data.meals === null) {
    throw new Error("No se encontraron recetas");
  }

  return data;
}
