import { api } from "./api";
import { validarCorreo } from "../utils/validaciones";

export function prepararDatosPerfil(datos) {
  const nombre = String(datos?.nombre ?? "").trim();
  const apellido = String(datos?.apellido ?? "").trim();
  const correo = String(datos?.correo ?? "").trim().toLowerCase();

  if (!nombre || !apellido || nombre.length > 100 || apellido.length > 100 ||
      nombre.includes("\0") || apellido.includes("\0")) {
    throw new Error("El nombre y el apellido deben tener entre 1 y 100 caracteres.");
  }
  if (correo.length > 150 || correo.includes("\0") || validarCorreo(correo)) {
    throw new Error("Ingresa un correo electrónico válido de máximo 150 caracteres.");
  }
  // No se envian rol, password ni id: el backend controla los permisos.
  return { nombre, apellido, correo };
}

export async function actualizarMiPerfilApi(usuario, datos) {
  const id = Number(usuario?.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("No hay una sesión autenticada válida.");
  }
  const { data } = await api.put(`/usuarios/${id}`, prepararDatosPerfil(datos));
  return data;
}

export function mensajeErrorPerfil(error) {
  if (error?.response?.status === 401) return "Tu sesión expiró. Inicia sesión nuevamente.";
  if (error?.response?.status === 403) return "No tienes permisos para modificar este perfil.";
  if (error?.response?.status === 409) return "Ese correo ya está registrado por otra cuenta.";
  return error?.response?.data?.mensaje || error?.response?.data?.detail ||
    error?.message || "No se pudo actualizar el perfil.";
}
