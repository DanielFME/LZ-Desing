// =============================================================
// INTERFAZ: CARRITO
// El panel lateral y el envío del pedido por WhatsApp.
// HTML: sección CARRITO y plantilla-item-carrito
// Estilos: css/12-carrito.css
// Las cuentas (sumar, quitar, total) están en js/carrito.js.
// =============================================================
import { COSTO_ENVIO } from '../config.js';
import { buscarProducto } from '../productos.js';
import * as carrito from '../carrito.js';
import { enlaceWhatsApp, mensajePedido } from '../whatsapp.js';
import { llamarFuncion } from '../supabase.js';
import * as pedido from '../pedido.js';
import { pintarInformacion } from './informacion.js';
import { abrirVentana, cerrarVentana } from './ventanas.js';
import { $, clonarPlantilla, formatearPrecio, mostrarAviso } from '../utils.js';

// ---------- Partes del panel (los data-... de index.html) ----------
const dialogo = $('[data-carrito]');
const lista = $('[data-carrito-lista]', dialogo);
const textoVacio = $('[data-carrito-vacio]', dialogo);
const formulario = $('[data-form-pedido]', dialogo);
const total = $('[data-carrito-total]', dialogo);
const pedidoListo = $('[data-pedido-listo]', dialogo);
const textoError = $('[data-carrito-error]', dialogo);

// ---------- Abrir y pintar ----------

/** Abre el panel (lo usa el botón del encabezado). */
export function abrirCarrito() {
    abrirVentana(dialogo);
}

/** Copia la plantilla y la llena con UNA prenda del carrito. */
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

/** Vuelve a pintar todo el panel. Se llama sola cada vez que el carrito cambia. */
function pintar(items) {
    lista.replaceChildren(...items.map(crearItem));
    textoVacio.hidden = items.length > 0;

    // Si este mismo carrito ya se pidió, en vez del formulario sale "Abrir WhatsApp otra vez".
    const pendiente = items.length > 0 ? pedido.pedidoSinCambios() : null;
    formulario.hidden = items.length === 0 || pendiente !== null;
    pedidoListo.hidden = pendiente === null;
    if (pendiente) {
        $('[data-pedido-enlace]', dialogo).href = pendiente.enlace;
        $('[data-pedido-texto]', dialogo).textContent = pendiente.numero
            ? `Tu pedido #${pendiente.numero} está listo. ¿Ya enviaste el mensaje en WhatsApp?`
            : 'Tu pedido está listo. ¿Ya enviaste el mensaje en WhatsApp?';
    }
    textoError.hidden = true;
    $('[data-carrito-prendas]', dialogo).textContent = formatearPrecio(carrito.totalPrecio());
    $('[data-carrito-envio]', dialogo).textContent = formatearPrecio(COSTO_ENVIO);
    total.textContent = formatearPrecio(carrito.totalPrecio() + COSTO_ENVIO);
}

// ---------- Botones −, + y ✕ de cada prenda ----------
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

// ---------- Enviar el pedido ----------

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

/**
 * Al pulsar "Pedir por WhatsApp":
 *   1. Lee el nombre y la ciudad.
 *   2. Registra el pedido en Supabase, que devuelve el número de pedido.
 *   3. Abre WhatsApp con el mensaje ya escrito.
 *   4. Deja el carrito guardado y pregunta si el mensaje sí se envió.
 */
formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault(); // que el formulario no recargue la página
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
    textoError.hidden = true;
    try {
        const numeroPedido = await registrarPedido(items, nombre, ciudad);
        const enlace = enlaceWhatsApp(
            mensajePedido(items, total, { nombre, ciudad, numeroPedido, reemplazaA: pedido.numeroAnterior() }),
        );

        // Guardar va primero: si WhatsApp abre en esta misma pestaña, la página se va.
        pedido.guardarPendiente({ numero: numeroPedido, enlace });
        pintar(carrito.obtenerItems());

        if (ventana) ventana.location.href = enlace;
        else window.location.href = enlace; // si el navegador bloqueó la pestaña
    } catch (error) {
        ventana?.close();
        textoError.textContent = `No se pudo hacer el pedido: ${error.message}`;
        textoError.hidden = false;
    } finally {
        boton.disabled = false;
    }
});

// "Ya lo envié": ahora sí se vacía el carrito.
$('[data-pedido-enviado]', dialogo).addEventListener('click', () => {
    pedido.olvidarPendiente();
    carrito.vaciar();
    formulario.reset();
    cerrarVentana(dialogo, () => mostrarAviso('¡Gracias! Te respondemos por WhatsApp.'));
});

// Carrito vacío → "Ver colección".
$('[data-ir-coleccion]', dialogo).addEventListener('click', () => {
    cerrarVentana(dialogo, () => $('#coleccion').scrollIntoView());
});

pintarInformacion($('[data-carrito-informacion]', dialogo), { temas: ['envios', 'pagos'] });

// Conecta el panel con el carrito: desde aquí, cada cambio se pinta solo.
carrito.suscribir(pintar);
