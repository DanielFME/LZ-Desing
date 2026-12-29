// =============================================================
// VIDEOS DE LA ROPA
// Los videos viven en Supabase Storage, en el "bucket" (carpeta)
// llamado "videos". Para publicar uno NO hay que tocar código:
// se sube el archivo en el panel de Supabase y aparece solo.
//
// Son videos cortos del día a día (gym, calle, casa) con la ropa
// puesta. El NOMBRE del archivo es opcional, pero sirve para dos cosas:
//
//   1. Si EMPIEZA con el id de un producto → botón para ver esa prenda.
//   2. Las palabras que siguen → frase corta en la historia.
//
//   rumbo-al-gym.mp4               → frase "Rumbo al gym", sin prenda
//   calle-base-rumbo-al-gym.mp4    → frase "Rumbo al gym" + botón de Calle Base
//   calle-base.mp4                 → solo el botón de Calle Base
//   VID_20261201_0815.mp4          → nombre de la cámara: sin frase ni botón
// =============================================================
import { SUPABASE_URL } from './config.js';
import { listarArchivos } from './supabase.js';
import { obtenerProductos } from './productos.js';

export const BUCKET_VIDEOS = 'videos';
/** Historias de ejemplo mientras no hay videos. Cambia true por false para quitarlas. */
const MOSTRAR_EJEMPLOS = true;

const MAXIMO_VIDEOS = 24; // cuántos se muestran como máximo (los más nuevos)

/** Dirección pública de un archivo del bucket (encodeURIComponent por si tiene espacios o tildes). */
const urlPublica = (nombre) =>
    `${SUPABASE_URL}/storage/v1/object/public/${BUCKET_VIDEOS}/${encodeURIComponent(nombre)}`;

/** ¿El archivo es un video? Miramos el tipo que guardó Supabase y, por si acaso, la extensión. */
const esVideo = (archivo) =>
    archivo.metadata?.mimetype?.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(archivo.name);

/**
 * Busca la prenda cuyo id coincide con el inicio del nombre del archivo.
 * Si hay varias (ej. "calle" y "calle-base"), gana la más larga.
 */
function productoDelArchivo(nombre) {
    const base = nombre.toLowerCase();
    return obtenerProductos()
        .filter((p) => base === p.id || base.startsWith(`${p.id}.`) || base.startsWith(`${p.id}-`) || base.startsWith(`${p.id}_`))
        .sort((a, b) => b.id.length - a.id.length)[0];
}

/** Nombres que pone la cámara o WhatsApp solos: no sirven como frase. */
const NOMBRE_DE_CAMARA = /^(vid|img|pxl|whatsapp|screen|grabaci|trim)|\d{6,}/i;

/**
 * Convierte el nombre del archivo en una frase legible.
 * "calle-base-rumbo_al-gym.mp4" con producto calle-base → "Rumbo al gym"
 */
function fraseDelArchivo(nombre, producto) {
    let texto = nombre.replace(/\.[^.]+$/, ''); // quita la extensión (.mp4)
    if (producto) texto = texto.slice(producto.id.length);
    texto = texto.replace(/[-_]+/g, ' ').replace(/\s\d{1,2}$/, '').trim(); // "-2" al final = otro video, no frase
    if (!/[a-záéíóúñ]/i.test(texto) || NOMBRE_DE_CAMARA.test(texto)) return '';
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Tres historias hechas con las fotos de las prendas (carpeta img/historias/).
 * Van sin fecha ni frase: debajo del círculo sale el nombre de la prenda.
 */
const historiasDeEjemplo = () =>
    ['calle-base', 'zona-heavy', 'street-classic']
        .map((id) => ({
            url: `img/historias/ejemplo-${id}.mp4`,
            producto: obtenerProductos().find((p) => p.id === id),
            frase: '',
            fecha: null,
        }))
        .filter((historia) => historia.producto); // si la prenda ya no está, su ejemplo tampoco

/**
 * Los videos de la sección. Con el primer video que subas a Supabase,
 * los ejemplos desaparecen solos.
 */
export async function cargarVideos() {
    const subidos = await leerVideosSubidos();
    if (subidos.length > 0 || !MOSTRAR_EJEMPLOS) return subidos;
    return historiasDeEjemplo();
}

/**
 * Trae la lista de videos de Supabase, del más nuevo al más viejo.
 * Devuelve [] si no hay videos o si Supabase no responde.
 */
async function leerVideosSubidos() {
    try {
        const archivos = await listarArchivos(BUCKET_VIDEOS, {
            limit: 100,
            sortBy: { column: 'created_at', order: 'desc' },
        });
        return archivos
            .filter((archivo) => archivo.id && esVideo(archivo)) // id null = es una subcarpeta
            .slice(0, MAXIMO_VIDEOS)
            .map((archivo) => {
                const producto = productoDelArchivo(archivo.name) ?? null;
                return {
                    url: urlPublica(archivo.name),
                    producto,
                    frase: fraseDelArchivo(archivo.name, producto),
                    fecha: archivo.created_at ? new Date(archivo.created_at) : null,
                };
            });
    } catch (error) {
        console.warn('No pude leer los videos de Supabase:', error.message);
        return [];
    }
}
