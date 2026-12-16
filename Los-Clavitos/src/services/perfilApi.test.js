import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({ api: { put: vi.fn() } }));
import { api } from "./api";
import { actualizarMiPerfilApi, prepararDatosPerfil, mensajeErrorPerfil } from "./perfilApi";

describe("perfilApi (perfil administrativo real)", () => {
  beforeEach(() => vi.resetAllMocks());

  it("edita la propia cuenta por API sin enviar rol ni contraseñas", async () => {
    api.put.mockResolvedValue({ data: { id: 14, nombre: "Felipe", apellido: "Escobar", correo: "felipe@example.com", rol: "ADMINISTRADOR" } });
    const respuesta = await actualizarMiPerfilApi({ id: 14, rol: "ADMINISTRADOR" }, {
      nombre: " Felipe ", apellido: " Escobar ", correo: " FELIPE@EXAMPLE.COM ", rol: "CLIENTE", password: "no-enviar",
    });
    expect(api.put).toHaveBeenCalledWith("/usuarios/14", {
      nombre: "Felipe", apellido: "Escobar", correo: "felipe@example.com",
    });
    expect(respuesta.rol).toBe("ADMINISTRADOR");
  });

  it("rechaza nombres, apellidos y correos inválidos", () => {
    expect(() => prepararDatosPerfil({ nombre: " ", apellido: "Prueba", correo: "a@example.com" })).toThrow();
    expect(() => prepararDatosPerfil({ nombre: "Prueba", apellido: "", correo: "a@example.com" })).toThrow();
    expect(() => prepararDatosPerfil({ nombre: "Prueba", apellido: "Apellido", correo: "sin-arroba" })).toThrow();
    expect(() => prepararDatosPerfil({ nombre: "x".repeat(101), apellido: "Apellido", correo: "a@example.com" })).toThrow();
    expect(api.put).not.toHaveBeenCalled();
  });

  it("rechaza una sesión sin ID de usuario válido", async () => {
    await expect(actualizarMiPerfilApi(null, { nombre: "A", apellido: "B", correo: "a@example.com" })).rejects.toThrow(/sesión/);
    expect(api.put).not.toHaveBeenCalled();
  });

  it("muestra errores de autenticación, permisos, duplicados y validaciones", () => {
    expect(mensajeErrorPerfil({ response: { status: 401 } })).toMatch(/expiró/);
    expect(mensajeErrorPerfil({ response: { status: 403 } })).toMatch(/permisos/);
    expect(mensajeErrorPerfil({ response: { status: 409 } })).toMatch(/registrado/);
    expect(mensajeErrorPerfil({ response: { status: 400, data: { mensaje: "Datos inválidos" } } })).toBe("Datos inválidos");
  });
});
