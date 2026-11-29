<?php
// Gestión de alquileres.
// Los datos se cargan desde js/gestionar_alquileres.js
// mediante api/alquileres.php.

require_once __DIR__ . '/../includes/plantilla.php';

exigirRol('administrador');

mostrarEncabezado('Gestión de alquileres');
?>

<section class="panel panel-ancho">

    <h1>Gestión de alquileres</h1>
    <p>Consulta y administra los alquileres registrados en el sistema.</p>
    <p>
        <a href="<?= url('/admin/index.php') ?>">Volver al panel</a>
    </p>
    <p>
        <a class="boton" href="<?= url('/vendedor/alquileres.php') ?>">Añadir nuevo alquiler</a>
    </p>

    <section class="seccion-herramientas">

        <h2>Filtros</h2>

        <label for="filtro-cliente">Filtrar por cliente</label>
        <select id="filtro-cliente">
            <option value="">Todos los clientes</option>
        </select>

        <!-- Deuda del cliente filtrado y cobro de alquileres (lo llena el JS) -->
        <div id="panel-deuda" class="panel-deuda" hidden></div>

    </section>

    <section class="seccion-herramientas">

        <h2>Listado de alquileres</h2>

        <p id="mensaje-listado" class="mensaje" role="status"></p>

        <div class="tabla-contenedor" style="border: 1px solid #dbe3ec; border-radius: 10px; padding: 12px; overflow-x: auto;">

            <table id="tabla-alquileres">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Vendedor</th>
                        <th>Fecha inicio</th>
                        <th>Fecha fin</th>
                        <th>Herramientas</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody id="lista-alquileres">
                    <tr>
                        <td colspan="9">Cargando alquileres...</td>
                    </tr>
                </tbody>
            </table>

        </div>

    </section>

</section>

<!-- Estilos de los popups (van aquí para no depender de otro archivo) -->
<style>
.modal {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(15, 23, 42, 0.55);
    overflow-y: auto;
}

/* Sin esto, display:flex le gana al atributo hidden. */
.modal[hidden] {
    display: none;
}

.modal-contenido {
    width: min(560px, 100%);
    max-height: 92vh;
    overflow-y: auto;
    padding: 24px;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 20px 50px #0004;
}

.modal-contenido h2 {
    margin-top: 0;
}

/* --- Deuda del cliente filtrado --- */

.panel-deuda {
    margin-top: 16px;
    padding: 14px;
    border: 1px solid #e0a800;
    border-radius: 8px;
    background: #fff8e1;
}

.panel-deuda.sin-deuda {
    border-color: #43a047;
    background: #e8f5e9;
}

.panel-deuda table {
    width: 100%;
    margin-top: 10px;
    border-collapse: collapse;
}

.panel-deuda th,
.panel-deuda td {
    padding: 8px;
    border-bottom: 1px solid #dbe3ec;
    text-align: left;
}

/* --- Detalle de un alquiler --- */

.modal-detalle {
    width: min(720px, 100%);
}

.detalle-resumen {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 10px 20px;
    margin: 0 0 18px;
}

.detalle-resumen dt {
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    color: #64748b;
}

.detalle-resumen dd {
    margin: 2px 0 0;
}

.detalle-tabla-contenedor {
    overflow-x: auto;
}

.detalle-tabla {
    width: 100%;
    border-collapse: collapse;
}

.detalle-tabla th,
.detalle-tabla td {
    padding: 10px;
    border-bottom: 1px solid #dbe3ec;
    text-align: left;
}

.detalle-tabla th {
    background: #f8fafc;
}

.detalle-total {
    margin: 16px 0 0;
    text-align: right;
    font-size: 1.15rem;
}
</style>

<!-- Popup con el detalle de un alquiler (solo lectura) -->
<div id="modal-detalle-alquiler" class="modal" hidden>

    <div class="modal-contenido modal-detalle" role="dialog" aria-modal="true" aria-labelledby="detalle-titulo">

        <h2 id="detalle-titulo">Detalle del alquiler</h2>

        <p id="mensaje-detalle" class="mensaje" role="status"></p>

        <dl class="detalle-resumen" id="detalle-resumen"></dl>

        <div class="detalle-tabla-contenedor">
            <table class="detalle-tabla">
                <thead>
                    <tr>
                        <th>Herramienta</th>
                        <th>Cantidad</th>
                        <th>Precio por día</th>
                        <th>Días</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody id="detalle-herramientas"></tbody>
            </table>
        </div>

        <p class="detalle-total">
            <strong>Total:</strong>
            <span id="detalle-total">$0,00</span>
        </p>

        <div class="acciones-formulario">
            <button type="button" id="btn-cerrar-detalle">Cerrar</button>
        </div>

    </div>

</div>

<!-- Modal para editar un alquiler -->
<div id="modal-editar-alquiler" class="modal" hidden>

    <div class="modal-contenido">

        <h2>Editar detalles del alquiler</h2>

        <p id="mensaje-edicion" class="mensaje" role="status"></p>

        <form id="form-editar-alquiler">

            <input type="hidden" id="editar-alquiler-id">

            <div class="campo-formulario">
                <label for="editar-cliente">Cliente</label>
                <select id="editar-cliente" required>
                    <option value="">Seleccionar cliente</option>
                </select>
            </div>

            <div class="campo-formulario">
                <label for="editar-fecha-inicio">Fecha de inicio</label>
                <input type="date" id="editar-fecha-inicio" required>
            </div>

            <div class="campo-formulario">
                <label for="editar-fecha-fin">Fecha de devolución</label>
                <input type="date" id="editar-fecha-fin" required>
            </div>

            <div class="campo-formulario">
                <label for="editar-estado">Estado</label>
                <select id="editar-estado" required>
                    <option value="pendiente">Pendiente</option>
                    <option value="activo">Activo</option>
                    <option value="devuelto">Devuelto</option>
                    <option value="cancelado">Cancelado</option>
                </select>
            </div>

            <div class="campo-formulario">

                <label>Herramientas del alquiler</label>

                <div id="lista-herramientas-edicion">
                    <!-- Las herramientas se agregan desde JavaScript -->
                </div>

                <button type="button" id="btn-agregar-herramienta">
                    Agregar herramienta
                </button>

            </div>

            <div class="campo-formulario">
                <strong>Total estimado:</strong>
                <span id="editar-total">$0,00</span>
            </div>

            <div class="acciones-formulario">

                <button type="submit">
                    Guardar cambios
                </button>

                <button type="button" id="btn-desactivar-alquiler">
                    Desactivar alquiler
                </button>

                <button type="button" id="btn-cerrar-modal">
                    Cerrar
                </button>

            </div>

        </form>

    </div>

</div>

<script src="../js/buscador_select.js"></script>
<script src="../js/gestionar_alquileres.js"></script>

<?php
mostrarPie();
?>