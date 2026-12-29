// =============================================================
// INTERFAZ: CATÁLOGO
// Pinta los filtros y las tarjetas de productos.
// HTML: sección CATÁLOGO y plantilla-producto
// Estilos: css/06-catalogo.css
// =============================================================
import { obtenerProductos, hayStock } from '../productos.js';
import { $, clonarPlantilla, crearOpcion, formatearPrecio, unicos } from '../utils.js';

// Nombre del filtro que muestra todo.
const TODOS = 'Todos';

/**
 * Enciende el catálogo. "alElegirProducto" es la función que se llama
 * cuando el cliente toca una tarjeta (main.js le pasa abrirDetalle).
 * @param {{ alElegirProducto: (id: string) => void }} opciones
 */
export function iniciarCatalogo({ alElegirProducto }) {
    const contenedorFiltros = $('[data-filtros]');
    const lista = $('[data-catalogo]');
    let categoriaActiva = TODOS;

    // Un botón por cada categoría que exista en los productos, más "Todos".
    // Si en Supabase agregas una categoría nueva, su filtro aparece solo.
    function pintarFiltros() {
        const categorias = [TODOS, ...unicos(obtenerProductos().map((p) => p.categoria))];
        const botones = categorias.map((categoria) =>
            crearOpcion({
                texto: categoria,
                activa: categoria === categoriaActiva,
                deshabilitada: false,
                datos: { categoria },
            }),
        );
        contenedorFiltros.replaceChildren(...botones);
    }

    // Muestra solo los productos de la categoría elegida.
    function pintarProductos() {
        const visibles = obtenerProductos().filter(
            (p) => categoriaActiva === TODOS || p.categoria === categoriaActiva,
        );
        lista.replaceChildren(...visibles.map(crearTarjeta));
    }

    // Copia la plantilla y la llena con los datos de UN producto.
    function crearTarjeta(producto) {
        const tarjeta = clonarPlantilla('plantilla-producto');
        const tallas = unicos(producto.variantes.map((v) => v.talla));
        const agotado = !hayStock(producto);

        const imagen = $('.producto__imagen', tarjeta);
        imagen.src = producto.imagenes[0];
        imagen.alt = `${producto.nombre}, ${producto.categoria.toLowerCase()} de LzDesing`;

        $('.producto__categoria', tarjeta).textContent = producto.categoria;
        $('.producto__nombre', tarjeta).textContent = producto.nombre;
        $('.producto__tallas', tarjeta).textContent = tallas.join(' · ');
        $('.producto__precio', tarjeta).textContent = formatearPrecio(producto.precio);
        $('.producto__agotado', tarjeta).hidden = !agotado;

        const boton = $('.producto__boton', tarjeta);
        boton.dataset.id = producto.id;
        boton.disabled = agotado;
        return tarjeta;
    }

    // "Delegación de eventos": un solo listener en el contenedor en vez de uno por botón.
    contenedorFiltros.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-categoria]');
        if (!boton) return;
        categoriaActiva = boton.dataset.categoria;
        pintarFiltros();
        pintarProductos();
    });

    // Tocar una tarjeta abre el detalle de ese producto.
    lista.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-id]');
        if (boton) alElegirProducto(boton.dataset.id);
    });

    // Primera vez que se pinta, al abrir la página.
    pintarFiltros();
    pintarProductos();
}
