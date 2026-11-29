# Funcionalidades principales del sistema

Este documento describe las principales funcionalidades del sistema de alquiler de herramientas y explica cómo utilizar cada una de ellas.

## Inicio de sesión

Permite a los usuarios ingresar al sistema mediante sus credenciales. El usuario accede a las funciones correspondientes según el rol asignado a continuacion:

### Panel de administración:
El administrador tiene control sobre la gestión y edición de herramientas y alquileres. Además, puede consultar los clientes, registrar el pago de los alquileres de cualquier cliente y tiene acceso a un informe con un resumen general de las ventas durante un período específico.

### Panel de vendedor:
Los vendedores pueden registrar nuevos alquileres, registrar el pago de los alquileres de un cliente y también agregar nuevos clientes a la empresa.

### Panel de cliente:
El cliente, por otro lado, ingresa con su usuario y puede consultar sus alquileres, las herramientas de cada uno y la deuda que tiene pendiente. El portal es de solo lectura: los pagos los registra un vendedor o el administrador.

## Detalles extras

### Gestión de herramientas

Esta sección permite al administrador consultar, agregar, editar y gestionar las herramientas disponibles para alquilar. Se muestra un listado con información de cada herramienta, como su nombre, categoría, precio por día y cantidad de unidades disponibles.

### Gestión de alquileres

Esta sección permite al administrador consultar y gestionar los alquileres registrados en el sistema. Se muestra un listado con información general de cada alquiler, como el cliente, el vendedor, las fechas y su estado.

El administrador puede filtrar los alquileres por cliente para encontrar registros específicos. Con el botón "Ver detalle" puede consultar las herramientas, cantidades y total de un alquiler, y con la opción de edición puede modificar información como las fechas, las herramientas alquiladas y el estado (por ejemplo, marcarlo como devuelto).

El listado principal muestra solo los alquileres activos y pendientes. Los alquileres devueltos que todavía no se cobraron no aparecen ahí, pero sí en el panel de deuda del cliente.

Al filtrar por un cliente, se muestra debajo del filtro su deuda pendiente con la lista de sus alquileres impagos (incluidos los ya devueltos) y un botón "Registrar pago" en cada uno. Si el cliente no debe nada, se indica que puede alquilar.

Además, cuenta con la opción de desactivar un alquiler. Al hacerlo, su estado cambia a "cancelado" y deja de aparecer en el listado principal, pero el registro se conserva en la base de datos.

### Registro de alquileres

Esta sección permite tanto al administrador como al vendedor registrar nuevos alquileres. Para hacerlo, deben seleccionar un cliente, establecer las fechas de inicio y finalización del alquiler y agregar las herramientas solicitadas junto con sus respectivas cantidades.

Una vez seleccionadas las herramientas, el sistema calcula el importe correspondiente según los precios por día y la duración del alquiler. Finalmente, el usuario puede confirmar el registro para guardar el alquiler en el sistema.

Todo alquiler nuevo se crea con estado **activo** y **sin pagar**, y se descuenta el stock de las herramientas.

Al seleccionar un cliente, el sistema muestra su deuda. Si tiene deuda pendiente o está inactivo, no puede realizar un nuevo alquiler hasta que se registre el pago (ver [Estados de un alquiler y deuda](#estados-de-un-alquiler-y-deuda)).

### Gestión de clientes

Esta sección permite al vendedor (y al administrador) consultar, registrar, editar y activar o desactivar clientes en el sistema. Al ingresar un nuevo cliente, se deben completar sus datos personales y de contacto, como el nombre, DNI, teléfono y correo electrónico.

La información registrada queda disponible para utilizarse posteriormente al momento de realizar nuevos alquileres.

### Informe de ventas

Esta sección permite al administrador consultar un resumen de las ventas realizadas durante un período determinado. Para ello, puede seleccionar un rango de fechas y obtener información correspondiente a ese intervalo.

El informe permite visualizar los datos generales de las ventas, facilitando el seguimiento de los ingresos y la actividad comercial de la empresa.

Los importes del informe y de los indicadores del panel incluyen todos los alquileres que no están cancelados, estén cobrados o no. Es decir, reflejan lo facturado y no solamente lo cobrado.

### Gestión de vendedores - Próximamente

Existe una pantalla reservada al administrador para listar, agregar, editar y activar o desactivar usuarios con rol vendedor, pero todavía no está implementada.

### Estados de un alquiler y deuda

Cada alquiler tiene dos datos independientes: su **estado** (en qué punto está) y si está **pagado** (si se cobró).

| Estado | Significado |
|---|---|
| Pendiente | Reservado, todavía no se retiró la herramienta. Solo lo asigna el administrador al editar un alquiler. |
| Activo | La herramienta está en manos del cliente. Es el estado con el que se crea todo alquiler nuevo y reserva stock. |
| Devuelto | El cliente devolvió la herramienta y el stock se repone. |
| Cancelado | Alquiler anulado. El registro se conserva y, si estaba activo, se repone el stock. |

| Pagado | Significado |
|---|---|
| 0 | Todavía no se cobró. Es el valor con el que se crea todo alquiler. |
| 1 | Ya se cobró. Se marca con "Registrar pago". |

**Deuda del cliente:** no se guarda, se calcula como la suma del total de los alquileres con estado distinto de cancelado y sin pagar.

**Registrar pago:** lo pueden hacer el vendedor y el administrador, sobre cualquier alquiler no cancelado y aún sin cobrar. Solo marca el alquiler como pagado: la deuda baja sola.

**Regla de bloqueo:** un cliente con deuda mayor a cero, o inactivo, no puede registrar un nuevo alquiler hasta que se registre el pago.

**Importante:** devolver la herramienta no equivale a pagar. Un alquiler devuelto y sin cobrar sigue contando como deuda; cancelar un alquiler sí la elimina.