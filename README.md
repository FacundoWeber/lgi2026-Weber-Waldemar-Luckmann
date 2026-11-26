
# Sistema de Alquiler de Herramientas

Sistema web para gestionar el alquiler de herramientas. Permite administrar clientes, herramientas y alquileres, facilitando el registro y seguimiento de las operaciones.

## Tecnologías utilizadas

- PHP
- MySQL
- JavaScript
- HTML5
- CSS3

## Funcionalidades principales

- Inicio de sesión y control de acceso según el rol.
- Gestión de usuarios.
- Gestión de clientes.
- Administración de categorías.
- Gestión del catálogo de herramientas.
- Registro de alquileres.
- Consulta y administración de alquileres.
- Control de estados de los alquileres.

## Instalación

### Requisitos

- Servidor web compatible con PHP (por ejemplo, Apache).
- PHP 8.x (completar con la versión utilizada).
- MySQL o MariaDB.
- Navegador web.

### Pasos

1. Clonar el repositorio:

   ```bash
   git clone URL_DEL_REPOSITORIO
   ```

2. Colocar el proyecto dentro del directorio del servidor local.

3. Crear la base de datos `alquiler_herramientas`.

4. Importar el archivo SQL ubicado en `database/`.

5. Configurar los datos de conexión a la base de datos en el archivo de configuración correspondiente.

6. Iniciar Apache y MySQL.

7. Abrir el proyecto desde el navegador:

   `http://localhost/RUTA_DEL_PROYECTO/`

## Usuarios de prueba

| Rol | Usuario | Contraseña |
|---|---|---|
| Administrador | admin | 1234 |
| Vendedor | vendedor | 1234 |

## Base de datos

La estructura de la base de datos y sus relaciones se encuentran documentadas en:

`docs/base-de-datos.md`

## Documentación adicional

- [Plan de trabajo](docs/PLAN.md)
- [Historial de cambios](CHANGELOG.md)
- [Base de datos](docs/base-de-datos.md)
- [Funcionalidades](docs/funcionalidades.md)

## Versión actual

v1.0.0 - MVP presentado.

Consultar [CHANGELOG.md](CHANGELOG.md) para conocer los cambios de cada versión.

## Integrantes

- Facundo Weber - @FacundoWeber
- Jonathan Luckmann - @JonaLuckmann
- Franco Waldemar - @Greensapo2612
