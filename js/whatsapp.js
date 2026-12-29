// =============================================================
// MENSAJE DE WHATSAPP
// Arma el texto del pedido y el enlace que abre WhatsApp (wa.me).
// Para cambiar lo que dice el mensaje, edita mensajePedido().
// El número está en js/config.js.
// =============================================================
import { COSTO_ENVIO, WHATSAPP_NUMERO } from './config.js';
import { buscarProducto } from './productos.js';
import { formatearPrecio } from './utils.js';

/** Enlace que abre un chat con nuestro número y, opcionalmente, un texto ya escrito. */
export function enlaceWhatsApp(texto = '') {
    const base = `https://wa.me/${WHATSAPP_NUMERO}`;
    // encodeURIComponent convierte tildes, espacios y saltos de línea a un formato seguro
    // para URL (ej: " " -> "%20"), así el mensaje llega igualito.
    return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/**
 * Texto del pedido, con una línea por producto. "total" es solo el de las prendas; aquí se suma el envío.
 * Cada renglón de la lista del final es un renglón del mensaje; '' deja uno en blanco.
 * En WhatsApp, *texto* entre asteriscos sale en negrita.
 */
export function mensajePedido(items, total, { nombre, ciudad, numeroPedido, reemplazaA }) {
    const lineas = items.map((item) => {
        const producto = buscarProducto(item.id);
        const subtotal = formatearPrecio(producto.precio * item.cantidad);
        return `• ${item.cantidad} x ${producto.nombre} (${item.color}, talla ${item.talla}) - ${subtotal}`;
    });

    return [
        numeroPedido
            ? `¡Hola LzDesing! Quiero hacer el pedido #${numeroPedido}:`
            : '¡Hola LzDesing! Quiero hacer este pedido:',
        // Si cambió el carrito y volvió a pedir, avisamos cuál pedido ya no va.
        ...(reemplazaA ? [`(Reemplaza el pedido #${reemplazaA})`] : []),
        '',
        ...lineas,
        '',
        `Prendas: ${formatearPrecio(total)}`,
        `Envío en Bogotá: ${formatearPrecio(COSTO_ENVIO)}`,
        `*Total: ${formatearPrecio(total + COSTO_ENVIO)}*`,
        '',
        `Nombre: ${nombre}`,
        ...(ciudad ? [`Entrega en Bogotá: ${ciudad}`] : []), // solo si escribió el barrio
        '',
        '¿Me confirman disponibilidad y cómo hago el pago? ¡Gracias!',
    ].join('\n');
}
