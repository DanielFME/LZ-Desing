# Guía para hacer cambios

La tienda tiene tres partes:

| Carpeta o archivo | Qué guarda |
|---|---|
| `index.html` | **El contenido**: textos, fotos y botones |
| `css/` | **El diseño**: colores, letras, tamaños y espacios |
| `js/` | **Lo que reacciona**: carrito, filtros, ventanas y WhatsApp |

Los productos, precios, stock y videos no están en el código: están en **Supabase**.

## Quiero cambiar…

### Diseño

| Qué | Dónde |
|---|---|
| Los colores de toda la tienda | `css/01-variables.css` |
| Las letras (fuentes) | `css/01-variables.css` y el enlace de Google Fonts en `index.html` |
| Qué tan redondas son las esquinas | `css/01-variables.css` → `--radio` |
| Los botones | `css/03-componentes.css` → `.boton` |
| El tamaño de los títulos de sección | `css/03-componentes.css` → `.seccion__titulo` |
| La barra de arriba y el menú | `css/04-encabezado.css` |
| La portada y la cinta naranja (color, velocidad) | `css/05-inicio.css` |
| Las tarjetas de productos | `css/06-catalogo.css` |
| La sección de videos | `css/07-videos.css` |
| Los puntos 01, 02 y 03 | `css/08-valores.css` |
| La historia | `css/09-historia.css` |
| Contacto y pie de página | `css/10-contacto-y-pie.css` |
| La ventana del producto | `css/11-detalle.css` |
| El carrito | `css/12-carrito.css` |

Lo que cambia en celular está al final de cada archivo, dentro de `@media`.

### Textos y fotos

En `index.html`, busca con **Ctrl+F** el nombre de la sección en mayúsculas:

| Qué | Busca |
|---|---|
| El menú | `ENCABEZADO` |
| El título grande y la foto del gato | `INICIO` |
| Las palabras de la cinta | `CINTA` (hay dos líneas iguales, cambia las dos) |
| Los títulos del catálogo | `CATÁLOGO` |
| Los puntos 01, 02 y 03 | `VALORES` |
| La historia de la marca | `HISTORIA` |
| El correo y el número que se lee | `CONTACTO` |

### Tienda

| Qué | Dónde |
|---|---|
| Precio, nombre o descripción de una prenda | Supabase → tabla `productos` |
| Tallas, colores y stock | Supabase → tabla `variantes` |
| Agregar una prenda | Supabase (pasos en el [README](README.md)) |
| Subir un video | Supabase → Storage → `videos` (pasos en el [README](README.md)) |
| El número de WhatsApp que recibe los pedidos | `js/config.js` |
| Lo que dice el mensaje del pedido | `js/whatsapp.js` → `mensajePedido` |

## Tres reglas para no romper nada

1. **No borres ni renombres lo que empieza por `data-`** en `index.html` (por ejemplo
   `data-catalogo`). JavaScript lo usa para encontrar cada parte.
2. **Si cambias el nombre de una clase** (`class="boton"`), cámbialo también en `css/` y en `js/`.
3. **Escribe los estilos en `css/`**, no dentro del HTML con `style="..."`. La página los bloquea
   por seguridad.

## Cómo ver y publicar tus cambios

1. En VS Code, clic derecho en `index.html` → **Open with Live Server**.
2. Cambia algo, guarda con **Ctrl+S** y recarga la página con **F5**. La recarga automática
   de Live Server no funciona aquí, porque la regla de seguridad de la página la bloquea.
3. Haz tus pruebas en una rama aparte. Lo que subes a `main` se publica solo en la tienda.

**Para encontrar de dónde sale algo:** en el navegador, clic derecho sobre esa parte →
**Inspeccionar**. A la derecha sale la regla y el nombre del archivo, por ejemplo `05-inicio.css`.

**Si algo se dañó:** Ctrl+Z hasta que vuelva. Si la página carga pero no salen los productos,
pulsa **F12** → **Console**: el texto en rojo dice qué falló y en qué archivo.
