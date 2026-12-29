// =============================================================
// INTERFAZ: VENTANAS Y BOTÓN DE ATRÁS
// En el celular, "atrás" debe cerrar la ventana abierta (detalle,
// carrito...), no sacar al cliente de la tienda.
//
// Cómo funciona: al abrir una ventana agregamos un paso al historial
// del navegador. "Atrás" gasta ese paso y nosotros cerramos la ventana.
// Si se cierra con la ✕, gastamos el paso nosotros mismos.
// =============================================================

const CERRADA = 'close'; // evento que lanza <dialog> al cerrarse, por cualquier camino
const conectadas = new Set(); // ventanas que ya abrimos alguna vez
let alVolver = null; // lo que toca hacer cuando la ventana ya esté cerrada

/** ¿Estamos parados en el paso extra del historial? */
const hayPaso = () => history.state?.ventana === true;
const hayAbierta = () => [...conectadas].some((ventana) => ventana.open);

function agregarPaso() {
    history.scrollRestoration = 'manual'; // que "atrás" no mueva la página de lugar
    history.pushState({ ventana: true }, '');
}

/** Abre un <dialog> y deja listo el botón de atrás. Úsala en vez de showModal(). */
export function abrirVentana(dialogo) {
    if (!conectadas.has(dialogo)) {
        conectadas.add(dialogo);
        dialogo.addEventListener(CERRADA, alCerrarse);
        // Tocar el fondo oscuro (fuera de la caja) también cierra.
        dialogo.addEventListener('click', (evento) => {
            if (evento.target === dialogo) dialogo.close();
        });
    }
    if (!dialogo.open) dialogo.showModal();
    if (!hayPaso()) agregarPaso();
}

/** Cierra la ventana y, cuando el historial ya esté en su sitio, ejecuta "despues". */
export function cerrarVentana(dialogo, despues = null) {
    alVolver = despues;
    dialogo.close();
}

function alCerrarse() {
    if (hayAbierta()) return; // se pasó de una ventana a otra: el paso sigue sirviendo
    if (hayPaso()) history.back(); // termina en "popstate", abajo
    else terminar();
}

function terminar() {
    history.scrollRestoration = 'auto';
    const accion = alVolver;
    alVolver = null;
    accion?.();
}

// "popstate" = el navegador se movió en el historial (botón de atrás o history.back()).
window.addEventListener('popstate', () => {
    if (hayPaso()) return;
    if (!hayAbierta()) {
        terminar();
        return;
    }
    for (const ventana of conectadas) if (ventana.open) ventana.close();
});
