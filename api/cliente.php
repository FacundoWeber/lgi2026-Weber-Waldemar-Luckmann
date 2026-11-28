<?php
// Portal del cliente: sus alquileres y su deuda.
// GET ?accion=mis_alquileres
//
// El cliente_id sale siempre de la sesión: el cliente no puede pedir los
// alquileres de otro cambiando un parámetro de la URL.

require_once __DIR__ . '/_comun.php';

$usuario = exigirRolApi('cliente');

$accion = $_GET['accion'] ?? '';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    responder(false, 'Método no permitido.', [], 405);
}

if ($accion !== 'mis_alquileres') {
    responder(false, 'Acción no válida.', [], 400);
}

try {
    $conexion = obtenerConexion();

    // Cliente vinculado al usuario que inició sesión.
    $consulta = $conexion->prepare("
        SELECT id, nombre, email, telefono, activo
        FROM clientes
        WHERE usuario_id = ?
    ");
    $consulta->execute([$usuario['id']]);
    $cliente = $consulta->fetch();

    if (!$cliente) {
        responder(false, 'Tu usuario no está vinculado a un cliente.', [], 404);
    }

    // Si el cliente fue deshabilitado, tampoco puede entrar al portal.
    if ((int) $cliente['activo'] !== 1) {
        responder(false, 'Tu cuenta está deshabilitada.', [], 403);
    }

    // Deuda: alquileres no cancelados que todavía no se cobraron.
    $consulta = $conexion->prepare("
        SELECT COALESCE(SUM(total), 0)
        FROM alquileres
        WHERE cliente_id = ?
          AND estado <> 'cancelado'
          AND pagado = 0
    ");
    $consulta->execute([$cliente['id']]);
    $deuda = (float) $consulta->fetchColumn();

    // Alquileres del cliente, del más nuevo al más viejo.
    $consulta = $conexion->prepare("
        SELECT id, fecha_inicio, fecha_fin, estado, total, pagado
        FROM alquileres
        WHERE cliente_id = ?
        ORDER BY fecha_inicio DESC, id DESC
    ");
    $consulta->execute([$cliente['id']]);
    $alquileres = $consulta->fetchAll();

    // Herramientas de cada alquiler.
    $consultaDetalle = $conexion->prepare("
        SELECT h.nombre, d.cantidad, d.dias, d.subtotal
        FROM detalle_alquiler d
        INNER JOIN herramientas h ON h.id = d.herramienta_id
        WHERE d.alquiler_id = ?
        ORDER BY h.nombre
    ");

    foreach ($alquileres as &$alquiler) {
        $consultaDetalle->execute([$alquiler['id']]);
        $alquiler['herramientas'] = $consultaDetalle->fetchAll();
    }
    unset($alquiler);

    responder(true, 'Datos obtenidos.', [
        'cliente' => $cliente,
        'deuda' => $deuda,
        'alquileres' => $alquileres,
    ]);
} catch (PDOException $error) {
    responder(false, 'No se pudieron cargar tus alquileres.', [], 500);
}
