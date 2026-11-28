<?php
// Portal del cliente: ve sus alquileres y su deuda.
// Los datos los pide js/cliente.js a api/cliente.php.

require_once __DIR__ . '/../includes/plantilla.php';

exigirRol('cliente');

mostrarEncabezado('Mis alquileres', ['/css/cliente.css']);
?>
<section class="panel panel-ancho">
    <h1>Mis alquileres</h1>
    <p class="demo">
        Desde acá podés ver el estado de tus alquileres y lo que tenés pendiente de pago.
    </p>

    <p id="mensaje" class="mensaje" role="status"></p>

    <div class="tarjetas tarjetas-cliente">
        <div class="tarjeta">
            <span class="numero" id="deuda">$ 0,00</span>
            <h2>Deuda pendiente</h2>
            <p>Alquileres que todavía no pagaste.</p>
        </div>

        <div class="tarjeta">
            <span class="numero" id="cantidad">0</span>
            <h2>Alquileres</h2>
            <p>Todo tu historial.</p>
        </div>
    </div>

    <h2>Historial</h2>
    <div id="lista-alquileres" class="lista-alquileres"></div>
</section>
<?php mostrarPie(['/js/cliente.js']); ?>
