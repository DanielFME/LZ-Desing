// =============================================================
// INTERFAZ: "YA ESTÁ EN TU CARRITO"
// La ventanita que sale al agregar una prenda, con dos caminos:
// ver el carrito o seguir comprando.
// HTML: sección AGREGADO · Estilos: css/11-detalle.css
// =============================================================
import { abrirCarrito } from './panel-carrito.js';
import { abrirVentana, cerrarVentana } from './ventanas.js';
import { $ } from '../utils.js';

const dialogo = $('[data-agregado]');

/** Muestra la prenda que se acaba de agregar. */
export function mostrarAgregado(producto, { color, talla }, cantidad) {
    $('[data-agregado-imagen]', dialogo).src = producto.imagenes[0];
    $('[data-agregado-nombre]', dialogo).textContent = producto.nombre;
    $('[data-agregado-variante]', dialogo).textContent = `${color} · Talla ${talla} · ${cantidad} und.`;
    abrirVentana(dialogo);
}

$('[data-ver-carrito]', dialogo).addEventListener('click', () => {
    dialogo.close();
    abrirCarrito();
});
$('[data-seguir]', dialogo).addEventListener('click', () => cerrarVentana(dialogo));
