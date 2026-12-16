# Ferretería Los Maestros — Frontend React · Entrega EFT

**Asignatura:** DSY1104 · Desarrollo Fullstack II · 2026  
**Sección:** 006D  
**Equipo:** N.º 4  
**Caso:** Ferretería Los Maestros  
**Integrantes:** Emanuel Toledo y Felipe Escobar  
**Tecnologías:** React, Vite, Axios, React Router y Bootstrap.  
**Rama de entrega:** `feature/eft-desarrollo`

## Repositorios

- [Frontend](https://github.com/Tiema2005/evaluacion_ferreteria_clavos_frontend)
- [Backend](https://github.com/Tiema2005/evaluacion_ferreteria_clavos_backend)

## Documentación y presentación EFT

A continuación, se encuentran los materiales correspondientes a la entrega final del proyecto Ferretería Los Maestros.

- **Documentación del proyecto:** (https://drive.google.com/drive/folders/14-QRZaKS8hhgPjAJwBnJgjd50sADbVu-?usp=drive_link)
- **Video de presentación EFT:** (https://drive.google.com/file/d/1SwBTvU01itc9byH24-FV85J_OXbo8vN4/view?usp=drive_link)

Los materiales están disponibles para su revisión por parte del docente. Ambos enlaces cuentan con permisos de acceso de lectura para cualquier persona que disponga del enlace.

## Descripción del proyecto

Ferretería Los Maestros es una aplicación web desarrollada para gestionar las principales operaciones de una ferretería, incluyendo consulta de productos, compras, usuarios, inventario y pedidos.

El frontend está desarrollado con React y Vite, y se comunica mediante Axios con una API REST construida con Java y Spring Boot. La información del sistema se almacena en PostgreSQL.

El sistema contempla diferentes roles de usuario, con acceso a funcionalidades según sus permisos.

| Rol | Funcionalidades principales |
|---|---|
| CLIENTE | Registro, inicio de sesión, catálogo, carrito, compra, historial personal y perfil de usuario |
| CONTRATISTA | Compra, historial y consulta de cuenta corriente |
| VENDEDOR | Inventario, ajustes de stock y gestión de estados de pedidos |
| ADMINISTRADOR | Gestión de usuarios, catálogo, inventario, pedidos, reportes y cuenta corriente |

## Funcionalidades principales

### Catálogo y productos

- Visualización de productos disponibles.
- Consulta del detalle de productos.
- Consulta de categorías.
- Integración con el backend para obtener información actualizada.

### Carrito y pedidos

- Agregar productos al carrito.
- Revisar cantidades y valores.
- Confirmar pedidos.
- Consultar el historial de pedidos.
- Consultar el detalle de una compra.
- Control de stock realizado por el backend.

### Usuarios y perfiles

- Registro e inicio de sesión.
- Autenticación mediante JWT.
- Acceso diferenciado según el rol.
- Administración de usuarios.
- Sección de perfil de usuario en `/mi-perfil`, que permite consultar los datos de la cuenta, como nombre, apellido, correo electrónico y tipo de cuenta.

### Inventario y administración

- Gestión de productos y categorías.
- Consulta y modificación de stock según permisos.
- Gestión de estados de pedidos.
- Panel de administración.
- Visualización de reportes.

### Cuenta corriente

- Consulta de cuenta corriente para contratistas.
- Panel administrativo para gestionar cuentas corrientes.
- Funcionalidad adicional probada en ambiente aislado.

## Rutas principales

| Dirección | Acceso |
|---|---|
| `/login`, `/registro` | Público |
| `/catalogo`, `/producto/:codigo` | Público |
| `/carrito` | Público |
| `/confirmar-pedido` | CLIENTE / CONTRATISTA |
| `/historial`, `/pedido/:numero` | Usuario autenticado; filtrado por servidor |
| `/mi-perfil` | Usuario autenticado |
| `/inventario`, `/pedidos` | VENDEDOR / ADMINISTRADOR |
| `/admin/usuarios`, `/administracion`, `/admin/pedidos` | ADMINISTRADOR |
| `/mi-cuenta` | CONTRATISTA |
| `/admin/cuentas-corrientes` | ADMINISTRADOR |

## Arquitectura e integración

```text
React + Vite
     |
     | React Router
     v
Componentes y páginas
     |
     | Contexto de autenticación y servicios Axios
     v
API REST /api/v1
     |
     v
Spring Boot + Spring Security
     |
     | JDBC / JdbcTemplate
     v
PostgreSQL AWS RDS
```

El frontend utiliza Axios para realizar solicitudes HTTP hacia el backend. La API procesa las solicitudes, aplica las reglas de negocio y consulta o modifica la información almacenada en PostgreSQL.

El carrito mantiene su estado en el navegador, mientras que el registro de pedidos y el control de stock se realizan en el servidor.

## Autenticación y manejo de sesión

- `src/services/authService.js` utiliza `sessionStorage` con la clave `ferreteria_sesion`, guardando `token`, `usuario` y `expiraEn`.
- El JWT tiene una vigencia de 3600 segundos (una hora).
- La recarga de la misma pestaña conserva la sesión mientras el token no haya expirado.
- `src/context/AuthContext.jsx` utiliza `GET /api/v1/auth/me` para revalidar el estado activo y el rol del usuario.
- `src/services/api.js` agrega el encabezado `Authorization: Bearer ...` mediante Axios.
- Las rutas protegidas se controlan mediante `src/components/guards/RutaProtegida.jsx`.
- El backend vuelve a verificar los permisos, por lo que la seguridad no depende solamente de la interfaz.

**Consideración de seguridad:** `sessionStorage` permite conservar la sesión durante la navegación en la misma pestaña, pero un token almacenado de esta forma puede ser leído por JavaScript si existe una vulnerabilidad XSS. Para un entorno productivo se deben mantener HTTPS y controles adicionales de seguridad.

## Desarrollo local

Requisitos generales:

- Node.js y npm.
- Acceso al backend.
- Variables de entorno correspondientes al ambiente de trabajo.

Ejecutar desde la carpeta del proyecto:

```powershell
cd Los-Clavitos
npm ci

$env:VITE_API_URL='/api/v1'

npm run dev -- --host localhost --port 5173
```

`Los-Clavitos/vite.config.js` redirige `/api` hacia `http://127.0.0.1:8081` por defecto.

Para trabajar contra la base de pruebas RDS, mantener activo el túnel SSH y el servicio backend aislado. No utilizar la base principal para pruebas de compras.

### Compilación y pruebas

```powershell
npm run build
npm run test:run
npm run lint
```

El equipo reportó compilación Vite y 46 pruebas Vitest aprobadas después de integrar cuenta corriente. El comando `npm run lint` debe ejecutarse y revisarse antes de una nueva entrega si se realizan cambios adicionales.

## Evidencias de integración

En el ambiente aislado se documentaron:

- 87 productos totales y 86 activos.
- Pedidos de prueba #4 y #5 con descuento de stock.
- Control de stock insuficiente mediante respuesta HTTP 409.
- Validación de permisos mediante respuestas HTTP 403.
- Consulta del historial y detalle de pedidos.
- Integración de cuenta corriente.
- Pruebas de autenticación y revalidación de sesión.
- Pruebas de frontend con Vitest.

En producción se documentó posteriormente un catálogo con 89 productos activos y 9 categorías. Estas cifras corresponden a verificaciones realizadas en momentos y ambientes distintos.

## Entregables relacionados

- Manual de usuario del sistema.
- Especificación de Requisitos de Software (ERS).
- Documento de cobertura de testing.
- Código fuente del frontend.
- Código fuente del backend.
- Video de presentación EFT.

Los documentos finales se encuentran organizados en la carpeta compartida de Google Drive del equipo.

## Consideraciones para la entrega

- No incluir archivos `.env`, contraseñas, JWT, secretos ni archivos `.pem`.
- No incluir carpetas `node_modules`, `dist` ni archivos compilados innecesarios.
- No publicar credenciales reales.
- Utilizar cuentas de prueba durante las demostraciones.
- Comprobar el funcionamiento del backend, frontend y conexión a la base de datos antes de presentar.

---

## Reconocimiento de contribuciones del equipo

Ferretería Los Maestros fue desarrollado colaborativamente por **Emanuel Toledo** y **Felipe Escobar**, estudiantes de la sección **006D**, equipo N.º **4**.

La siguiente tabla identifica los responsables de las actividades indicadas según los antecedentes de contribución del equipo.

El autor o usuario registrado históricamente en GitHub puede ser diferente del responsable de una actividad. Esto se debe a la configuración de Git y al proceso de integración colaborativa.

Los commits de fusión (merge) se atribuyen aquí al responsable de su integración y coordinación. Esta declaración no modifica ni reemplaza el historial original de Git.

| Commit | Actividad | Responsable |
|---|---|---|
| `0c5f509` | Revalidar sesión y acceso a usuarios desactivados | **Emanuel Toledo** |
| `b63a0a0` | Merge pull request #2 | **Felipe Escobar** |
| `0dfc071` | Integrar catálogo, inventario y pedidos reales | **Felipe Escobar** |
| `5f77e7f` | Importar catálogo de 85 productos y metadatos | **Emanuel Toledo** |
| `e7abbbc` | Corregir revalidación y conservar formularios | **Felipe Escobar** |
| `022d297` | Integrar panel de cuenta corriente en React | **Emanuel Toledo** |
| `1b3d498` | Actualizar README y manual de usuario EP3 | **Emanuel Toledo** |
| `fb5e829` | Merge pull request #3 | **Felipe Escobar** |
