import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  api: {
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import { api } from "./api";
import { crearCategoriaApi, editarCategoriaApi, eliminarCategoriaApi, mensajeErrorCategoria } from "./categoriaApi";

describe("categoriaApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("crea una categoría normalizando los campos", async () => {
    api.post.mockResolvedValue({ data: { id: 8, nombre: "Pinturas", descripcion: "Interior" } });
    const creada = await crearCategoriaApi({ nombre: " Pinturas ", descripcion: " Interior " });
    expect(api.post).toHaveBeenCalledWith("/categorias", { nombre: "Pinturas", descripcion: "Interior" });
    expect(creada.id).toBe(8);
  });

  it("edita en la ruta identificada", async () => {
    api.put.mockResolvedValue({ data: { id: 8, nombre: "Pinturas" } });
    await editarCategoriaApi(8, { nombre: " Pinturas ", descripcion: "" });
    expect(api.put).toHaveBeenCalledWith("/categorias/8", { nombre: "Pinturas", descripcion: "" });
  });

  it("elimina enviando el identificador", async () => {
    api.delete.mockResolvedValue({});
    expect(await eliminarCategoriaApi(8)).toBe(true);
    expect(api.delete).toHaveBeenCalledWith("/categorias/8");
  });

  it("muestra el mensaje enviado por el backend", () => {
    const error = { response: { status: 409, data: { mensaje: "Categoría con productos asociados." } } };
    expect(mensajeErrorCategoria(error)).toContain("productos asociados");
  });
});
