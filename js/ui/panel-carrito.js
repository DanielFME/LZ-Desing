// Panel lateral del carrito y envío del pedido por WhatsApp.
import { buscarProducto } from '../productos.js';
import * as carrito from '../carrito.js';
import { enlaceWhatsApp, mensajePedido } from '../whatsapp.js';
import { $, clonarPlantilla, formatearPrecio } from '../utils.js';

const dialogo = $('[data-carrito]');
const lista = $('[data-carrito-lista]', dialogo);
const textoVacio = $('[data-carrito-vacio]', dialogo);
const formulario = $('[data-form-pedido]', dialogo);
const total = $('[data-carrito-total]', dialogo);

export function abrirCarrito() {
    dialogo.showModal();
}

function crearItem(item) {
    const producto = buscarProducto(item.id);
    const fila = clonarPlantilla('plantilla-item-carrito');

    const imagen = $('.item__imagen', fila);
    imagen.src = producto.imagenes[0];
    $('.item__nombre', fila).textContent = producto.nombre;
    $('.item__variante', fila).textContent = `${item.color} · Talla ${item.talla}`;
    $('[data-valor]', fila).value = item.cantidad;
    $('.item__subtotal', fila).textContent = formatearPrecio(producto.precio * item.cantidad);
    $('[data-sumar]', fila).disabled = carrito.disponibleParaAgregar(item) <= 0;

    // Guardamos la variante en el <li> para saber a qué item pertenece cada botón.
    Object.assign(fila.dataset, { id: item.id, color: item.color, talla: item.talla });
    return fila;
}

function pintar(items) {
    lista.replaceChildren(...items.map(crearItem));
    textoVacio.hidden = items.length > 0;
    formulario.hidden = items.length === 0;
    total.textContent = formatearPrecio(carrito.totalPrecio());
}

lista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    const fila = evento.target.closest('.item');
    if (!boton || !fila) return;

    const { id, color, talla } = fila.dataset;
    const variante = { id, color, talla };

    if ('sumar' in boton.dataset) carrito.cambiarCantidad(variante, +1);
    if ('restar' in boton.dataset) carrito.cambiarCantidad(variante, -1);
    if ('quitar' in boton.dataset) carrito.quitar(variante);
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const nombre = String(datos.get('nombre')).trim();
    const ciudad = String(datos.get('ciudad')).trim();
    if (!nombre) return;

    const texto = mensajePedido(carrito.obtenerItems(), carrito.totalPrecio(), { nombre, ciudad });
    // noopener: la pestaña nueva no puede controlar esta página.
    window.open(enlaceWhatsApp(texto), '_blank', 'noopener');
});

dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
});

carrito.suscribir(pintar);
