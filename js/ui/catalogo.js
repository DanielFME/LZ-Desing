// Pinta los filtros y las tarjetas de productos.
import { obtenerProductos, hayStock } from '../productos.js';
import { $, clonarPlantilla, crearOpcion, formatearPrecio, unicos } from '../utils.js';

const TODOS = 'Todos';

/**
 * @param {{ alElegirProducto: (id: string) => void }} opciones
 */
export function iniciarCatalogo({ alElegirProducto }) {
    const contenedorFiltros = $('[data-filtros]');
    const lista = $('[data-catalogo]');
    let categoriaActiva = TODOS;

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

    function pintarProductos() {
        const visibles = obtenerProductos().filter(
            (p) => categoriaActiva === TODOS || p.categoria === categoriaActiva,
        );
        lista.replaceChildren(...visibles.map(crearTarjeta));
    }

    function crearTarjeta(producto) {
        const tarjeta = clonarPlantilla('plantilla-producto');
        const tallas = unicos(producto.variantes.map((v) => v.talla));
        const agotado = !hayStock(producto);

        const imagen = $('.producto__imagen', tarjeta);
        imagen.src = producto.imagenes[0];
        imagen.alt = `${producto.nombre}, ${producto.categoria.toLowerCase()} de LZ Design`;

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

    lista.addEventListener('click', (evento) => {
        const boton = evento.target.closest('[data-id]');
        if (boton) alElegirProducto(boton.dataset.id);
    });

    pintarFiltros();
    pintarProductos();
}
