// Convierte un <select> en un selector con buscador integrado: un solo campo
// donde se escribe para filtrar y se elige de la lista desplegable.
//
// El <select> original queda oculto y sigue siendo el que guarda el valor, así
// que select.value, el evento "change" y el reinicio del formulario funcionan
// igual que antes. Sirve para cualquier select, aunque sus opciones se
// carguen o cambien después.
//
// Uso: const buscador = agregarBuscadorSelect(document.getElementById("cliente_id"));
//      buscador.limpiar();   // vuelve a mostrar en el campo lo que tiene el select

(function () {

    const MAXIMO_RESULTADOS = 100;

    let contador = 0;

    function inyectarEstilos() {

        if (document.getElementById("estilos-buscador-select")) return;

        const estilos = document.createElement("style");

        estilos.id = "estilos-buscador-select";

        estilos.textContent = `
            .combo-select {
                position: relative;
                display: block;
                width: 100%;
                max-width: 420px;
            }

            .combo-select > input.buscador-select {
                width: 100%;
                box-sizing: border-box;
                padding-right: 32px;
                background: #fff url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%2364748b' stroke-width='2'/></svg>") no-repeat right 12px center;
            }

            .combo-select > ul.lista-buscador-select {
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                z-index: 1100;
                max-height: 240px;
                overflow-y: auto;
                margin: 4px 0 0;
                padding: 4px 0;
                list-style: none;
                background: #fff;
                border: 1px solid #cbd5e1;
                border-radius: 6px;
                box-shadow: 0 8px 24px #0002;
            }

            .combo-select > ul.lista-buscador-select[hidden] {
                display: none;
            }

            .lista-buscador-select li {
                padding: 8px 12px;
                cursor: pointer;
            }

            .lista-buscador-select li:hover,
            .lista-buscador-select li.activo {
                background: #e8f0fe;
            }

            .lista-buscador-select li.elegido {
                font-weight: 700;
            }

            .lista-buscador-select li.aviso {
                color: #64748b;
                cursor: default;
                font-size: 0.9rem;
            }

            .lista-buscador-select li.aviso:hover {
                background: none;
            }
        `;

        document.head.appendChild(estilos);
    }

    function normalizar(texto) {

        return String(texto ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();
    }

    window.agregarBuscadorSelect = function (select) {

        inyectarEstilos();

        contador++;

        const idBase = (select.id || "combo") + "-buscador-" + contador;

        // Se usa la propiedad "value" original del select para no disparar
        // nuestro propio aviso al cambiarla desde acá.
        const propiedadValue = Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            "value"
        );

        const leerValor = () => propiedadValue.get.call(select);
        const escribirValor = valor => propiedadValue.set.call(select, valor);

        // ---------- Elementos ----------

        const envoltorio = document.createElement("div");
        envoltorio.className = "combo-select";

        const input = document.createElement("input");
        input.type = "text";
        input.id = idBase;
        input.className = "buscador-select";
        input.autocomplete = "off";
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-expanded", "false");
        input.setAttribute("aria-controls", idBase + "-lista");

        const lista = document.createElement("ul");
        lista.id = idBase + "-lista";
        lista.className = "lista-buscador-select";
        lista.setAttribute("role", "listbox");
        lista.hidden = true;

        envoltorio.appendChild(input);
        envoltorio.appendChild(lista);

        select.parentNode.insertBefore(envoltorio, select);

        // El select queda oculto; el campo nuevo toma su lugar.
        select.style.display = "none";
        select.tabIndex = -1;
        select.setAttribute("aria-hidden", "true");

        // La validación "obligatorio" pasa al campo visible.
        const esObligatorio = select.required;
        select.required = false;

        if (select.id) {

            const etiqueta = document.querySelector(`label[for="${select.id}"]`);

            if (etiqueta) etiqueta.htmlFor = input.id;
        }

        // ---------- Estado ----------

        let opciones = [];
        let visibles = [];
        let abierta = false;
        let indiceActivo = -1;

        function leerOpciones() {

            opciones = Array.from(select.options).map(opcion => ({
                valor: opcion.value,
                texto: opcion.textContent.trim()
            }));

            const guia = opciones.find(opcion => opcion.valor === "");

            input.placeholder = guia ? guia.texto : "Buscar...";
        }

        function textoElegido() {

            const valor = leerValor();

            if (!valor) return "";

            const opcion = opciones.find(o => o.valor === valor);

            return opcion ? opcion.texto : "";
        }

        function actualizarValidez() {

            input.setCustomValidity(
                esObligatorio && !leerValor()
                    ? "Elegí una opción de la lista."
                    : ""
            );
        }

        // Muestra en el campo lo que tiene elegido el select.
        function sincronizar() {

            input.value = textoElegido();
            actualizarValidez();
        }

        // ---------- Lista desplegable ----------

        function dibujarLista(consulta) {

            const buscado = normalizar(consulta);
            const valorActual = leerValor();

            const coincidencias = opciones.filter(opcion =>
                opcion.valor !== "" &&
                normalizar(opcion.texto).includes(buscado)
            );

            const recortado = coincidencias.length > MAXIMO_RESULTADOS;

            visibles = coincidencias.slice(0, MAXIMO_RESULTADOS);

            // Sin texto escrito se ofrece también la opción vacía
            // ("Todos los clientes", "Seleccionar cliente"...).
            if (buscado === "") {

                const vacia = opciones.find(opcion => opcion.valor === "");

                if (vacia) visibles.unshift(vacia);
            }

            lista.innerHTML = "";

            visibles.forEach((opcion, posicion) => {

                const item = document.createElement("li");

                item.id = `${idBase}-opcion-${posicion}`;
                item.setAttribute("role", "option");
                item.dataset.posicion = posicion;
                item.textContent = opcion.texto;

                if (opcion.valor === valorActual) {
                    item.classList.add("elegido");
                    item.setAttribute("aria-selected", "true");
                }

                lista.appendChild(item);
            });

            if (coincidencias.length === 0) {

                const aviso = document.createElement("li");

                aviso.className = "aviso";
                aviso.textContent = "Sin resultados";

                lista.appendChild(aviso);
            }

            if (recortado) {

                const aviso = document.createElement("li");

                aviso.className = "aviso";
                aviso.textContent =
                    `Mostrando los primeros ${MAXIMO_RESULTADOS}. Seguí escribiendo para acotar.`;

                lista.appendChild(aviso);
            }

            // Con texto escrito se marca la primera coincidencia; sin texto,
            // la opción que ya estaba elegida.
            if (buscado !== "") {
                indiceActivo = visibles.length > 0 ? 0 : -1;
            } else {
                indiceActivo = visibles.findIndex(o => o.valor === valorActual);
            }

            marcarActivo();
        }

        function marcarActivo() {

            Array.from(lista.querySelectorAll("li[role='option']"))
                .forEach((item, posicion) => {

                    const activo = posicion === indiceActivo;

                    item.classList.toggle("activo", activo);

                    if (activo) {
                        input.setAttribute("aria-activedescendant", item.id);
                        item.scrollIntoView({ block: "nearest" });
                    }
                });

            if (indiceActivo < 0) {
                input.removeAttribute("aria-activedescendant");
            }
        }

        function abrir() {

            if (abierta) return;

            abierta = true;
            lista.hidden = false;
            input.setAttribute("aria-expanded", "true");

            dibujarLista("");
        }

        function cerrar() {

            abierta = false;
            lista.hidden = true;
            input.setAttribute("aria-expanded", "false");

            sincronizar();
        }

        function elegir(valor) {

            const cambio = leerValor() !== valor;

            escribirValor(valor);

            cerrar();

            if (cambio) {
                select.dispatchEvent(new Event("change", { bubbles: true }));
            }
        }

        function mover(paso) {

            if (visibles.length === 0) return;

            indiceActivo = indiceActivo < 0
                ? (paso > 0 ? 0 : visibles.length - 1)
                : (indiceActivo + paso + visibles.length) % visibles.length;

            marcarActivo();
        }

        // ---------- Eventos del campo ----------

        input.addEventListener("focus", () => {

            input.select();
            abrir();
        });

        input.addEventListener("click", abrir);

        input.addEventListener("input", () => {

            if (!abierta) {

                abierta = true;
                lista.hidden = false;
                input.setAttribute("aria-expanded", "true");
            }

            dibujarLista(input.value);
        });

        input.addEventListener("keydown", evento => {

            switch (evento.key) {

                case "ArrowDown":
                    evento.preventDefault();
                    if (!abierta) abrir(); else mover(1);
                    break;

                case "ArrowUp":
                    evento.preventDefault();
                    if (!abierta) abrir(); else mover(-1);
                    break;

                case "Enter":
                    // Enter no debe enviar el formulario.
                    evento.preventDefault();

                    if (abierta && indiceActivo >= 0 && visibles[indiceActivo]) {
                        elegir(visibles[indiceActivo].valor);
                    }
                    break;

                case "Escape":
                    if (abierta) {
                        evento.preventDefault();
                        cerrar();
                    }
                    break;
            }
        });

        input.addEventListener("blur", () => {

            if (!abierta) return;

            // Si se borra todo el texto y se sale del campo, se quita la elección.
            if (input.value.trim() === "" && leerValor() !== "") {
                elegir("");
                return;
            }

            cerrar();
        });

        // mousedown (y no click) para que el campo no pierda el foco antes de elegir.
        lista.addEventListener("mousedown", evento => {

            evento.preventDefault();

            const item = evento.target.closest("li[role='option']");

            if (!item) return;

            const opcion = visibles[Number(item.dataset.posicion)];

            if (opcion) elegir(opcion.valor);
        });

        // ---------- Cambios hechos desde afuera ----------

        // Cuando otro código hace select.value = "...", el campo se actualiza.
        Object.defineProperty(select, "value", {
            configurable: true,
            get() {
                return leerValor();
            },
            set(valor) {
                escribirValor(valor);
                sincronizar();
            }
        });

        // Cuando otro código carga o reemplaza las opciones.
        new MutationObserver(() => {

            leerOpciones();
            sincronizar();

            if (abierta) dibujarLista(input.value);

        }).observe(select, { childList: true });

        // Al reiniciar el formulario, el select vuelve a su estado inicial.
        if (select.form) {
            select.form.addEventListener("reset", () => setTimeout(sincronizar, 0));
        }

        leerOpciones();
        sincronizar();

        return {
            input,
            limpiar() {
                cerrar();
            }
        };
    };

})();
