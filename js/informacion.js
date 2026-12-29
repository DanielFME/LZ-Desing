// =============================================================
// CORTE, MEDIDAS, ENVÍOS, PAGOS Y CAMBIOS
// Escribe aquí lo que el cliente quiere saber antes de pedir.
// Lo que dejes vacío NO se muestra en la tienda.
//
//   - Corte, medidas, envíos, pagos y cambios salen al abrir una prenda.
//   - Envíos y pagos salen también en el carrito.
// =============================================================

/**
 * Textos. Escribe entre las comillas invertidas ` `; puedes usar varios renglones.
 * Ejemplo:  envios: `Bogotá: 1 a 2 días.
 *                    Resto del país: 3 a 5 días.`,
 */
export const INFORMACION = {
    corte: `Corte oversize: la prenda queda ancha y suelta.`,
    envios: `Entregamos solo en Bogotá, por ahora.
             Cuesta $8.000 y llega en 2 a 3 días.`,
    pagos: `Nequi, Daviplata, transferencia o efectivo contra entrega.
            Por ahora no recibimos tarjeta.`,
    cambios: `Tienes 3 días desde que recibes tu pedido para pedir cambio de talla. El envío del cambio lo pagas tú.
              Si llega con hilos sueltos o un error de fabricación, escríbenos en esos mismos 3 días y lo arreglamos sin costo, con envío incluido.
              Esto no quita los demás derechos que te da la ley como consumidor.`,
};

/**
 * Guía general de tallas. Son medidas del CUERPO, de referencia y aproximadas:
 * no son las medidas exactas de cada prenda. Cuando midas tus prendas, cambia
 * aquí la nota, los títulos y los números. Si dejas "filas" vacío ([]), no sale.
 */
export const GUIA_TALLAS = {
    nota: `Guía general aproximada; puede variar según la prenda.
           Mide el contorno de tu pecho, por la parte más ancha. ¿Entre dos tallas o con dudas? Pregúntame.`,
    titulos: ['Talla', 'Contorno de pecho'],
    filas: [
        ['S', '88 a 96 cm'],
        ['M', '96 a 104 cm'],
        ['L', '104 a 112 cm'],
        ['XL', '112 a 124 cm'],
    ],
};
