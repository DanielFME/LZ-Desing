// =============================================================
// INTERFAZ: CATÁLOGO
// Pinta los filtros y las tarjetas de productos.
// HTML: sección CATÁLOGO y plantilla-producto
// Estilos: css/06-catalogo.css
// =============================================================
import { obtenerProductos, hayStock } from '../productos.js';
import { enlaceWhatsApp } from '../whatsapp.js';
import { $, ajustarFoto, clonarPlantilla, crearOpcion, formatearPrecio, unicos } from '../utils.js';

// Nombre del filtro que muestra todo.
const TODOS = 'Todos';

// Categorías que salen siempre, aunque todavía no tengan productos.
// Escríbelas IGUAL que en la columna "categoria" de Supabase (con la misma mayúscula).
const CATEGORIAS_FIJAS = ['Deportivo'];

/**
 * Enciende el catálogo. "alElegirProducto" es la función que se llama
 * cuando el cliente toca una tarjeta (main.js le pasa abrirDetalle).
 * @param {{ alElegirProducto: (id: string) => void }} opciones
 */
export function iniciarCatalogo({ alElegirProducto }) {
    const contenedorFiltros = $('[data-filtros]');
    const lista = $('[data-catalogo]');
    const avisoVacio = $('[data-catalogo-vacio]');
    let categoriaActiva = TODOS;

    // Un botón por cada categoría que exista en los productos, más "Todos" y las fijas.
    // unicos() quita los repetidos: cuando haya productos deportivos no salen dos botones.
    // Si en Supabase agregas una categoría nueva, su filtro aparece solo.
    function pintarFiltros() {
        const categorias = unicos([
            TODOS,
            ...obtenerProductos().map((p) => p.categoria),
            ...CATEGORIAS_FIJAS,
        ]);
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

    // Muestra solo los productos de la categoría elegida, o el aviso del gato si no hay ninguno.
    function pintarProductos() {
        const visibles = obtenerProductos().filter(
            // En "Todos" no salen las muestras (js/muestras.js), solo lo que se puede pedir.
            (p) => (categoriaActiva === TODOS ? !p.muestra : p.categoria === categoriaActiva),
        );
        lista.replaceChildren(...visibles.map(crearTarjeta));
        avisoVacio.hidden = visibles.length > 0;
    }

    // Copia la plantilla y la llena con los datos de UN producto.
    function crearTarjeta(producto) {
        const tarjeta = clonarPlantilla('plantilla-producto');
        const agotado = !hayStock(producto);
        // Solo las tallas que sí hay, para que nadie se ilusione con una agotada.
        const tallas = unicos(producto.variantes.filter((v) => v.stock > 0).map((v) => v.talla));

        const imagen = $('.producto__imagen', tarjeta);
        ajustarFoto(imagen);
        imagen.src = producto.imagenes[0];
        imagen.alt = `${producto.nombre}, ${producto.categoria.toLowerCase()} de LzDesing`;

        $('.producto__categoria', tarjeta).textContent = producto.categoria;
        $('.producto__nombre', tarjeta).textContent = producto.nombre;
        $('.producto__tallas', tarjeta).textContent = tallas.join(' · ');
        $('.producto__precio', tarjeta).textContent = formatearPrecio(producto.precio);
        $('.producto__agotado', tarjeta).hidden = !agotado;
        $('.producto__muestra', tarjeta).hidden = !producto.muestra;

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

    // "Avísame cuando llegue": el cliente nos escribe y le respondemos cuando haya.
    $('[data-avisame]').href = enlaceWhatsApp(
        'Hola LzDesing, avísenme cuando lleguen los conjuntos deportivos, por favor.',
    );

    // Primera vez que se pinta, al abrir la página.
    pintarFiltros();
    pintarProductos();
}
