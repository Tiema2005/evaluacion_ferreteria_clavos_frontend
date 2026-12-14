import { useState } from "react";
import { Container, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import EncabezadoPagina from "../../components/molecules/EncabezadoPagina";
import Boton from "../../components/atoms/Boton";
import { useProductos } from "../../context/ProductosContext";
import { useTituloPagina } from "../../hooks/useTituloPagina";
import { crearCategoriaApi, editarCategoriaApi, eliminarCategoriaApi, mensajeErrorCategoria } from "../../services/categoriaApi";

const VACIA = { nombre: "", descripcion: "" };

export default function CategoriasAdmin() {
  const navigate = useNavigate();
  const { categorias, productosGestion, cargando, errorCarga, recargar } = useProductos();
  const [formulario, setFormulario] = useState(null);
  const [editando, setEditando] = useState(null);
  const [confirmando, setConfirmando] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  useTituloPagina("Categorías");

  function asociadas(id) {
    return productosGestion.filter((producto) => producto.idCategoria === id).length;
  }

  function nueva() {
    setFormulario({ ...VACIA });
    setEditando(null);
    setConfirmando(null);
    setError(""); setMensaje("");
  }

  function editar(categoria) {
    setFormulario({ nombre: categoria.nombre, descripcion: categoria.descripcion || "" });
    setEditando(categoria.id);
    setConfirmando(null);
    setError(""); setMensaje("");
  }

  async function guardar(e) {
    e.preventDefault();
    if (!formulario?.nombre.trim() || formulario.nombre.trim().length > 100 || formulario.descripcion.length > 500) {
      setError("El nombre debe tener entre 1 y 100 caracteres y la descripción, máximo 500.");
      return;
    }
    setProcesando(true); setError(""); setMensaje("");
    try {
      if (editando === null) {
        await crearCategoriaApi(formulario);
        setMensaje("Categoría creada correctamente en PostgreSQL.");
      } else {
        await editarCategoriaApi(editando, formulario);
        setMensaje("Categoría actualizada correctamente en PostgreSQL.");
      }
      await recargar();
      setFormulario(null); setEditando(null);
    } catch (err) {
      setError(mensajeErrorCategoria(err));
    } finally {
      setProcesando(false);
    }
  }

  async function eliminar() {
    if (!confirmando) return;
    setProcesando(true); setError(""); setMensaje("");
    try {
      await eliminarCategoriaApi(confirmando.id);
      await recargar();
      setMensaje("Categoría eliminada correctamente.");
      setConfirmando(null);
    } catch (err) {
      setError(mensajeErrorCategoria(err));
    } finally {
      setProcesando(false);
    }
  }

  return (
    <Container className="py-4">
      <EncabezadoPagina titulo="Gestión de categorías" descripcion="Administración del catálogo desde PostgreSQL, con permisos de administrador." />
      <div className="d-flex flex-wrap gap-2 mb-3">
        <Boton texto="Volver al panel" variante="secondary" onClick={() => navigate("/admin")} />
        <Boton texto="Nueva categoría" variante="primary" onClick={nueva} deshabilitado={procesando || cargando} />
      </div>
      {cargando && <p role="status">Cargando categorías...</p>}
      {errorCarga && <p role="alert" className="alert alert-danger">{errorCarga}</p>}
      {error && <p role="alert" className="alert alert-danger">{error}</p>}
      {mensaje && <p role="status" className="alert alert-success">{mensaje}</p>}
      {formulario && (
        <form onSubmit={guardar} className="card p-3 mb-4">
          <h2 className="h5">{editando === null ? "Agregar categoría" : "Editar categoría"}</h2>
          <label className="form-label" htmlFor="categoriaNombre">Nombre</label>
          <input id="categoriaNombre" className="form-control mb-2" required maxLength="100"
            value={formulario.nombre}
            onChange={(e) => setFormulario((actual) => ({ ...actual, nombre: e.target.value }))} />
          <label className="form-label" htmlFor="categoriaDescripcion">Descripción</label>
          <textarea id="categoriaDescripcion" className="form-control mb-3" rows="2" maxLength="500"
            value={formulario.descripcion}
            onChange={(e) => setFormulario((actual) => ({ ...actual, descripcion: e.target.value }))} />
          <div className="d-flex flex-wrap gap-2">
            <Boton texto={procesando ? "Guardando..." : "Guardar categoría"} variante="success" tipo="submit" deshabilitado={procesando} />
            <Boton texto="Cancelar" variante="secondary" onClick={() => { setFormulario(null); setEditando(null); }} deshabilitado={procesando} />
          </div>
        </form>
      )}
      {confirmando && (
        <div className="alert alert-warning" role="alert">
          ¿Eliminar la categoría <strong>{confirmando.nombre}</strong>? Esta acción solo es posible si no tiene productos asociados.
          <div className="d-flex gap-2 mt-2">
            <Boton texto="Confirmar eliminación" variante="danger" onClick={eliminar} deshabilitado={procesando} />
            <Boton texto="Cancelar" variante="secondary" onClick={() => setConfirmando(null)} deshabilitado={procesando} />
          </div>
        </div>
      )}
      <Table bordered striped responsive className="mt-3">
        <thead><tr><th>Categoría</th><th>Descripción</th><th>Productos asociados</th><th>Acciones</th></tr></thead>
        <tbody>
          {categorias.map((categoria) => (
            <tr key={categoria.id}>
              <td>{categoria.nombre}</td>
              <td>{categoria.descripcion || "—"}</td>
              <td>{asociadas(categoria.id)}</td>
              <td>
                <div className="d-flex gap-2 flex-wrap">
                  <Boton texto="Editar" variante="outline-primary" onClick={() => editar(categoria)} deshabilitado={procesando} />
                  <Boton texto="Eliminar" variante="outline-danger" onClick={() => { setConfirmando(categoria); setFormulario(null); }}
                    deshabilitado={procesando || asociadas(categoria.id) > 0} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      {!cargando && !errorCarga && categorias.length === 0 && <p>No hay categorías registradas.</p>}
      <p className="text-muted small">Las categorías con productos asociados, incluidos los inactivos, no pueden eliminarse.</p>
    </Container>
  );
}
