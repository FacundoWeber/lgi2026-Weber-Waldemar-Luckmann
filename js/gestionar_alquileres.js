document.addEventListener("DOMContentLoaded", () => {

    const tabla = document.getElementById("lista-alquileres");
    const filtroCliente = document.getElementById("filtro-cliente");

    const modal = document.getElementById("modal-editar-alquiler");
    const formulario = document.getElementById("form-editar-alquiler");

    const mensajeListado = document.getElementById("mensaje-listado");
    const panelDeuda = document.getElementById("panel-deuda");
    const mensajeEdicion = document.getElementById("mensaje-edicion");

    const selectCliente = document.getElementById("editar-cliente");
    const fechaInicio = document.getElementById("editar-fecha-inicio");
    const fechaFin = document.getElementById("editar-fecha-fin");
    const selectEstado = document.getElementById("editar-estado");

    const listaHerramientas = document.getElementById("lista-herramientas-edicion");
    const totalElemento = document.getElementById("editar-total");

    const btnAgregar = document.getElementById("btn-agregar-herramienta");
    const btnDesactivar = document.getElementById("btn-desactivar-alquiler");
    const btnCerrar = document.getElementById("btn-cerrar-modal");

    const modalDetalle = document.getElementById("modal-detalle-alquiler");
    const detalleTitulo = document.getElementById("detalle-titulo");
    const detalleResumen = document.getElementById("detalle-resumen");
    const detalleHerramientas = document.getElementById("detalle-herramientas");
    const detalleTotal = document.getElementById("detalle-total");
    const mensajeDetalle = document.getElementById("mensaje-detalle");
    const btnCerrarDetalle = document.getElementById("btn-cerrar-detalle");

    let alquileres = [];
    let herramientasDisponibles = [];

    // Buscador de clientes en el filtro y en el formulario de edición.
    if (typeof agregarBuscadorSelect === "function") {
        agregarBuscadorSelect(filtroCliente);
        agregarBuscadorSelect(selectCliente);
    }

    // =====================================================
    // FUNCIONES GENERALES
    // =====================================================

    async function solicitar(url, opciones = {}) {

        const respuesta = await fetch(url, opciones);
        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.success) {
            throw new Error(
                datos.mensaje || datos.message || "Ocurrió un error."
            );
        }

        return datos;
    }

    function escaparHTML(valor) {

        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caracter]);
    }

    function formatearFecha(fecha) {

        if (!fecha) return "-";

        const [anio, mes, dia] = fecha.split("-");

        return `${dia}/${mes}/${anio}`;
    }

    function formatearPrecio(precio) {

        return Number(precio).toLocaleString("es-AR", {
            style: "currency",
            currency: "ARS",
            minimumFractionDigits: 2
        });
    }

    function mostrarMensaje(elemento, mensaje) {
        elemento.textContent = mensaje;
    }

    // =====================================================
    // CARGAR DATOS
    // =====================================================

    async function inicializar() {

        try {

            await cargarClientes();
            await cargarAlquileres();

        } catch (error) {

            console.error(error);

            tabla.innerHTML = `
                <tr>
                    <td colspan="9">No se pudieron cargar los datos.</td>
                </tr>
            `;

            mostrarMensaje(mensajeListado, error.message);
        }
    }

    async function cargarClientes() {

        const respuesta = await fetch("../api/clientes.php?accion=listar");

        const clientes = await respuesta.json();

        if (!respuesta.ok || !Array.isArray(clientes)) {
            throw new Error("Error al cargar los clientes.");
        }

        filtroCliente.innerHTML =
            '<option value="">Todos los clientes</option>';

        selectCliente.innerHTML =
            '<option value="">Seleccionar cliente</option>';

        clientes.forEach(cliente => {

            const opcionFiltro = document.createElement("option");
            opcionFiltro.value = cliente.id;
            opcionFiltro.textContent = cliente.nombre;

            filtroCliente.appendChild(opcionFiltro);

            const opcionEdicion = opcionFiltro.cloneNode(true);
            selectCliente.appendChild(opcionEdicion);
        });
    }

    async function cargarAlquileres() {

        const datos = await solicitar(
            "../api/alquileres.php?accion=listar"
        );

        alquileres = datos.alquileres;

        filtrarPorCliente();
    }

    // =====================================================
    // DEUDA DEL CLIENTE FILTRADO Y REGISTRO DE PAGOS
    // =====================================================
    // La deuda la calcula el servidor: alquileres no cancelados y sin
    // cobrar. Incluye los "devueltos" sin cobrar, que no aparecen en el
    // listado de arriba (solo muestra activos y pendientes).

    async function cargarDeuda() {

        const clienteId = filtroCliente.value;

        panelDeuda.innerHTML = "";

        if (!clienteId) {
            panelDeuda.hidden = true;
            return;
        }

        try {

            const datos = await solicitar(
                `../api/alquileres.php?accion=deuda&cliente_id=${encodeURIComponent(clienteId)}`
            );

            // El filtro pudo cambiar mientras esperaba la respuesta.
            if (filtroCliente.value !== clienteId) return;

            mostrarDeuda(datos);

        } catch (error) {

            console.error("Error al consultar la deuda:", error);

            panelDeuda.hidden = false;
            panelDeuda.classList.remove("sin-deuda");
            panelDeuda.textContent = error.message;
        }
    }

    function mostrarDeuda(datos) {

        const deuda = Number(datos.deuda) || 0;
        const impagos = datos.alquileres || [];

        panelDeuda.hidden = false;

        if (deuda <= 0) {

            panelDeuda.classList.add("sin-deuda");
            panelDeuda.innerHTML = "<strong>Sin deuda: puede alquilar.</strong>";

            return;
        }

        panelDeuda.classList.remove("sin-deuda");

        const filas = impagos.map(alquiler => {

            const estado = String(alquiler.estado).toLowerCase();

            return `
                <tr>
                    <td>#${alquiler.id}</td>
                    <td>${formatearFecha(alquiler.fecha_inicio)} → ${formatearFecha(alquiler.fecha_fin)}</td>
                    <td>${escaparHTML(estado.charAt(0).toUpperCase() + estado.slice(1))}</td>
                    <td>${formatearPrecio(alquiler.total)}</td>
                    <td>
                        <button
                            type="button"
                            class="btn-pagar"
                            data-id="${alquiler.id}"
                            data-total="${escaparHTML(alquiler.total)}">
                            Registrar pago
                        </button>
                    </td>
                </tr>
            `;

        }).join("");

        panelDeuda.innerHTML = `
            <strong>
                Deuda pendiente: ${formatearPrecio(deuda)}
                (no puede alquilar hasta registrar el pago)
            </strong>

            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>Alquiler</th>
                            <th>Fechas</th>
                            <th>Estado</th>
                            <th>Total</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>${filas}</tbody>
                </table>
            </div>
        `;
    }

    async function registrarPago(id, total, boton) {

        if (!confirm(
            `¿Registrar el pago del alquiler #${id} por ${formatearPrecio(total)}?`
        )) {
            return;
        }

        boton.disabled = true;

        try {

            const datos = await solicitar("../api/alquileres.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    accion: "registrar_pago",
                    id: id
                })
            });

            mostrarMensaje(
                mensajeListado,
                datos.mensaje || "Pago registrado correctamente."
            );

        } catch (error) {

            console.error("Error al registrar el pago:", error);

            mostrarMensaje(
                mensajeListado,
                error.message || "No se pudo registrar el pago."
            );

        } finally {

            // Se vuelve a pedir al servidor: así siempre se ve el dato real.
            cargarDeuda();
        }
    }

    // =====================================================
    // MOSTRAR ALQUILERES
    // =====================================================

    function mostrarAlquileres(lista) {

        if (lista.length === 0) {

            tabla.innerHTML = `
                <tr>
                    <td colspan="9">No se encontraron alquileres.</td>
                </tr>
            `;

            return;
        }

        tabla.innerHTML = lista.map(alquiler => {

            const estado = String(alquiler.estado).toLowerCase();

            return `
                <tr>
                    <td>${alquiler.id}</td>
                    <td>${escaparHTML(alquiler.cliente)}</td>
                    <td>${escaparHTML(alquiler.vendedor)}</td>
                    <td>${formatearFecha(alquiler.fecha_inicio)}</td>
                    <td>${formatearFecha(alquiler.fecha_fin)}</td>
                    <td>${alquiler.herramientas}</td>
                    <td>${formatearPrecio(alquiler.total)}</td>
                    <td>
                        <span class="estado estado-${escaparHTML(estado)}">
                            ${escaparHTML(
                                estado.charAt(0).toUpperCase() + estado.slice(1)
                            )}
                        </span>
                    </td>
                    <td>
                        <button
                            type="button"
                            class="btn-detalle"
                            data-id="${alquiler.id}">
                            Ver detalle
                        </button>
                        <button
                            type="button"
                            class="btn-editar"
                            data-id="${alquiler.id}">
                            Editar
                        </button>
                    </td>
                </tr>
            `;

        }).join("");
    }

    function filtrarPorCliente() {

        const clienteId = filtroCliente.value;

        if (!clienteId) {
            mostrarAlquileres(alquileres);
            return;
        }

        const resultados = alquileres.filter(alquiler =>
            Number(alquiler.cliente_id) === Number(clienteId)
        );

        mostrarAlquileres(resultados);
    }

    // =====================================================
    // POPUP DE DETALLE (SOLO LECTURA)
    // =====================================================

    function diasEntre(inicio, fin) {

        const desde = new Date(inicio + "T00:00:00");
        const hasta = new Date(fin + "T00:00:00");

        return Math.max(1, Math.round((hasta - desde) / (1000 * 60 * 60 * 24)));
    }

    async function abrirDetalle(id) {

        const alquiler = alquileres.find(a => Number(a.id) === Number(id));

        if (!alquiler) return;

        const dias = diasEntre(alquiler.fecha_inicio, alquiler.fecha_fin);
        const estado = String(alquiler.estado).toLowerCase();

        detalleTitulo.textContent = `Detalle del alquiler #${alquiler.id}`;

        detalleResumen.innerHTML = `
            <div><dt>Cliente</dt><dd>${escaparHTML(alquiler.cliente)}</dd></div>
            <div><dt>Vendedor</dt><dd>${escaparHTML(alquiler.vendedor)}</dd></div>
            <div><dt>Fecha de inicio</dt><dd>${formatearFecha(alquiler.fecha_inicio)}</dd></div>
            <div><dt>Fecha de devolución</dt><dd>${formatearFecha(alquiler.fecha_fin)}</dd></div>
            <div><dt>Duración</dt><dd>${dias} ${dias === 1 ? "día" : "días"}</dd></div>
            <div><dt>Estado</dt><dd>${escaparHTML(estado.charAt(0).toUpperCase() + estado.slice(1))}</dd></div>
        `;

        detalleHerramientas.innerHTML = `
            <tr><td colspan="5">Cargando herramientas...</td></tr>
        `;

        detalleTotal.textContent = formatearPrecio(alquiler.total);

        mostrarMensaje(mensajeDetalle, "");

        modalDetalle.hidden = false;

        try {

            const datos = await solicitar(
                `../api/alquileres.php?accion=detalle&id=${alquiler.id}`
            );

            if (datos.detalles.length === 0) {

                detalleHerramientas.innerHTML = `
                    <tr><td colspan="5">Este alquiler no tiene herramientas.</td></tr>
                `;

                return;
            }

            detalleHerramientas.innerHTML = datos.detalles.map(detalle => `
                <tr>
                    <td>${escaparHTML(detalle.nombre)}</td>
                    <td>${detalle.cantidad}</td>
                    <td>${formatearPrecio(detalle.precio_dia)}</td>
                    <td>${dias}</td>
                    <td>${formatearPrecio(detalle.subtotal)}</td>
                </tr>
            `).join("");

        } catch (error) {

            detalleHerramientas.innerHTML = "";
            mostrarMensaje(mensajeDetalle, error.message);
        }
    }

    function cerrarDetalle() {

        modalDetalle.hidden = true;
        detalleHerramientas.innerHTML = "";
        mostrarMensaje(mensajeDetalle, "");
    }

    // =====================================================
    // ABRIR MODAL
    // =====================================================

    async function abrirEdicion(id) {

        try {

            mostrarMensaje(mensajeEdicion, "Cargando datos...");

            formulario.reset();
            listaHerramientas.innerHTML = "";

            modal.hidden = false;

            const datos = await solicitar(
                `../api/alquileres.php?accion=detalle&id=${id}`
            );

            const alquiler = datos.alquiler;

            document.getElementById("editar-alquiler-id").value = alquiler.id;

            selectCliente.value = alquiler.cliente_id;
            fechaInicio.value = alquiler.fecha_inicio;
            fechaFin.value = alquiler.fecha_fin;
            selectEstado.value = alquiler.estado;

            herramientasDisponibles = datos.herramientas_disponibles;

            datos.detalles.forEach(detalle => {
                agregarFilaHerramienta(detalle);
            });

            actualizarTotal();

            mostrarMensaje(mensajeEdicion, "");

        } catch (error) {

            mostrarMensaje(mensajeEdicion, error.message);
        }
    }

    // =====================================================
    // HERRAMIENTAS DEL MODAL
    // =====================================================

    function agregarFilaHerramienta(detalle = null) {

        const fila = document.createElement("div");

        fila.className = "fila-herramienta-edicion";

        const opciones = herramientasDisponibles.map(herramienta => {

            const seleccionado =
                detalle &&
                Number(detalle.id_herramienta) === Number(herramienta.id);

            return `
                <option
                    value="${herramienta.id}"
                    data-precio="${herramienta.precio_dia}"
                    ${seleccionado ? "selected" : ""}>
                    ${escaparHTML(herramienta.nombre)}
                </option>
            `;

        }).join("");

        let opcionAnterior = "";

        if (
            detalle &&
            !herramientasDisponibles.some(h =>
                Number(h.id) === Number(detalle.id_herramienta)
            )
        ) {
            opcionAnterior = `
                <option
                    value="${detalle.id_herramienta}"
                    data-precio="${detalle.precio_dia}"
                    selected>
                    ${escaparHTML(detalle.nombre)} (inactiva)
                </option>
            `;
        }

        fila.innerHTML = `
            <div class="campo-formulario">

                <label>Herramienta</label>

                <select class="select-herramienta" required>
                    <option value="">Seleccionar herramienta</option>
                    ${opcionAnterior}
                    ${opciones}
                </select>

            </div>

            <div class="campo-formulario">

                <label>Cantidad</label>

                <input
                    type="number"
                    class="cantidad-herramienta"
                    min="1"
                    value="${detalle ? detalle.cantidad : 1}"
                    required>

            </div>

            <button
                type="button"
                class="btn-quitar-herramienta">
                Quitar
            </button>
        `;

        listaHerramientas.appendChild(fila);

        const select = fila.querySelector(".select-herramienta");
        const cantidad = fila.querySelector(".cantidad-herramienta");

        // Conservar el precio pactado de herramientas anteriores.
        if (detalle) {
            select.dataset.precioPactado = detalle.precio_dia;
        }

        select.addEventListener("change", () => {
            delete select.dataset.precioPactado;
            actualizarTotal();
        });

        cantidad.addEventListener("input", actualizarTotal);

        fila.querySelector(".btn-quitar-herramienta")
            .addEventListener("click", () => {
                fila.remove();
                actualizarTotal();
            });

        actualizarTotal();
    }

    function actualizarTotal() {

        const dias = calcularDias();

        let total = 0;

        document.querySelectorAll(".fila-herramienta-edicion")
            .forEach(fila => {

                const select = fila.querySelector(".select-herramienta");
                const cantidad = fila.querySelector(".cantidad-herramienta");

                const opcion = select.selectedOptions[0];

                if (!opcion || !opcion.value) return;

                const precio = Number(
                    select.dataset.precioPactado ??
                    opcion.dataset.precio ??
                    0
                );

                total += precio * Number(cantidad.value || 0) * dias;
            });

        totalElemento.textContent = formatearPrecio(total);
    }

    function calcularDias() {

        if (!fechaInicio.value || !fechaFin.value) return 1;

        const inicio = new Date(fechaInicio.value + "T00:00:00");
        const fin = new Date(fechaFin.value + "T00:00:00");

        const diferencia = Math.round(
            (fin - inicio) / (1000 * 60 * 60 * 24)
        );

        return Math.max(1, diferencia);
    }

    // =====================================================
    // GUARDAR CAMBIOS
    // =====================================================

    async function guardarCambios(evento) {
        if (fechaFin.value < fechaInicio.value) {
            alert("La fecha de devolución no puede ser anterior a la fecha de inicio.");
            return;
        }

        evento.preventDefault();

        try {

            const cantidades = new Map();

            document.querySelectorAll(".fila-herramienta-edicion")
                .forEach(fila => {

                    const id = Number(
                        fila.querySelector(".select-herramienta").value
                    );

                    const cantidad = Number(
                        fila.querySelector(".cantidad-herramienta").value
                    );

                    if (id && cantidad > 0) {
                        cantidades.set(
                            id,
                            (cantidades.get(id) || 0) + cantidad
                        );
                    }
                });

            const herramientas = Array.from(
                cantidades,
                ([id, cantidad]) => ({
                    id_herramienta: id,
                    cantidad: cantidad
                })
            );

            const datos = {
                accion: "editar",
                id: Number(document.getElementById("editar-alquiler-id").value),
                cliente_id: Number(selectCliente.value),
                fecha_inicio: fechaInicio.value,
                fecha_fin: fechaFin.value,
                estado: selectEstado.value,
                herramientas
            };

            const respuesta = await solicitar(
                "../api/alquileres.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datos)
                }
            );

            mostrarMensaje(mensajeEdicion, respuesta.mensaje);

            await cargarAlquileres();

            setTimeout(cerrarModal, 700);

        } catch (error) {

            console.error("Error al editar:", error);
            mostrarMensaje(mensajeEdicion, error.message);
        }
    }

    // =====================================================
    // DESACTIVAR ALQUILER
    // =====================================================

    async function desactivarAlquiler() {

        const id = Number(
            document.getElementById("editar-alquiler-id").value
        );

        if (!confirm("¿Seguro que querés desactivar este alquiler?")) {
            return;
        }

        try {

            const respuesta = await solicitar(
                "../api/alquileres.php",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        accion: "desactivar",
                        id
                    })
                }
            );

            mostrarMensaje(mensajeEdicion, respuesta.mensaje);

            await cargarAlquileres();

            setTimeout(cerrarModal, 700);

        } catch (error) {

            mostrarMensaje(mensajeEdicion, error.message);
        }
    }

    // =====================================================
    // CERRAR MODAL
    // =====================================================

    function cerrarModal() {

        modal.hidden = true;
        formulario.reset();
        listaHerramientas.innerHTML = "";

        mostrarMensaje(mensajeEdicion, "");
    }

    // =====================================================
    // EVENTOS
    // =====================================================

    filtroCliente.addEventListener("change", filtrarPorCliente);
    filtroCliente.addEventListener("change", cargarDeuda);

    panelDeuda.addEventListener("click", evento => {

        const boton = evento.target.closest(".btn-pagar");

        if (boton) {
            registrarPago(
                Number(boton.dataset.id),
                boton.dataset.total,
                boton
            );
        }
    });

    tabla.addEventListener("click", evento => {

        const botonDetalle = evento.target.closest(".btn-detalle");

        if (botonDetalle) {
            abrirDetalle(Number(botonDetalle.dataset.id));
            return;
        }

        const boton = evento.target.closest(".btn-editar");

        if (boton) {
            abrirEdicion(Number(boton.dataset.id));
        }
    });

    btnCerrarDetalle.addEventListener("click", cerrarDetalle);

    // Cerrar el popup al hacer clic fuera de la ventana.
    modalDetalle.addEventListener("click", evento => {

        if (evento.target === modalDetalle) {
            cerrarDetalle();
        }
    });

    // Cerrar el popup con la tecla Escape.
    document.addEventListener("keydown", evento => {

        if (evento.key === "Escape" && !modalDetalle.hidden) {
            cerrarDetalle();
        }
    });

    btnAgregar.addEventListener("click", () => {
        agregarFilaHerramienta();
    });

    btnDesactivar.addEventListener("click", desactivarAlquiler);

    btnCerrar.addEventListener("click", cerrarModal);

    formulario.addEventListener("submit", guardarCambios);

    fechaInicio.addEventListener("change", actualizarTotal);
    fechaFin.addEventListener("change", actualizarTotal);

    // Inicializar.
    inicializar();

});