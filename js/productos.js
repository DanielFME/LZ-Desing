// =============================================================
// DATOS DE LA TIENDA
// Este es el único archivo que necesitas tocar para cambiar
// precios, agregar productos o actualizar el stock.
// =============================================================

/** Número de WhatsApp: código de país + número, sin "+" ni espacios. */
export const WHATSAPP_NUMERO = '573007729675';

/**
 * Lista de productos.
 * - id:          único y sin espacios (se usa internamente)
 * - categoria:   se usa para los filtros ("Buzos", "Camisetas", ...)
 * - precio:      en pesos, sin puntos (125000 = $125.000)
 * - imagenes:    la primera es la principal
 * - variantes:   cada combinación de color + talla con su stock (0 = agotado)
 *
 * Object.freeze evita que otra parte del código cambie los datos por error.
 */
export const PRODUCTOS = Object.freeze([
    {
        id: 'calle-base',
        nombre: 'Calle Base',
        categoria: 'Buzos',
        precio: 125000,
        descripcion: 'El buzo perfecto pa las noches estrelladas de nuestra fría Bogotá. "Don\'t worry, trust in the process" adelante y el lobo LZ en la espalda.',
        imagenes: ['img/Dise%C3%B1os/IMG-20260811-WA0010.jpg'],
        variantes: [
            { color: 'Negro', talla: 'S', stock: 3 },
            { color: 'Negro', talla: 'M', stock: 5 },
            { color: 'Negro', talla: 'L', stock: 4 },
            { color: 'Negro', talla: 'XL', stock: 0 },
        ],
    },
    {
        id: 'zona-heavy',
        nombre: 'Zona Heavy',
        categoria: 'Camisetas',
        precio: 85000,
        descripcion: 'Don\'t worry por el estilo. Camiseta oversize con ilustración de playa adelante y el conejo "Don\'t worry" en la espalda.',
        imagenes: ['img/Dise%C3%B1os/IMG-20260811-WA0011.jpg'],
        variantes: [
            { color: 'Blanco', talla: 'S', stock: 4 },
            { color: 'Blanco', talla: 'M', stock: 6 },
            { color: 'Blanco', talla: 'L', stock: 2 },
            { color: 'Blanco', talla: 'XL', stock: 1 },
        ],
    },
    {
        id: 'street-classic',
        nombre: 'Street Classic',
        categoria: 'Buzos',
        precio: 110000,
        descripcion: '¿Estrellas? ¿Gatos? ¿Bogotá eres tú? El lobo LZ bajo el cielo estrellado adelante y "By LZ Design" en la espalda.',
        imagenes: ['img/Dise%C3%B1os/IMG-20260811-WA0012.jpg'],
        variantes: [
            { color: 'Negro', talla: 'S', stock: 2 },
            { color: 'Negro', talla: 'M', stock: 4 },
            { color: 'Negro', talla: 'L', stock: 0 },
            { color: 'Negro', talla: 'XL', stock: 2 },
        ],
    },
]);

// ---------- Consultas sobre los datos ----------

/** Busca un producto por su id. Devuelve undefined si no existe. */
export const buscarProducto = (id) => PRODUCTOS.find((p) => p.id === id);

/** Unidades disponibles de una combinación color + talla. */
export function stockDe(producto, color, talla) {
    const variante = producto.variantes.find((v) => v.color === color && v.talla === talla);
    return variante?.stock ?? 0; // ?. y ?? = "si existe, úsalo; si no, 0"
}

/** true si queda al menos una unidad de cualquier variante. */
export const hayStock = (producto) => producto.variantes.some((v) => v.stock > 0);
