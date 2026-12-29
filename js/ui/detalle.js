// =============================================================
// INTERFAZ: DETALLE DE PRODUCTO
// La ventana para elegir color, talla y cantidad, y agregar al carrito.
// HTML: sección DETALLE DE PRODUCTO · Estilos: css/11-detalle.css
//
// Cómo funciona: "estado" guarda lo que el cliente va eligiendo.
// Cada clic cambia el estado y vuelve a pintar la ventana.
// =============================================================
import { buscarProducto, stockDe } from '../productos.js';
import * as carrito from '../carrito.js';
import { enlaceWhatsApp } from '../whatsapp.js';
import { mostrarAgregado } from './agregado.js';
import { pintarInformacion } from './informacion.js';
import { abrirVentana } from './ventanas.js';
import { $, crearOpcion, formatearPrecio, unicos } from '../utils.js';

// ---------- Partes de la ventana (los data-... de index.html) ----------
const dialogo = $('[data-detalle]');
const listaColores = $('[data-opciones-color]', dialogo);
const listaTallas = $('[data-opciones-talla]', dialogo);
const textoStock = $('[data-detalle-stock]', dialogo);
const valorCantidad = $('[data-valor]', dialogo);
const botonRestar = $('[data-restar]', dialogo);
const botonSumar = $('[data-sumar]', dialogo);
const botonAgregar = $('[data-agregar]', dialogo);

// ---------- Estado ----------
// Lo que el cliente tiene elegido en este momento.
const estado = { producto: null, color: null, talla: null, cantidad: 1 };

/** La combinación elegida, en el formato que entiende el carrito. */
const varianteActual = () => ({ id: estado.producto.id, color: estado.color, talla: estado.talla });

// ---------- Abrir y pintar ----------

/** Abre la ventana con los datos del producto que tenga ese id. */
export function abrirDetalle(id) {
    const producto = buscarProducto(id);
    if (!producto) return;

    // Empieza con el primer color que tenga unidades y sin talla elegida.
    const primeraConStock = producto.variantes.find((v) => v.stock > 0);
    Object.assign(estado, {
        producto,
        color: (primeraConStock ?? producto.variantes[0]).color,
        talla: null,
        cantidad: 1,
    });

    // Llena la foto y los textos.
    const imagen = $('[data-detalle-imagen]', dialogo);
    imagen.src = producto.imagenes[0];
    imagen.alt = producto.nombre;
    $('[data-detalle-nombre]', dialogo).textContent = producto.nombre;
    $('[data-detalle-precio]', dialogo).textContent = formatearPrecio(producto.precio);
    $('[data-detalle-descripcion]', dialogo).textContent = producto.descripcion;

    pintarInformacion($('[data-detalle-informacion]', dialogo), {
        temas: ['corte', 'envios', 'pagos', 'cambios'],
        conTallas: true,
    });
    $('[data-ayuda-talla]', dialogo).href = enlaceWhatsApp(
        `Hola LzDesing, ¿me ayudan a escoger la talla de ${producto.nombre}?`,
    );

    pintar();
    abrirVentana(dialogo);
    dialogo.scrollTop = 0; // si antes bajó en otra prenda, esta empieza desde arriba
}

/** Pinta los botones de color y talla. Los que no tienen stock salen tachados. */
function pintar() {
    const { producto, color, talla } = estado;
    const colores = unicos(producto.variantes.map((v) => v.color));
    const tallas = unicos(producto.variantes.filter((v) => v.color === color).map((v) => v.talla));

    // Con un solo color no hay nada que elegir: se escribe junto a la categoría.
    $('[data-grupo-color]', dialogo).hidden = colores.length === 1;
    $('[data-detalle-categoria]', dialogo).textContent =
        colores.length === 1 ? `${producto.categoria} · ${color}` : producto.categoria;

    listaColores.replaceChildren(
        ...colores.map((c) =>
            crearOpcion({
                texto: c,
                activa: c === color,
                deshabilitada: !producto.variantes.some((v) => v.color === c && v.stock > 0),
                datos: { color: c },
            }),
        ),
    );

    listaTallas.replaceChildren(
        ...tallas.map((t) =>
            crearOpcion({
                texto: t,
                activa: t === talla,
                deshabilitada: stockDe(producto, color, t) === 0,
                datos: { talla: t },
            }),
        ),
    );

    pintarCompra();
}

/** Pinta el texto de disponibles, la cantidad y el botón "Agregar al carrito". */
function pintarCompra() {
    const disponible = estado.talla ? carrito.disponibleParaAgregar(varianteActual()) : 0;
    textoStock.className = 'detalle__stock';

    if (estado.producto.muestra) {
        textoStock.textContent = 'Es una muestra: todavía no se puede pedir.';
        textoStock.classList.add('detalle__stock--pocas');
    } else if (!estado.talla) {
        textoStock.textContent = '';
    } else if (disponible <= 0) {
        textoStock.textContent = 'Ya tienes en el carrito todas las unidades de esta talla.';
        textoStock.classList.add('detalle__stock--agotado');
    } else if (disponible <= 2) {
        textoStock.textContent = `¡Últimas ${disponible}!`;
        textoStock.classList.add('detalle__stock--pocas');
    } else {
        textoStock.textContent = `${disponible} disponibles`;
    }

    // La cantidad nunca baja de 1 ni pasa de lo disponible.
    estado.cantidad = Math.min(Math.max(estado.cantidad, 1), Math.max(disponible, 1));
    valorCantidad.value = estado.cantidad;
    botonRestar.disabled = estado.cantidad <= 1;
    botonSumar.disabled = estado.cantidad >= disponible;
    botonAgregar.disabled = disponible <= 0;
    botonAgregar.textContent =
        estado.talla || estado.producto.muestra ? 'Agregar al carrito' : 'Elige tu talla';
}

// ---------- Clics del cliente ----------

// Elegir color: se borra la talla, porque cada color tiene su propio stock.
listaColores.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-color]');
    if (!boton) return;
    estado.color = boton.dataset.color;
    estado.talla = null;
    pintar();
});

// Elegir talla.
listaTallas.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-talla]');
    if (!boton) return;
    estado.talla = boton.dataset.talla;
    pintar();
});

// Botones − y +.
botonRestar.addEventListener('click', () => {
    estado.cantidad -= 1;
    pintarCompra();
});

botonSumar.addEventListener('click', () => {
    estado.cantidad += 1;
    pintarCompra();
});

// Agregar al carrito: cierra esta ventana y pregunta qué sigue.
botonAgregar.addEventListener('click', () => {
    const agregadas = carrito.agregar(varianteActual(), estado.cantidad);
    if (agregadas === 0) return;
    dialogo.close();
    mostrarAgregado(estado.producto, varianteActual(), agregadas);
});
