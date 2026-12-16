import { useEffect, useState } from "react";
import { Alert, Card, Col, Container, Form, Row, Spinner } from "react-bootstrap";
import EncabezadoPagina from "../../components/molecules/EncabezadoPagina";
import Boton from "../../components/atoms/Boton";
import { useAuth } from "../../context/AuthContext";
import { actualizarMiPerfilApi, mensajeErrorPerfil } from "../../services/perfilApi";
import { useTituloPagina } from "../../hooks/useTituloPagina";

function crearFormulario(usuario) {
    return {
        nombre: usuario?.nombre || "",
        apellido: usuario?.apellido || "",
        correo: usuario?.correo || "",
    };
}

export default function MiPerfil() {
    const { usuario, revalidarSesion } = useAuth();
    const [perfil, setPerfil] = useState(() => crearFormulario(usuario));
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    useTituloPagina("Mi perfil");

    useEffect(() => {
        setPerfil(crearFormulario(usuario));
    }, [usuario?.id, usuario?.nombre, usuario?.apellido, usuario?.correo]);

    function cambiarCampo(evento) {
        const { name, value } = evento.target;
        setPerfil((anterior) => ({ ...anterior, [name]: value }));
        setMensaje("");
        setError("");
    }

    async function guardarPerfil(evento) {
        evento.preventDefault();
        setGuardando(true);
        setMensaje("");
        setError("");

        try {
            await actualizarMiPerfilApi(usuario, perfil);
            await revalidarSesion();
            setMensaje("Tu perfil se actualizó correctamente.");
        } catch (e) {
            setError(mensajeErrorPerfil(e));
        } finally {
            setGuardando(false);
        }
    }

    return (
        <Container className="py-4">
            <EncabezadoPagina
                titulo="Mi perfil"
                descripcion="Consulta y actualiza tus datos personales de la cuenta."
            />

            <Row className="justify-content-center mt-3">
                <Col xs={12} lg={8} xl={7}>
                    <Card className="shadow-sm">
                        <Card.Body className="p-4">
                            <div className="mb-4">
                                <h2 className="h5 mb-1">Información personal</h2>
                                <p className="text-secondary small mb-0">
                                    Los cambios se guardan en tu cuenta.
                                </p>
                            </div>

                            {error && <Alert variant="danger">{error}</Alert>}
                            {mensaje && <Alert variant="success">{mensaje}</Alert>}

                            <Form onSubmit={guardarPerfil}>
                                <Row className="g-3">
                                    <Col xs={12} md={6}>
                                        <Form.Group controlId="perfilNombre">
                                            <Form.Label>Nombre</Form.Label>
                                            <Form.Control
                                                name="nombre"
                                                value={perfil.nombre}
                                                onChange={cambiarCampo}
                                                maxLength={100}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>

                                    <Col xs={12} md={6}>
                                        <Form.Group controlId="perfilApellido">
                                            <Form.Label>Apellido</Form.Label>
                                            <Form.Control
                                                name="apellido"
                                                value={perfil.apellido}
                                                onChange={cambiarCampo}
                                                maxLength={100}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>

                                    <Col xs={12}>
                                        <Form.Group controlId="perfilCorreo">
                                            <Form.Label>Correo electrónico</Form.Label>
                                            <Form.Control
                                                name="correo"
                                                type="email"
                                                value={perfil.correo}
                                                onChange={cambiarCampo}
                                                maxLength={150}
                                                required
                                            />
                                        </Form.Group>
                                    </Col>

                                    <Col xs={12}>
                                        <Form.Group controlId="perfilRol">
                                            <Form.Label>Tipo de cuenta</Form.Label>
                                            <Form.Control
                                                value={usuario?.rol || "No disponible"}
                                                readOnly
                                                plaintext={false}
                                            />
                                            <Form.Text className="text-secondary">
                                                El tipo de cuenta no se puede modificar desde el perfil.
                                            </Form.Text>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <div className="d-flex align-items-center gap-3 mt-4">
                                    <Boton
                                        tipo="submit"
                                        texto={guardando ? "Guardando..." : "Guardar cambios"}
                                        deshabilitado={guardando}
                                    />
                                    {guardando && (
                                        <span className="small text-secondary" role="status">
                                            <Spinner size="sm" className="me-2" />
                                            Actualizando perfil...
                                        </span>
                                    )}
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}
