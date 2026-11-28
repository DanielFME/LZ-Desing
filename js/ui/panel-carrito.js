// Panel lateral del carrito y envío del pedido por WhatsApp.
import { buscarProducto } from '../productos.js';
import * as carrito from '../carrito.js';
import { enlaceWhatsApp, mensajePedido } from '../whatsapp.js';
import { llamarFuncion } from '../supabase.js';
import { $, clonarPlantilla, formatearPrecio, mostrarAviso } from '../utils.js';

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

/**
 * Guarda el pedido en Supabase y devuelve su número.
 * Si Supabase rechaza el pedido (por ejemplo, ya no hay stock) lanza el error.
 * Si solo falla la conexión, devuelve null: el pedido igual sale por WhatsApp.
 */
async function registrarPedido(items, nombre, ciudad) {
    try {
        return await llamarFuncion('crear_pedido', {
            p_nombre: nombre,
            p_ciudad: ciudad,
            p_items: items.map(({ id, color, talla, cantidad }) => ({ id, color, talla, cantidad })),
        });
    } catch (error) {
        if (error.codigo === 'P0001') throw error; // rechazo real de la base de datos
        console.warn('No pude registrar el pedido, sigo por WhatsApp:', error.message);
        return null;
    }
}

formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const datos = new FormData(formulario);
    const nombre = String(datos.get('nombre')).trim();
    const ciudad = String(datos.get('ciudad')).trim();
    if (!nombre) return;

    const boton = $('button[type="submit"]', formulario);
    const items = carrito.obtenerItems();
    const total = carrito.totalPrecio();

    // Abrimos la pestaña YA (durante el clic). Si la abriéramos después del
    // "await", el navegador la bloquearía como si fuera publicidad.
    const ventana = window.open('', '_blank');
    if (ventana) ventana.opener = null; // la pestaña nueva no puede controlar esta página

    boton.disabled = true;
    try {
        const numeroPedido = await registrarPedido(items, nombre, ciudad);
        const enlace = enlaceWhatsApp(mensajePedido(items, total, { nombre, ciudad, numeroPedido }));

        if (ventana) ventana.location.href = enlace;
        else window.location.href = enlace; // si el navegador bloqueó la pestaña

        carrito.vaciar();
        formulario.reset();
        dialogo.close();
        mostrarAviso(numeroPedido ? `Pedido #${numeroPedido} enviado. ¡Gracias!` : 'Pedido listo en WhatsApp. ¡Gracias!');
    } catch (error) {
        ventana?.close();
        mostrarAviso(`No se pudo hacer el pedido: ${error.message}`);
    } finally {
        boton.disabled = false;
    }
});

dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
});

carrito.suscribir(pintar);
