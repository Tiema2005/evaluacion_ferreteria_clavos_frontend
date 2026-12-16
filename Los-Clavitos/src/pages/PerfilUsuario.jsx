import { useEffect, useState } from "react";
import { Alert, Col, Container, Form, Row } from "react-bootstrap";
import EncabezadoPagina from "../components/molecules/EncabezadoPagina";
import Boton from "../components/atoms/Boton";
import { useAuth } from "../context/AuthContext";
import { actualizarMiPerfilApi, mensajeErrorPerfil } from "../services/perfilApi";
import { useTituloPagina } from "../hooks/useTituloPagina";

function crearFormulario(usuario) {
    return {
        nombre: usuario?.nombre || "",
        apellido: usuario?.apellido || "",
        correo: usuario?.correo || "",
    };
}

export default function PerfilUsuario() {
    const { usuario, revalidarSesion } = useAuth();
    const [perfil, setPerfil] = useState(() => crearFormulario(usuario));
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    useTituloPagina("Mi perfil");

    useEffect(() => {
        setPerfil(crearFormulario(usuario));
    }, [usuario?.id, usuario?.nombre, usuario?.apellido, usuario?.correo]);

    async function guardarPerfil(evento) {
        evento.preventDefault();
        setError("");
        setMensaje("");
        setGuardando(true);
        try {
            await actualizarMiPerfilApi(usuario, perfil);
            await revalidarSesion();
            setMensaje("Tu perfil se actualizó correctamente.");
        } catch (err) {
            setError(mensajeErrorPerfil(err));
        } finally {
            setGuardando(false);
        }
    }

    return (
        <Container className="py-4">
            <EncabezadoPagina
                titulo="Mi perfil"
                descripcion="Consulta y actualiza tus datos personales asociados a tu cuenta."
            />
            <div className="card">
                <div className="card-body p-4">
                    <p className="text-secondary">
                        Mantén tus datos de contacto actualizados para tus compras y solicitudes.
                    </p>
                    {error && <Alert variant="danger" role="alert">{error}</Alert>}
                    {mensaje && <Alert variant="success" role="status">{mensaje}</Alert>}
                    <Form onSubmit={guardarPerfil}>
                        <Row className="g-3">
                            <Col xs={12} md={6}>
                                <Form.Group controlId="miPerfilNombre">
                                    <Form.Label>Nombre</Form.Label>
                                    <Form.Control
                                        value={perfil.nombre}
                                        maxLength={100}
                                        onChange={(evento) => setPerfil((anterior) => ({ ...anterior, nombre: evento.target.value }))}
                                        autoComplete="given-name"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col xs={12} md={6}>
                                <Form.Group controlId="miPerfilApellido">
                                    <Form.Label>Apellido</Form.Label>
                                    <Form.Control
                                        value={perfil.apellido}
                                        maxLength={100}
                                        onChange={(evento) => setPerfil((anterior) => ({ ...anterior, apellido: evento.target.value }))}
                                        autoComplete="family-name"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col xs={12}>
                                <Form.Group controlId="miPerfilCorreo">
                                    <Form.Label>Correo electrónico</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={perfil.correo}
                                        maxLength={150}
                                        onChange={(evento) => setPerfil((anterior) => ({ ...anterior, correo: evento.target.value }))}
                                        autoComplete="email"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                            <Boton tipo="submit" texto={guardando ? "Guardando..." : "Guardar cambios"} deshabilitado={guardando} />
                            <span className="text-secondary small">Tipo de cuenta: {usuario?.rol || "No disponible"}</span>
                        </div>
                    </Form>
                </div>
            </div>
        </Container>
    );
}
