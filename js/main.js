// =============================================================
// PUNTO DE ENTRADA
// index.html carga solo este archivo; él importa todo lo demás
// y enciende cada parte de la página en orden.
//
//   1. Menú de celular
//   2. Productos (se piden a Supabase) y catálogo
//   3. Carrito guardado de la visita anterior
//   4. Videos
//   5. Detalles sueltos: contador, enlace de WhatsApp y año
//
// Cómo se reparten el trabajo los archivos:
//   js/*.js     → datos y cuentas (no tocan la página)
//   js/ui/*.js  → lo que se ve y se toca, un archivo por sección
// =============================================================
import { iniciarCatalogo } from './ui/catalogo.js';
import { abrirDetalle } from './ui/detalle.js';
import { abrirCarrito } from './ui/panel-carrito.js';
import { iniciarMenu } from './ui/menu.js';
import { iniciarVideos } from './ui/videos.js';
import * as carrito from './carrito.js';
import { cargarProductos } from './productos.js';
import { enlaceWhatsApp } from './whatsapp.js';
import { $ } from './utils.js';

// ---------- 1. Menú ----------
iniciarMenu();

// ---------- 2. Productos y catálogo ----------
// "await" en el nivel superior: esperamos a Supabase (o al respaldo)
// antes de pintar el catálogo y de validar el carrito guardado.
await cargarProductos();
// Al tocar una tarjeta se abre el detalle de ese producto.
iniciarCatalogo({ alElegirProducto: abrirDetalle });

// ---------- 3. Carrito guardado ----------
carrito.iniciarCarrito();

// ---------- 4. Videos ----------
// Los videos se cargan sin "await": la tienda no espera por ellos.
iniciarVideos({ alElegirProducto: abrirDetalle });

// ---------- 5. Detalles sueltos ----------
// Botón del carrito en el encabezado + contador (se esconde si está en 0).
$('[data-abrir-carrito]').addEventListener('click', abrirCarrito);
const contador = $('[data-contador-carrito]');
carrito.suscribir(() => {
    const unidades = carrito.totalUnidades();
    contador.textContent = unidades;
    contador.hidden = unidades === 0;
});

// Enlace de contacto a WhatsApp (usa el número de config.js).
$('[data-enlace-whatsapp]').href = enlaceWhatsApp('Hola LzDesing, quiero hacer una consulta.');

// Año del pie de página siempre actualizado.
$('[data-anio]').textContent = new Date().getFullYear();
