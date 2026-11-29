# Sistema de Alquiler de Herramientas

Sistema web para gestionar el alquiler de herramientas. Permite administrar clientes, herramientas y alquileres, facilitando el registro y seguimiento de las operaciones.

## Tecnologías utilizadas

- PHP
- MySQL
- JavaScript
- HTML5
- CSS3

## Funcionalidades principales

- Inicio de sesión y control de acceso según el rol (administrador, vendedor y cliente).
- Gestión de clientes.
- Gestión del catálogo de herramientas, clasificadas por categoría.
- Registro de alquileres.
- Consulta y administración de alquileres.
- Control de estados de los alquileres.
- Registro de pagos y control de la deuda de los clientes: un cliente con deuda no puede registrar nuevos alquileres.
- Portal del cliente para consultar sus alquileres y su deuda.
- Informes de ventas.

## Instalación

### Requisitos

- Servidor web compatible con PHP (por ejemplo, Apache).
- PHP 8.0 o superior.
- MySQL o MariaDB.
- Navegador web.

### Pasos

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/FacundoWeber/lgi2026-Weber-Waldemar-Luckmann.git
   ```

2. Colocar el proyecto dentro del directorio del servidor local.

3. Importar el archivo `database/alquiler_herramientas.sql` (desde phpMyAdmin o con `mysql -u root < database/alquiler_herramientas.sql`). El script crea la base `alquiler_herramientas`, sus tablas y los datos de prueba. Se puede importar las veces que haga falta, pero **borra y vuelve a crear las tablas**, por lo que se pierden los datos cargados.

4. Revisar los datos de conexión en `config/database.php`. Por defecto usa el servidor `127.0.0.1`, la base `alquiler_herramientas`, el usuario `root` y sin contraseña.

5. Iniciar Apache y MySQL.

6. Abrir el proyecto desde el navegador:

   `http://localhost/RUTA_DEL_PROYECTO/`

## Usuarios de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | admin | 1234 |
| Vendedor | vendedor | 1234 |
| Cliente | cliente | 1234 |

## Base de datos

La estructura de la base de datos y sus relaciones se encuentran documentadas en:

`docs/base-de-datos.md`

## Documentación adicional

- [Plan de trabajo](docs/PLAN.md)
- [Historial de cambios](CHANGELOG.md)
- [Base de datos](docs/base-de-datos.md)
- [Funcionalidades](docs/funcionalidades.md)

## Versión actual

v1.1.0 - Correcciones y alcance original.

Consultar [CHANGELOG.md](CHANGELOG.md) para conocer los cambios de cada versión.

## Integrantes

- Facundo Weber - @FacundoWeber
- Jonathan Luckmann - @JonaLuckmann
- Franco Waldemar - @Greensapo2612