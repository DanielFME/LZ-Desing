// Arma el mensaje del pedido y el enlace de WhatsApp (wa.me).
import { WHATSAPP_NUMERO, buscarProducto } from './productos.js';
import { formatearPrecio } from './utils.js';

/** Enlace que abre un chat con nuestro número y, opcionalmente, un texto ya escrito. */
export function enlaceWhatsApp(texto = '') {
    const base = `https://wa.me/${WHATSAPP_NUMERO}`;
    // encodeURIComponent convierte tildes, espacios y saltos de línea a un formato seguro
    // para URL (ej: " " -> "%20"), así el mensaje llega igualito.
    return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}

/** Texto del pedido, con una línea por producto. */
export function mensajePedido(items, total, { nombre, ciudad, numeroPedido }) {
    const lineas = items.map((item) => {
        const producto = buscarProducto(item.id);
        const subtotal = formatearPrecio(producto.precio * item.cantidad);
        return `• ${item.cantidad} x ${producto.nombre} (${item.color}, talla ${item.talla}) - ${subtotal}`;
    });

    return [
        numeroPedido
            ? `¡Hola LZ Design! Quiero hacer el pedido #${numeroPedido}:`
            : '¡Hola LZ Design! Quiero hacer este pedido:',
        '',
        ...lineas,
        '',
        `*Total: ${formatearPrecio(total)}*`,
        '',
        `Nombre: ${nombre}`,
        ...(ciudad ? [`Entrega en: ${ciudad}`] : []), // solo si escribió ciudad
        '',
        '¿Me confirman disponibilidad, forma de pago y envío? ¡Gracias!',
    ].join('\n');
}
