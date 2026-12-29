// =============================================================
// CONJUNTOS DE MUESTRA (beta de "Deportivo")
// Son ejemplos INVENTADOS para ver cómo queda la sección.
// Están ESCONDIDOS: en "Deportivo" sale el botón "Avísame cuando llegue".
// Si los muestras, salen solo al tocar "Deportivo", con el letrero "Muestra",
// y NO se pueden agregar al carrito.
//
// Se quitan solos cuando agregues en Supabase el primer producto
// real con la categoría "Deportivo". Pasos en GUIA.md.
// =============================================================

/** false = sale "Avísame cuando llegue". Cambia a true para ver las muestras. */
const MOSTRAR_MUESTRAS = false;

/** Las tallas de ejemplo, todas del mismo color. */
const tallasDe = (color) => ['S', 'M', 'L', 'XL'].map((talla) => ({ color, talla, stock: 1 }));

/** Qué es cada dato: mira la explicación en js/productos.js. */
const MUESTRAS = [
    {
        id: 'muestra-conjunto-1',
        nombre: 'Conjunto Uno',
        categoria: 'Deportivo',
        precio: 130000,
        descripcion: 'Conjunto de gym para mujer: top y legging. Nombre, precio, color y tallas de ejemplo.',
        imagenes: ['img/muestras/conjunto-1.svg'],
        variantes: tallasDe('Negro'),
        muestra: true,
    },
    {
        id: 'muestra-conjunto-2',
        nombre: 'Conjunto Dos',
        categoria: 'Deportivo',
        precio: 95000,
        descripcion: 'Conjunto de gym para mujer: top de tiras y short. Nombre, precio, color y tallas de ejemplo.',
        imagenes: ['img/muestras/conjunto-2.svg'],
        variantes: tallasDe('Vino tinto'),
        muestra: true,
    },
    {
        id: 'muestra-conjunto-3',
        nombre: 'Conjunto Tres',
        categoria: 'Deportivo',
        precio: 145000,
        descripcion: 'Conjunto de gym para mujer: top de manga larga y legging. Nombre, precio, color y tallas de ejemplo.',
        imagenes: ['img/muestras/conjunto-3.svg'],
        variantes: tallasDe('Verde militar'),
        muestra: true,
    },
];

/** Agrega las muestras a la lista, solo si todavía no hay productos deportivos reales. */
export function conMuestras(productos) {
    const hayReales = productos.some((p) => p.categoria === 'Deportivo');
    return MOSTRAR_MUESTRAS && !hayReales ? [...productos, ...MUESTRAS] : productos;
}
