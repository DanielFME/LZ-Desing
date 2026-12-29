// =============================================================
// CONFIGURACIÓN DE LA TIENDA
// Los datos que cambian de un negocio a otro. Están juntos aquí
// para no tener que buscarlos por todo el código.
// =============================================================

/**
 * Número de WhatsApp que recibe los pedidos:
 * código de país + número, sin "+" ni espacios (57 = Colombia).
 * ⚠️ El número que se LEE en la página está en index.html, sección CONTACTO.
 */
export const WHATSAPP_NUMERO = '573007729675';

/**
 * Lo que cuesta el envío en Bogotá, en pesos y sin puntos (8000 = $8.000).
 * Se suma al total del carrito y al mensaje de WhatsApp.
 * ⚠️ Si lo cambias, cambia también el texto de "envios" en js/informacion.js.
 */
export const COSTO_ENVIO = 8000;

// ---------- Supabase (la base de datos) ----------
// Esta clave es PÚBLICA a propósito (empieza por sb_publishable_):
// la protección real son las reglas RLS de supabase/esquema.sql.
// ⚠️ Nunca pongas aquí la clave secreta (sb_secret_... o service_role).
export const SUPABASE_URL = 'https://scdrzooqhzxlsuweujkq.supabase.co';
export const SUPABASE_CLAVE_PUBLICA = 'sb_publishable__ZOOYmphPKs64_KQQTXx4w_PuvTtveD';
