import { api } from "./api";

function validarCategoria(data) {
  return {
    nombre: String(data.nombre ?? "").trim(),
    descripcion: String(data.descripcion ?? "").trim(),
  };
}

export function mensajeErrorCategoria(error) {
  const detalle = error?.response?.data;
  return detalle?.mensaje || detalle?.detail || detalle?.message ||
    error?.message || "No fue posible realizar la operación.";
}

export async function crearCategoriaApi(datos) {
  const { data } = await api.post("/categorias", validarCategoria(datos));
  return data;
}

export async function editarCategoriaApi(id, datos) {
  const { data } = await api.put(`/categorias/${id}`, validarCategoria(datos));
  return data;
}

export async function eliminarCategoriaApi(id) {
  await api.delete(`/categorias/${id}`);
  return true;
}
