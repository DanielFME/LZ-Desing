// =============================================================
// PUNTO DE ENTRADA
// index.html carga solo este archivo; él importa todo lo demás.
// =============================================================
import { iniciarCatalogo } from './ui/catalogo.js';
import { abrirDetalle } from './ui/detalle.js';
import { abrirCarrito } from './ui/panel-carrito.js';
import { iniciarMenu } from './ui/menu.js';
import * as carrito from './carrito.js';
import { enlaceWhatsApp } from './whatsapp.js';
import { $ } from './utils.js';

iniciarMenu();
iniciarCatalogo({ alElegirProducto: abrirDetalle });

// Botón del carrito en el encabezado + contador.
$('[data-abrir-carrito]').addEventListener('click', abrirCarrito);
const contador = $('[data-contador-carrito]');
carrito.suscribir(() => {
    const unidades = carrito.totalUnidades();
    contador.textContent = unidades;
    contador.hidden = unidades === 0;
});

// Enlace de contacto a WhatsApp (usa el número de productos.js).
$('[data-enlace-whatsapp]').href = enlaceWhatsApp('Hola LZ Design, quiero hacer una consulta.');

// Año del pie de página siempre actualizado.
$('[data-anio]').textContent = new Date().getFullYear();
