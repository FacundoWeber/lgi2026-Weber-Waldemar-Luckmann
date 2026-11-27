# Funcionalidades principales del sistema

Este documento describe las principales funcionalidades del sistema de alquiler de herramientas y explica cómo utilizar cada una de ellas.

## Inicio de sesión

Permite a los usuarios ingresar al sistema mediante sus credenciales. El usuario accede a las funciones correspondientes según el rol asignado a continuacion:

### Panel de administración:
El administrador tiene control sobre la gestión y edición de herramientas y alquileres. Además, tiene acceso a un informe con un resumen general de las ventas durante un período específico.

### Panel de vendedor:
Los vendedores pueden registrar nuevos alquileres y también agregar nuevos clientes a la empresa.

### Panel de cliente:
El cliente, por otro lado, puede registrarse en el sistema y pagar sus cuotas pendientes.

## Detalles extras

### Gestión de herramientas

Esta sección permite al administrador consultar, agregar, editar y gestionar las herramientas disponibles para alquilar. Se muestra un listado con información de cada herramienta, como su nombre, categoría, precio por día y cantidad de unidades disponibles.

### Gestión de alquileres

Esta sección permite al administrador consultar y gestionar los alquileres registrados en el sistema. Se muestra un listado con información general de cada alquiler, como el cliente, el vendedor, las fechas y su estado.

El administrador puede filtrar los alquileres por cliente para encontrar registros específicos. También puede seleccionar un alquiler para consultar sus detalles y modificar información como las fechas, las herramientas alquiladas y otros datos correspondientes.

Además, cuenta con la opción de desactivar un alquiler. Al hacerlo, su estado cambia a "cancelado" y deja de aparecer en el listado principal, pero el registro se conserva en la base de datos.

### Registro de alquileres

Esta sección permite tanto al administrador como al vendedor registrar nuevos alquileres. Para hacerlo, deben seleccionar un cliente, establecer las fechas de inicio y finalización del alquiler y agregar las herramientas solicitadas junto con sus respectivas cantidades.

Una vez seleccionadas las herramientas, el sistema calcula el importe correspondiente según los precios por día y la duración del alquiler. Finalmente, el usuario puede confirmar el registro para guardar el alquiler en el sistema.

### Gestión de clientes - Proximamente

Esta sección permite al vendedor consultar y registrar clientes en el sistema. Al ingresar un nuevo cliente, se deben completar sus datos personales y de contacto, como el nombre, DNI, teléfono y correo electrónico.

La información registrada queda disponible para utilizarse posteriormente al momento de realizar nuevos alquileres.

### Informe de ventas

Esta sección permite al administrador consultar un resumen de las ventas realizadas durante un período determinado. Para ello, puede seleccionar un rango de fechas y obtener información correspondiente a ese intervalo.

El informe permite visualizar los datos generales de las ventas, facilitando el seguimiento de los ingresos y la actividad comercial de la empresa.

