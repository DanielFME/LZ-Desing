// =============================================================
// INTERFAZ: VIDEOS
// Pinta la sección "Día a día". Si no hay videos, la sección queda escondida.
// HTML: sección VIDEOS y plantilla-video · Estilos: css/07-videos.css
// De dónde salen los videos y sus frases: js/videos.js.
// =============================================================
import { cargarVideos } from '../videos.js';
import { $, clonarPlantilla } from '../utils.js';

/**
 * Enciende la sección. "alElegirProducto" se llama al tocar "Ver prenda".
 * @param {{ alElegirProducto: (id: string) => void }} opciones
 */
export async function iniciarVideos({ alElegirProducto }) {
    const lista = $('[data-videos]');
    const seccion = $('[data-seccion-videos]');
    const enlaceMenu = $('[data-enlace-videos]');

    const videos = await cargarVideos();

    // Esconde la sección y su enlace del menú si no quedó ningún video en la lista.
    const revisarVacio = () => {
        const hayVideos = lista.children.length > 0;
        seccion.hidden = !hayVideos;
        enlaceMenu.hidden = !hayVideos;
    };

    lista.replaceChildren(...videos.map(crearTarjeta));
    revisarVacio();

    // Copia la plantilla y la llena con los datos de UN video.
    function crearTarjeta({ url, producto, frase, fecha }) {
        const tarjeta = clonarPlantilla('plantilla-video');
        const video = $('video', tarjeta);

        // "#t=0.1" hace que el navegador muestre el primer cuadro como portada.
        video.src = `${url}#t=0.1`;
        video.setAttribute('aria-label', producto ? `Video de ${producto.nombre}` : 'Video de LzDesing');

        // Si el celular grabó en un formato que este navegador no reproduce,
        // quitamos la tarjeta en vez de mostrar un cuadro roto.
        video.addEventListener('error', () => {
            tarjeta.remove();
            revisarVacio();
        });

        // Etiqueta arriba del video, como en las historias: "Hace 2 días".
        const cuando = $('.video__cuando', tarjeta);
        if (fecha) cuando.textContent = haceCuanto(fecha);
        else cuando.remove();

        // Frase y prenda son opcionales: lo que no haya, se quita.
        const textoFrase = $('.video__frase', tarjeta);
        if (frase) textoFrase.textContent = frase;
        else textoFrase.remove();

        const prenda = $('.video__prenda', tarjeta);
        if (producto) {
            $('.video__nombre', tarjeta).textContent = `Lleva: ${producto.nombre}`;
            $('.video__boton', tarjeta).dataset.id = producto.id;
        } else {
            prenda.remove();
        }
        if (!frase && !producto) $('.video__pie', tarjeta).remove();
        return tarjeta;
    }

    // Que suene un solo video a la vez: al darle play a uno, pausamos los demás.
    // "play" no burbujea, por eso usamos captura (el true del final).
    lista.addEventListener(
        'play',
        (evento) => {
            for (const otro of lista.querySelectorAll('video')) {
                if (otro !== evento.target) otro.pause();
            }
        },
        true,
    );

    // Botón "Ver prenda": pausa los videos y abre el detalle del producto.
    lista.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-id]');
        if (!boton) return;
        for (const video of lista.querySelectorAll('video')) video.pause();
        alElegirProducto(boton.dataset.id);
    });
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
