// =============================================================
// PEDIDO PENDIENTE
// Al abrir WhatsApp no sabemos si el cliente llegó a enviar el
// mensaje. Por eso guardamos el último pedido: puede abrirlo otra
// vez sin crear un pedido repetido en Supabase.
// =============================================================
import { COSTO_ENVIO } from './config.js';
import * as carrito from './carrito.js';

const CLAVE_GUARDADO = 'lz-pedido-v1';
let pendiente = leer(); // { numero, enlace, huella } o null

function leer() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
        // Lo guardado se puede editar a mano: solo aceptamos enlaces de WhatsApp.
        return guardado?.enlace?.startsWith('https://wa.me/') ? guardado : null;
    } catch {
        return null;
    }
}

function guardar(nuevo) {
    pendiente = nuevo;
    try {
        if (nuevo) localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(nuevo));
        else localStorage.removeItem(CLAVE_GUARDADO);
    } catch {
        // Sin almacenamiento: funciona igual mientras la página esté abierta.
    }
}

/** Resumen del carrito en texto. Si cambia una prenda o un precio, cambia la huella. */
const huellaDelCarrito = () => JSON.stringify([carrito.obtenerItems(), carrito.totalPrecio(), COSTO_ENVIO]);

export const guardarPendiente = ({ numero, enlace }) =>
    guardar({ numero, enlace, huella: huellaDelCarrito() });

export const olvidarPendiente = () => guardar(null);

/** El pedido pendiente, solo si el carrito sigue igual que cuando se hizo. */
export const pedidoSinCambios = () => (pendiente?.huella === huellaDelCarrito() ? pendiente : null);

/** Número del pedido anterior, para avisar que el nuevo lo reemplaza. */
export const numeroAnterior = () => pendiente?.numero ?? null;
