# LZ Design · Tienda web

Tienda de ropa urbana de LZ Design (Bogotá). Los clientes ven el catálogo, eligen
color, talla y cantidad, arman su carrito y envían el pedido por WhatsApp.

Sitio estático: solo HTML, CSS y JavaScript moderno, **sin frameworks ni librerías**.
Así puedes entender cada línea.

## Cómo verla en tu computador

Los archivos JavaScript usan `import` / `export` (módulos), y el navegador no los
deja funcionar si abres `index.html` con doble clic. Necesitas un servidor local:

- **VS Code:** instala la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.
- **Terminal (Python):** en la carpeta del proyecto, `python3 -m http.server` y abre http://localhost:8000

En GitHub Pages funciona sin hacer nada extra.

## Estructura

```
index.html            Toda la estructura de la página y las <template> de tarjetas
css/estilos.css       Todos los estilos (variables arriba, responsive abajo)
supabase/
  esquema.sql         Tablas, reglas de seguridad (RLS) y función crear_pedido
js/
  config.js           URL y clave PÚBLICA de Supabase
  supabase.js         Cliente mínimo de Supabase hecho con fetch
  productos.js        Carga productos desde Supabase (+ respaldo local) y número de WhatsApp
  main.js             Punto de entrada: conecta todas las piezas
  carrito.js          Lógica del carrito (agregar, quitar, guardar), sin HTML
  whatsapp.js         Arma el texto del pedido y el enlace wa.me
  utils.js            Funciones pequeñas reutilizables
  ui/catalogo.js      Pinta los filtros y las tarjetas
  ui/detalle.js       Ventana de producto (color, talla, cantidad)
  ui/panel-carrito.js Panel lateral del carrito y formulario de pedido
  ui/menu.js          Menú hamburguesa en celular
img/                  Imágenes
```

## Base de datos (Supabase)

Los productos, el stock y los pedidos viven en Supabase.

- **Cambiar precio o stock:** Supabase → *Table Editor* → tabla `productos` (precio)
  o `variantes` (stock por color y talla). Stock `0` = la talla sale tachada.
- **Ocultar un producto:** pon `activo` en `false`.
- **Agregar un producto:** una fila en `productos` (el `id` en minúsculas y con guiones,
  ej. `gorra-lz`) y sus filas en `variantes`. Sube la foto a `img/` o pega una URL.
- **Ver pedidos:** tabla `pedidos`. Cada pedido llega con número, nombre, productos y
  total calculado por el servidor. Cambia `estado` a `confirmado`, `enviado` o `cancelado`.
  Cuando confirmes uno, baja el stock a mano en `variantes`.
- **Instalar desde cero:** *SQL Editor* → pega `supabase/esquema.sql` → *Run*.

Si Supabase no responde, la tienda muestra los productos de respaldo de `js/productos.js`
y el pedido igual sale por WhatsApp (sin número).

**Cambiar el número de WhatsApp:** `WHATSAPP_NUMERO` en `js/productos.js`.

**Cambiar colores o fuentes:** las variables al inicio de `css/estilos.css`.

## Ideas que usa el código (para aprender)

| Idea | Dónde verla | Por qué |
|---|---|---|
| Módulos `import` / `export` | todos los `.js` | Cada archivo hace una sola cosa |
| Separar datos, lógica e interfaz | `productos.js` / `carrito.js` / `ui/` | Cambias uno sin romper los otros |
| Patrón observador (`suscribir`) | `carrito.js` | La interfaz se actualiza sola cuando cambia el carrito |
| `<template>` + `textContent` | `index.html`, `ui/*.js` | Seguro: un texto nunca se ejecuta como código (evita XSS) |
| `fetch` + API REST | `supabase.js` | Así se habla con casi cualquier servidor |
| `async` / `await` y `try/catch` | `productos.js`, `panel-carrito.js` | Esperar al servidor y manejar fallos |
| Función en la base de datos (RPC) | `esquema.sql` → `crear_pedido` | El total se calcula en el servidor, no en el navegador |
| `<dialog>` nativo | detalle y carrito | Cerrar con Esc, foco y fondo oscuro sin librerías |
| Delegación de eventos | `ui/catalogo.js` | Un solo listener para muchos botones |
| CSS Grid, `clamp()`, variables | `css/estilos.css` | Diseño adaptable sin Bootstrap |
| Nombres BEM (`bloque__parte--variante`) | HTML y CSS | Clases fáciles de leer y sin choques |

## Seguridad

- **Content-Security-Policy** en `index.html`: el navegador solo ejecuta scripts de este mismo sitio.
- Nunca se usa `innerHTML` con datos: todo texto entra con `textContent`.
- **Supabase con RLS:** el público solo puede *leer* productos activos. Los pedidos no se pueden
  leer ni modificar desde afuera; solo se crean con `crear_pedido`, que revisa stock y recalcula precios.
- La clave de `js/config.js` es la **publicable** (pública a propósito). La clave secreta
  (`sb_secret_...`) nunca va en el código.
- El carrito guardado en el navegador se **valida** contra `productos.js` al cargar (si alguien lo edita, no puede inventar precios ni pasar el stock).
- Los enlaces externos usan `rel="noopener noreferrer"`.
- **No hay login.** La versión anterior guardaba contraseñas en el navegador
  (`localStorage`), que cualquiera con acceso al equipo podía leer. Para una tienda que
  cierra ventas por WhatsApp no hace falta cuenta. Si más adelante quieres usuarios,
  se hace con un servicio real de autenticación (por ejemplo Firebase Auth o Supabase).

## Importante

El stock **no se descuenta solo** al recibir un pedido (así nadie puede "apartar" todo
con pedidos falsos). Cuando confirmes una venta por WhatsApp, bájalo en `variantes`.
