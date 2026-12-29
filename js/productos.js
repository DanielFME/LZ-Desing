// =============================================================
// DATOS DE LA TIENDA
// Los productos y el stock se leen de Supabase (tablas productos
// y variantes). Para cambiar precios o stock, edítalos en el panel
// de Supabase → Table Editor. No hace falta tocar este archivo.
//
// La lista de abajo es solo un RESPALDO: se usa si Supabase no
// responde, para que la tienda nunca quede en blanco.
// =============================================================
import { consultar } from './supabase.js';
import { conMuestras } from './muestras.js';

/**
 * Productos de respaldo (misma forma que llega de Supabase).
 * - id:          único y sin espacios (se usa internamente)
 * - categoria:   se usa para los filtros ("Buzos", "Camisetas", ...)
 * - precio:      en pesos, sin puntos (125000 = $125.000)
 * - imagenes:    la primera es la principal
 * - variantes:   cada combinación de color + talla con su stock (0 = agotado)
 *
 * Object.freeze evita que otra parte del código cambie los datos por error.
 */
const PRODUCTOS_RESPALDO = Object.freeze([
    {
        id: 'calle-base',
        nombre: 'Calle Base',
        categoria: 'Buzos',
        precio: 125000,
        descripcion: 'El buzo perfecto pa las noches estrelladas de nuestra fría Bogotá. "Don\'t worry, trust in the process" adelante y el lobo de LzDesing en la espalda.',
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
        descripcion: '¿Estrellas? ¿Gatos? ¿Bogotá eres tú? El lobo de LzDesing bajo el cielo estrellado adelante y la firma de la marca en la espalda.',
        imagenes: ['img/Dise%C3%B1os/IMG-20260811-WA0012.jpg'],
        variantes: [
            { color: 'Negro', talla: 'S', stock: 2 },
            { color: 'Negro', talla: 'M', stock: 4 },
            { color: 'Negro', talla: 'L', stock: 0 },
            { color: 'Negro', talla: 'XL', stock: 2 },
        ],
    },
]);

// ---------- Carga desde Supabase ----------

// La lista que usa toda la tienda. Empieza con el respaldo y se
// reemplaza por la de Supabase cuando esta responde.
let productos = conMuestras(PRODUCTOS_RESPALDO);

/**
 * Trae productos activos con sus variantes en UNA sola consulta.
 * "variantes(color,talla,stock)" le pide a Supabase que junte la
 * tabla relacionada (como un JOIN de SQL).
 * Devuelve true si cargó de Supabase, false si usó el respaldo.
 */
export async function cargarProductos() {
    try {
        const datos = await consultar(
            'productos',
            'select=id,nombre,categoria,precio,descripcion,imagenes,variantes(color,talla,stock)' +
                '&activo=eq.true&order=orden.asc',
        );
        if (!Array.isArray(datos) || datos.length === 0) throw new Error('Sin productos');
        productos = Object.freeze(conMuestras(datos));
        return true;
    } catch (error) {
        console.warn('No pude leer Supabase, uso los productos de respaldo:', error.message);
        return false;
    }
}

// ---------- Consultas sobre los datos ----------

/** Todos los productos cargados. */
export const obtenerProductos = () => productos;

/** Busca un producto por su id. Devuelve undefined si no existe. */
export const buscarProducto = (id) => productos.find((p) => p.id === id);

/** Unidades disponibles de una combinación color + talla. */
export function stockDe(producto, color, talla) {
    const variante = producto.variantes.find((v) => v.color === color && v.talla === talla);
    return variante?.stock ?? 0; // ?. y ?? = "si existe, úsalo; si no, 0"
}

/** true si queda al menos una unidad de cualquier variante. */
export const hayStock = (producto) => producto.variantes.some((v) => v.stock > 0);
