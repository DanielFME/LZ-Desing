// =============================================================
// VIDEOS DE LA ROPA
// Los videos viven en Supabase Storage, en el "bucket" (carpeta)
// llamado "videos". Para publicar uno NO hay que tocar código:
// se sube el archivo en el panel de Supabase y aparece solo.
//
// Truco para enlazar un video a una prenda: que el nombre del
// archivo EMPIECE con el id del producto. Ejemplos:
//   calle-base.mp4        → muestra el botón "Ver prenda" de Calle Base
//   calle-base-2.mp4      → también (otro video de la misma prenda)
//   vid_20261201.mp4      → se muestra sin enlace (video general)
// =============================================================
import { SUPABASE_URL } from './config.js';
import { listarArchivos } from './supabase.js';
import { obtenerProductos } from './productos.js';

export const BUCKET_VIDEOS = 'videos';
const MAXIMO_VIDEOS = 24;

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

/**
 * Trae la lista de videos, del más nuevo al más viejo.
 * Devuelve [] si no hay videos o si Supabase no responde:
 * en ese caso la página muestra el mensaje de "muy pronto".
 */
export async function cargarVideos() {
    try {
        const archivos = await listarArchivos(BUCKET_VIDEOS, {
            limit: 100,
            sortBy: { column: 'created_at', order: 'desc' },
        });
        return archivos
            .filter((archivo) => archivo.id && esVideo(archivo)) // id null = es una subcarpeta
            .slice(0, MAXIMO_VIDEOS)
            .map((archivo) => ({
                url: urlPublica(archivo.name),
                producto: productoDelArchivo(archivo.name) ?? null,
            }));
    } catch (error) {
        console.warn('No pude leer los videos de Supabase:', error.message);
        return [];
    }
}
