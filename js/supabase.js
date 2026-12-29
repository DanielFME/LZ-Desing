// =============================================================
// CLIENTE MÍNIMO DE SUPABASE
// Supabase expone la base de datos como una API web (REST).
// En vez de cargar su librería, hablamos con ella usando fetch,
// así ves exactamente qué se pide y qué se recibe.
// =============================================================
import { SUPABASE_URL, SUPABASE_CLAVE_PUBLICA } from './config.js';

const ESPERA_MAXIMA_MS = 6000; // si Supabase no responde en 6 s, seguimos sin él

/**
 * Hace una petición a Supabase y devuelve la respuesta ya convertida en datos.
 * Las tres funciones de abajo la usan; el resto del código no la ve.
 */
async function pedir(ruta, opciones = {}) {
    const respuesta = await fetch(`${SUPABASE_URL}${ruta}`, {
        ...opciones,
        headers: {
            apikey: SUPABASE_CLAVE_PUBLICA,
            'Content-Type': 'application/json',
            ...opciones.headers,
        },
        signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
    });

    if (!respuesta.ok) {
        // Supabase devuelve el error en JSON con un campo "message".
        const detalle = await respuesta.json().catch(() => ({}));
        const error = new Error(detalle.message ?? `Error ${respuesta.status}`);
        error.codigo = detalle.code; // 'P0001' = error lanzado a propósito con RAISE EXCEPTION
        throw error;
    }
    return respuesta.json();
}

/**
 * Lee datos de una tabla.
 * Ejemplo: consultar('productos', 'select=*&activo=eq.true')
 * La sintaxis de filtros es la de PostgREST: https://postgrest.org
 */
export const consultar = (tabla, filtros = '') => pedir(`/rest/v1/${tabla}?${filtros}`);

/** Ejecuta una función de la base de datos (las "RPC"). */
export const llamarFuncion = (nombre, argumentos) =>
    pedir(`/rest/v1/rpc/${nombre}`, { method: 'POST', body: JSON.stringify(argumentos) });

/**
 * Lista los archivos de un "bucket" de Supabase Storage (el disco de archivos).
 * Para que funcione, el bucket necesita una policy de lectura (ver esquema.sql).
 */
export const listarArchivos = (bucket, opciones = {}) =>
    pedir(`/storage/v1/object/list/${bucket}`, {
        method: 'POST',
        body: JSON.stringify({ prefix: '', ...opciones }),
    });
