// =============================================================
// INTERFAZ: VIDEOS
// Pinta los círculos de "Día a día". Al tocar uno se abre la historia.
// HTML: sección VIDEOS y plantilla-circulo · Estilos: css/07-videos.css
// De dónde salen los videos y sus frases: js/videos.js.
// El video a pantalla completa: js/ui/historia.js.
// =============================================================
import { cargarVideos, historiasDeEjemplo } from '../videos.js';
import { abrirHistorias } from './historia.js';
import { $, clonarPlantilla } from '../utils.js';

const CLAVE_VISTAS = 'lz-historias-vistas-v1';

/** Las historias que este cliente ya vio (para pintar el aro gris). */
function leerVistas() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_VISTAS));
        return new Set(Array.isArray(guardado) ? guardado : []);
    } catch {
        return new Set();
    }
}

function guardarVistas(vistas) {
    try {
        localStorage.setItem(CLAVE_VISTAS, JSON.stringify([...vistas]));
    } catch {
        // Sin almacenamiento: el aro gris dura mientras la página esté abierta.
    }
}

/**
 * Enciende la sección. "alElegirProducto" se llama al tocar "Ver" la prenda.
 * @param {{ alElegirProducto: (id: string) => void }} opciones
 */
export async function iniciarVideos({ alElegirProducto }) {
    const lista = $('[data-historias]');
    const vacio = $('[data-historias-vacio]');

    let historias = [];
    let probamosEjemplos = false;
    const vistas = leerVistas();
    const circulos = new Map(); // historia → su botón

    // Muestra el mensaje "muy pronto" si no quedó ninguna historia.
    const revisarVacio = () => {
        lista.hidden = historias.length === 0;
        vacio.hidden = historias.length > 0;
    };

    function pintar(videos) {
        historias = videos.map((video) => ({
            ...video,
            cuando: video.fecha ? haceCuanto(video.fecha) : '',
        }));
        lista.replaceChildren(...historias.map(crearCirculo));
        revisarVacio();
    }
    pintar(await cargarVideos());

    // Copia la plantilla y la llena con los datos de UNA historia.
    function crearCirculo(historia) {
        const elemento = clonarPlantilla('plantilla-circulo');
        const boton = $('.circulo', elemento);
        circulos.set(historia, boton);

        // Debajo del círculo: la frase, o la prenda, o hace cuánto se subió.
        const texto = historia.frase || historia.producto?.nombre || historia.cuando || 'LzDesing';
        $('.circulo__texto', boton).textContent = texto;
        boton.setAttribute('aria-label', `Ver historia: ${texto}`);
        boton.classList.toggle('circulo--vista', vistas.has(historia.url));
        boton.addEventListener('click', () =>
            abrirHistorias(historias, historias.indexOf(historia), { alVer, alElegirProducto }),
        );

        // "#t=0.1" hace que el navegador muestre el primer cuadro como portada.
        const portada = $('video', boton);
        // Si el celular grabó en un formato que este navegador no reproduce,
        // quitamos el círculo en vez de mostrar uno roto.
        portada.addEventListener('error', () => {
            historias = historias.filter((otra) => otra !== historia);
            elemento.remove();
            // Si ninguno de los subidos sirvió, salen los de ejemplo (una sola vez).
            if (historias.length === 0 && !probamosEjemplos) {
                probamosEjemplos = true;
                pintar(historiasDeEjemplo());
            } else revisarVacio();
        });
        portada.src = `${historia.url}#t=0.1`;
        return elemento;
    }

    function alVer(historia) {
        circulos.get(historia).classList.add('circulo--vista');
        vistas.add(historia.url);
        guardarVistas(vistas);
    }
}

// Intl.RelativeTimeFormat arma "hace 3 días" en español sin librerías.
const relativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

/** Fecha → "hoy", "ayer", "hace 5 días", "hace 2 semanas"... */
function haceCuanto(fecha) {
    const dias = Math.round((fecha - Date.now()) / 86_400_000); // negativo = en el pasado
    if (dias > -7) return relativo.format(dias, 'day');
    if (dias > -30) return relativo.format(Math.round(dias / 7), 'week');
    if (dias > -365) return relativo.format(Math.round(dias / 30), 'month');
    return relativo.format(Math.round(dias / 365), 'year');
}
