// Portal del cliente: pide sus alquileres y su deuda a la API.

const API_CLIENTE = '../api/cliente.php';

const mensaje = document.querySelector('#mensaje');
const lista = document.querySelector('#lista-alquileres');

// Evita que un nombre rompa el HTML.
function escapar(texto) {
    return String(texto ?? '').replace(/[&<>"]/g, function (caracter) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[caracter];
    });
}

function dinero(valor) {
    return '$ ' + Number(valor).toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function fechaCorta(fecha) {
    const partes = String(fecha).split('-');

    return partes[2] + '/' + partes[1] + '/' + partes[0];
}

const nombresEstado = {
    activo: 'Activo',
    devuelto: 'Devuelto',
    cancelado: 'Cancelado',
    pendiente: 'Pendiente'
};

function etiquetaEstado(estado) {
    return '<span class="etiqueta estado-' + escapar(estado) + '">' +
        escapar(nombresEstado[estado] || estado) +
        '</span>';
}

function mostrarAlquileres(datos) {
    document.querySelector('#deuda').textContent = dinero(datos.deuda);
    document.querySelector('#cantidad').textContent = datos.alquileres.length;

    if (datos.alquileres.length === 0) {
        lista.innerHTML = '<p class="demo">Todavía no tenés alquileres.</p>';
        return;
    }

    lista.innerHTML = datos.alquileres.map(function (alquiler) {
        const herramientas = alquiler.herramientas.map(function (herramienta) {
            return '<li>' +
                escapar(herramienta.nombre) + ' × ' + herramienta.cantidad +
                ' (' + herramienta.dias + ' días): ' + dinero(herramienta.subtotal) +
                '</li>';
        }).join('');

        // pagado viene de MySQL como texto ("0" o "1"): hay que convertirlo.
        const cobrado = Number(alquiler.pagado) === 1;
        let pago = '';

        if (alquiler.estado !== 'cancelado') {
            pago = cobrado
                ? '<span class="etiqueta estado-pagado">Pagado</span>'
                : '<span class="etiqueta estado-pendiente">Sin pagar</span>';
        }

        return `
            <article class="tarjeta alquiler-cliente">
                <div class="alquiler-cabecera">
                    <h2>Alquiler #${alquiler.id}</h2>
                    ${etiquetaEstado(alquiler.estado)}
                </div>

                <p class="demo">
                    Del ${fechaCorta(alquiler.fecha_inicio)} al ${fechaCorta(alquiler.fecha_fin)}
                </p>

                <ul>${herramientas}</ul>

                <p class="alquiler-total">
                    Total: <strong>${dinero(alquiler.total)}</strong>
                    ${pago}
                </p>
            </article>
        `;
    }).join('');
}

async function cargar() {
    try {
        const respuesta = await fetch(API_CLIENTE + '?accion=mis_alquileres');
        const datos = await respuesta.json();

        if (!datos.correcto) {
            throw new Error(datos.mensaje || 'No se pudieron cargar tus alquileres.');
        }

        mostrarAlquileres(datos.datos);
    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.classList.add('mensaje-error');
    }
}

cargar();
