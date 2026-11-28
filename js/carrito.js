// =============================================================
// ESTADO DEL CARRITO
// Aquí vive la lógica, sin nada de HTML. La interfaz se "suscribe"
// y se vuelve a pintar cada vez que el carrito cambia.
// (Este patrón se llama "observador" y lo usan React, Vue, etc.)
// =============================================================
import { buscarProducto, stockDe } from './productos.js';

const CLAVE_GUARDADO = 'lz-carrito-v1';

/** @type {{id: string, color: string, talla: string, cantidad: number}[]} */
let items = []; // se llena con iniciarCarrito(), cuando ya cargaron los productos
const suscriptores = new Set();

// ---------- Guardar / cargar del navegador ----------

/**
 * Lee el carrito guardado. Nunca confiamos en lo que viene de localStorage:
 * alguien pudo editarlo a mano. Por eso validamos cada item contra los datos reales.
 */
function cargar() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO) ?? '[]');
        if (!Array.isArray(guardado)) return [];
        return guardado
            .map(({ id, color, talla, cantidad }) => {
                const producto = buscarProducto(id);
                if (!producto) return null;
                const maximo = stockDe(producto, color, talla);
                const cant = Math.min(Number.parseInt(cantidad, 10) || 0, maximo);
                return cant > 0 ? { id, color, talla, cantidad: cant } : null;
            })
            .filter(Boolean);
    } catch {
        return []; // JSON dañado o almacenamiento bloqueado
    }
}

function guardar() {
    try {
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(items));
    } catch {
        // Modo incógnito estricto: el carrito funciona igual mientras la página esté abierta.
    }
}

function avisarCambio() {
    guardar();
    suscriptores.forEach((funcion) => funcion(obtenerItems()));
}

// ---------- API pública ----------

/** Lee el carrito guardado. Llamar DESPUÉS de cargar los productos (para validar el stock real). */
export function iniciarCarrito() {
    items = cargar();
    avisarCambio();
}

/** Deja el carrito vacío (después de enviar un pedido). */
export function vaciar() {
    items = [];
    avisarCambio();
}

/** Ejecuta `funcion` ahora y cada vez que el carrito cambie. */
export function suscribir(funcion) {
    suscriptores.add(funcion);
    funcion(obtenerItems());
    return () => suscriptores.delete(funcion); // para desuscribirse
}

/** Copia de los items (para que nadie los modifique desde afuera). */
export const obtenerItems = () => items.map((item) => ({ ...item }));

const mismaVariante = (a, b) => a.id === b.id && a.color === b.color && a.talla === b.talla;

/** Cuántas unidades de esa variante ya hay en el carrito. */
export function cantidadEnCarrito(variante) {
    return items.find((item) => mismaVariante(item, variante))?.cantidad ?? 0;
}

/** Cuántas unidades más se pueden agregar sin pasar el stock. */
export function disponibleParaAgregar(variante) {
    const producto = buscarProducto(variante.id);
    if (!producto) return 0;
    return stockDe(producto, variante.color, variante.talla) - cantidadEnCarrito(variante);
}

/** Agrega unidades. Devuelve cuántas se agregaron de verdad. */
export function agregar(variante, cantidad = 1) {
    const aAgregar = Math.min(cantidad, disponibleParaAgregar(variante));
    if (aAgregar <= 0) return 0;

    const existente = items.find((item) => mismaVariante(item, variante));
    if (existente) existente.cantidad += aAgregar;
    else items.push({ ...variante, cantidad: aAgregar });

    avisarCambio();
    return aAgregar;
}

/** Suma o resta unidades. Si llega a 0, se quita del carrito. */
export function cambiarCantidad(variante, delta) {
    const item = items.find((i) => mismaVariante(i, variante));
    if (!item) return;
    if (delta > 0 && disponibleParaAgregar(variante) < delta) return;
    item.cantidad += delta;
    items = items.filter((i) => i.cantidad > 0);
    avisarCambio();
}

export function quitar(variante) {
    items = items.filter((item) => !mismaVariante(item, variante));
    avisarCambio();
}

export const totalUnidades = () => items.reduce((suma, item) => suma + item.cantidad, 0);

export const totalPrecio = () =>
    items.reduce((suma, item) => suma + buscarProducto(item.id).precio * item.cantidad, 0);
