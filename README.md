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
js/
  productos.js        ⭐ DATOS: productos, precios, tallas, colores, stock, número de WhatsApp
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

## Tareas comunes

**Cambiar un precio o el stock:** abre `js/productos.js` y edita `precio` o el `stock`
de la variante. Stock `0` = esa talla aparece tachada y no se puede pedir.

**Agregar un producto:** copia un bloque `{ id: ..., }` dentro de `PRODUCTOS`, cámbiale
el `id` (único, sin espacios), el nombre, la foto y las variantes. Si usas una
categoría nueva (por ejemplo `"Gorras"`), el filtro aparece solo.

**Cambiar el número de WhatsApp:** `WHATSAPP_NUMERO` en `js/productos.js`
(código de país + número, sin `+` ni espacios).

**Cambiar colores o fuentes:** las variables al inicio de `css/estilos.css` (`--naranja`, `--dorado`, ...).

## Ideas que usa el código (para aprender)

| Idea | Dónde verla | Por qué |
|---|---|---|
| Módulos `import` / `export` | todos los `.js` | Cada archivo hace una sola cosa |
| Separar datos, lógica e interfaz | `productos.js` / `carrito.js` / `ui/` | Cambias uno sin romper los otros |
| Patrón observador (`suscribir`) | `carrito.js` | La interfaz se actualiza sola cuando cambia el carrito |
| `<template>` + `textContent` | `index.html`, `ui/*.js` | Seguro: un texto nunca se ejecuta como código (evita XSS) |
| `<dialog>` nativo | detalle y carrito | Cerrar con Esc, foco y fondo oscuro sin librerías |
| Delegación de eventos | `ui/catalogo.js` | Un solo listener para muchos botones |
| CSS Grid, `clamp()`, variables | `css/estilos.css` | Diseño adaptable sin Bootstrap |
| Nombres BEM (`bloque__parte--variante`) | HTML y CSS | Clases fáciles de leer y sin choques |

## Seguridad

- **Content-Security-Policy** en `index.html`: el navegador solo ejecuta scripts de este mismo sitio.
- Nunca se usa `innerHTML` con datos: todo texto entra con `textContent`.
- El carrito guardado en el navegador se **valida** contra `productos.js` al cargar (si alguien lo edita, no puede inventar precios ni pasar el stock).
- Los enlaces externos usan `rel="noopener noreferrer"`.
- **No hay login.** La versión anterior guardaba contraseñas en el navegador
  (`localStorage`), que cualquiera con acceso al equipo podía leer. Para una tienda que
  cierra ventas por WhatsApp no hace falta cuenta. Si más adelante quieres usuarios,
  se hace con un servicio real de autenticación (por ejemplo Firebase Auth o Supabase).

## Importante

El stock de `productos.js` es lo que ve el cliente, pero **no se descuenta solo** al
vender: cuando confirmes un pedido por WhatsApp, baja el número a mano. Las tallas,
colores y cantidades actuales son de ejemplo: ajústalos a tu inventario real.
