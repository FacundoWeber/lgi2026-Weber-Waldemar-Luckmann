# Base de datos

## Información general

**Nombre:** `alquiler_herramientas`

**Motor:** MySQL / MariaDB

La base de datos almacena la información necesaria para el funcionamiento del sistema de alquiler de herramientas, incluyendo usuarios, clientes, categorías, herramientas y operaciones de alquiler.

## Tablas

### 1. usuarios

Almacena los datos de los usuarios que pueden acceder al sistema.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único del usuario. |
| nombre | VARCHAR(80) | Nombre del usuario. |
| usuario | VARCHAR(50) | Nombre de usuario para iniciar sesión. |
| contrasena | VARCHAR(255) | Contraseña almacenada mediante hash. |
| rol | ENUM | Rol del usuario: administrador, vendedor o cliente. |
| activo | TINYINT(1) | Indica si el usuario está activo. |

### 2. clientes

Almacena la información de los clientes que realizan alquileres.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único del cliente. |
| nombre | VARCHAR(100) | Nombre completo del cliente. |
| dni | VARCHAR(20) | Documento de identidad. |
| telefono | VARCHAR(30) | Número de teléfono. |
| email | VARCHAR(120) | Correo electrónico. |
| activo | TINYINT(1) | Indica si el cliente está activo. |
| deuda | DECIMAL(10,2) | Deuda actual del cliente. |

### 3. categorias

Almacena las categorías utilizadas para clasificar las herramientas.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único de la categoría. |
| nombre | VARCHAR(80) | Nombre de la categoría. |

### 4. herramientas

Almacena las herramientas disponibles para alquilar.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único de la herramienta. |
| categoria_id | INT | Categoría a la que pertenece. |
| nombre | VARCHAR(100) | Nombre de la herramienta. |
| precio_dia | DECIMAL(10,2) | Precio de alquiler por día. |
| stock | INT | Cantidad disponible de herramientas. |
| stock_minimo | INT | Cantidad mínima de stock establecida. |
| activo | TINYINT(1) | Indica si la herramienta está activa. |

### 5. alquileres

Almacena la información general de cada operación de alquiler.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único del alquiler. |
| cliente_id | INT | Cliente asociado al alquiler. |
| vendedor_id | INT | Usuario responsable del alquiler. |
| fecha_inicio | DATE | Fecha de inicio del alquiler. |
| fecha_fin | DATE | Fecha de finalización del alquiler. |
| estado | ENUM | Estado: pendiente, activo, devuelto o cancelado. |
| total | DECIMAL(10,2) | Importe total del alquiler. |
| creado_en | TIMESTAMP | Fecha y hora de creación del registro. |

### 6. detalle_alquiler

Almacena las herramientas incluidas en cada alquiler, junto con sus cantidades y valores.

| Campo | Tipo de dato | Descripción |
|---|---|---|
| id | INT | Identificador único del detalle. |
| alquiler_id | INT | Alquiler al que pertenece. |
| herramienta_id | INT | Herramienta incluida en el alquiler. |
| cantidad | INT | Cantidad de unidades alquiladas. |
| precio_dia | DECIMAL(10,2) | Precio diario de la herramienta al momento del alquiler. |
| dias | INT | Cantidad de días del alquiler. |
| subtotal | DECIMAL(10,2) | Importe correspondiente al detalle. |

## Relaciones entre tablas

- **usuarios y alquileres:** un usuario puede registrar varios alquileres. Cada alquiler tiene un vendedor asociado.
- **clientes y alquileres:** un cliente puede tener varios alquileres. Cada alquiler pertenece a un cliente.
- **categorias y herramientas:** una categoría puede contener varias herramientas. Una herramienta puede pertenecer a una categoría.
- **alquileres y detalle_alquiler:** un alquiler puede contener varios detalles. Cada detalle pertenece a un alquiler.
- **herramientas y detalle_alquiler:** una herramienta puede aparecer en varios detalles de alquiler.

## Restricciones y características

- Las claves primarias identifican de manera única cada registro.
- Los nombres de usuario, DNI de clientes y nombres de categorías son únicos.
- Las relaciones entre tablas se establecen mediante claves foráneas.
- Las contraseñas se almacenan utilizando `password_hash()`.
- Se utilizan restricciones para evitar valores negativos en precios, stock y deudas.
- Los alquileres tienen cuatro estados posibles: pendiente, activo, devuelto y cancelado.

## Script SQL

El archivo `database/alquiler_herramientas.sql` contiene el código necesario para crear la base de datos, sus tablas, relaciones y datos de prueba.

También incluye usuarios, clientes, categorías, herramientas y alquileres de ejemplo para facilitar las pruebas del sistema.