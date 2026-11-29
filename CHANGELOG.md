## [1.1.0] - 29-11-2026

### Agregado
- Portal del cliente: el cliente inicia sesión y consulta sus alquileres, las herramientas de cada uno y su deuda pendiente (solo lectura).
- Campo `pagado` en los alquileres (`0` = sin cobrar, `1` = cobrado) y campo `usuario_id` en los clientes para vincularlos con su usuario del portal.
- Registro de pagos: el vendedor y el administrador pueden marcar un alquiler como cobrado con el botón "Registrar pago".
- Panel de deuda al registrar un alquiler: al elegir un cliente se muestra lo que debe, con el detalle de los alquileres impagos.
- Regla de bloqueo: un cliente con deuda (o inactivo) no puede registrar un nuevo alquiler hasta que se cobre lo pendiente.
- Cobro desde la gestión de alquileres del administrador: al filtrar por cliente se muestra su deuda y se puede registrar el pago de cada alquiler impago, incluso los ya devueltos.
- Popup de detalle de cada alquiler en la gestión de alquileres (herramientas, cantidades, precios y total).

### Corregido
- El administrador ya puede registrar alquileres sin errores de autenticación.

### Cambiado
- La deuda de un cliente ya no se guarda: se calcula como la suma del total de los alquileres que no están cancelados y no se cobraron (`estado <> 'cancelado'` y `pagado = 0`). La columna `clientes.deuda` queda obsoleta.
- Se eliminó la opción de modificar manualmente la deuda de un cliente.
- Devolver una herramienta ya no cancela la deuda: solo se cancela al registrar el pago.

---

## [1.0.0] - 18-11-2026 — Lanzamiento inicial (MVP)

### Agregado
- Primera versión funcional del sistema.
- Inicio de sesión.
- Gestión de clientes.
- Gestión de herramientas.
- Registro de alquileres.
- Funcionalidades presentadas durante la demostración del MVP.