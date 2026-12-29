// =============================================================
// INTERFAZ: LA HISTORIA ABIERTA
// Muestra los videos a pantalla completa, uno tras otro, como las
// historias de Instagram. Los círculos están en js/ui/videos.js.
// HTML: sección HISTORIA ABIERTA · Estilos: css/07-videos.css
// =============================================================
import { abrirVentana } from './ventanas.js';
import { $ } from '../utils.js';

const PULSACION_LARGA_MS = 250; // más que esto = "dejó el dedo puesto" (pausa), no un toque

// ---------- Partes del visor ----------
const dialogo = $('[data-visor]');
const video = $('[data-visor-video]', dialogo);
const barras = $('[data-visor-barras]', dialogo);
const botonPausa = $('[data-visor-pausa]', dialogo);
const botonSonido = $('[data-visor-sonido]', dialogo);
const botonPrenda = $('[data-visor-prenda]', dialogo);

// ---------- Estado ----------
let historias = [];
let actual = 0;
let opciones = {}; // las funciones que nos pasa videos.js

/**
 * Abre el visor en la historia número "indice".
 * @param {object[]} lista los videos de cargarVideos(), cada uno con su texto "cuando"
 * @param {number} indice
 * @param {{ alVer: (historia: object) => void, alElegirProducto: (id: string) => void }} funciones
 */
export function abrirHistorias(lista, indice, funciones) {
    historias = lista;
    opciones = funciones;
    barras.replaceChildren(
        ...historias.map(() => {
            const barra = document.createElement('div');
            barra.className = 'visor__barra';
            const avance = document.createElement('div');
            avance.className = 'visor__avance';
            barra.append(avance);
            return barra;
        }),
    );
    abrirVentana(dialogo);
    mostrar(indice);
}

/** Pone una historia. Si ya no hay más, cierra. */
function mostrar(indice) {
    if (indice >= historias.length) {
        dialogo.close();
        return;
    }
    actual = Math.max(indice, 0);
    const historia = historias[actual];

    // Las anteriores salen llenas; esta y las que siguen, vacías.
    [...barras.children].forEach((barra, i) => llenar(barra, i < actual ? 1 : 0));

    $('[data-visor-cuando]', dialogo).textContent = historia.cuando;
    $('[data-visor-frase]', dialogo).textContent = historia.frase;
    botonPrenda.hidden = !historia.producto;
    if (historia.producto) botonPrenda.textContent = `Ver ${historia.producto.nombre}`;

    video.src = historia.url;
    reproducir();
    opciones.alVer(historia);
}

const llenar = (barra, parte) => {
    barra.firstElementChild.style.transform = `scaleX(${parte})`;
};

/** Empieza con sonido. Si el navegador no lo permite, sigue en silencio. */
async function reproducir() {
    try {
        await video.play();
    } catch (error) {
        if (error.name !== 'NotAllowedError' || video.muted) return;
        video.muted = true;
        video.play().catch(() => {}); // si tampoco se puede, queda el botón "Seguir"
    }
}

// ---------- Lo que va pasando en el video ----------
video.addEventListener('timeupdate', () => {
    const barra = barras.children[actual];
    if (barra && video.duration) llenar(barra, video.currentTime / video.duration);
});
video.addEventListener('ended', () => mostrar(actual + 1));
// Si este navegador no puede con el video, pasa al siguiente.
video.addEventListener('error', () => {
    if (dialogo.open) mostrar(actual + 1);
});

const pintarPausa = () => {
    botonPausa.textContent = video.paused ? 'Seguir' : 'Pausar';
};
video.addEventListener('play', pintarPausa);
video.addEventListener('pause', pintarPausa);
video.addEventListener('volumechange', () => {
    botonSonido.textContent = video.muted ? 'Sonido' : 'Silenciar';
});

// ---------- Botones ----------
const alternarPausa = () => (video.paused ? reproducir() : video.pause());

botonPausa.addEventListener('click', alternarPausa);
botonSonido.addEventListener('click', () => {
    video.muted = !video.muted;
});
$('[data-visor-cerrar]', dialogo).addEventListener('click', () => dialogo.close());
botonPrenda.addEventListener('click', () => {
    const { id } = historias[actual].producto;
    dialogo.close();
    opciones.alElegirProducto(id);
});

// ---------- Tocar a los lados, o dejar el dedo puesto ----------
function conectarZona(zona, paso) {
    let inicio = 0;
    let fueLarga = false;
    let ibaSonando = false;

    zona.addEventListener('pointerdown', () => {
        inicio = Date.now();
        fueLarga = false;
        ibaSonando = !video.paused;
        video.pause();
    });
    const soltar = () => {
        if (!inicio) return;
        fueLarga = Date.now() - inicio > PULSACION_LARGA_MS;
        inicio = 0;
        if (ibaSonando) reproducir();
    };
    for (const evento of ['pointerup', 'pointercancel', 'pointerleave']) zona.addEventListener(evento, soltar);
    zona.addEventListener('contextmenu', (evento) => evento.preventDefault());

    // "click" llega después de soltar (y también con el teclado).
    zona.addEventListener('click', () => {
        if (!fueLarga) mostrar(actual + paso);
        fueLarga = false;
    });
}
conectarZona($('[data-visor-antes]', dialogo), -1);
conectarZona($('[data-visor-despues]', dialogo), +1);

// Flechas del teclado.
dialogo.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowRight') mostrar(actual + 1);
    if (evento.key === 'ArrowLeft') mostrar(actual - 1);
});

// Al cerrar por cualquier camino, el video se apaga y deja de descargarse.
dialogo.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
});
