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
| Los dibujos de grafiti (muro, nombre y sello LZ) | Carpeta `img/grafiti/` |
| Las letras (fuentes) | `css/01-variables.css` y el enlace de Google Fonts en `index.html` |
| Qué tan redondas son las esquinas | `css/01-variables.css` → `--radio` |
| Los botones | `css/03-componentes.css` → `.boton` |
| El tamaño de los títulos de sección | `css/03-componentes.css` → `.seccion__titulo` |
| La barra de arriba y el menú | `css/04-encabezado.css` |
| La portada y la cinta (color, velocidad) | `css/05-inicio.css` |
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
| El título grande y el nombre en grafiti | `INICIO` |
| Las palabras de la cinta | `CINTA` (hay seis líneas iguales, cámbialas todas) |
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
| Los botones que salen siempre ("Deportivo") | `js/ui/catalogo.js` → `CATEGORIAS_FIJAS` |
| El aviso "Avísame cuando llegue" de una categoría vacía | `index.html` → busca `data-catalogo-vacio` |
| Corte, medidas, envíos, pagos y cambios | `js/informacion.js` (lo que dejes vacío no se muestra) |
| Los mensajes con el sello LZ | `index.html` → busca `lz-dice__texto` |
| Subir un video | Supabase → Storage → `videos` (pasos en el [README](README.md)) |
| Quitar las historias de ejemplo | `js/videos.js` → `MOSTRAR_EJEMPLOS` (se quitan solas con tu primer video) |
| El número de WhatsApp que recibe los pedidos | `js/config.js` |
| El costo del envío | `js/config.js` → `COSTO_ENVIO`, y el texto de `envios` en `js/informacion.js` |
| Lo que dice el mensaje del pedido | `js/whatsapp.js` → `mensajePedido` |

## Conjuntos deportivos: de la muestra al producto real

En **Deportivo** sale el sello LZ con el botón "Avísame cuando llegue", que te escribe por WhatsApp.
Los conjuntos de ejemplo siguen guardados, pero escondidos.

**Cambiar una muestra:** abre `js/muestras.js`. Cambia lo que está entre comillas en `nombre`,
`descripcion` o `tallasDe('Negro')` (el color), y el número de `precio` (sin puntos: `130000`).

**Cambiar su foto:** copia la foto en `img/muestras/` con un nombre sin espacios ni tildes y escribe
ese nombre en `imagenes`, por ejemplo `['img/muestras/mi-foto.jpg']`. Se ve mejor vertical, con
el conjunto completo en el centro.

**Volver a mostrar las muestras:** en `js/muestras.js` cambia `MOSTRAR_MUESTRAS = false` por `true`.
Salen con el letrero "Muestra" y nadie las puede pedir.

**Vender un conjunto de verdad:**

1. Copia la foto en `img/` y sube ese cambio a GitHub.
2. En Supabase abre **SQL Editor** → **New query**, pega esto, cambia los datos y pulsa **Run**:

```sql
insert into public.productos (id, nombre, categoria, precio, descripcion, imagenes, orden) values
    ('conjunto-negro', 'Nombre del conjunto', 'Deportivo', 130000,
     'Descripción del conjunto.', array['img/mi-foto.jpg'], 4);

-- Una línea por cada talla; el número del final es cuántos tienes.
insert into public.variantes (producto_id, color, talla, stock) values
    ('conjunto-negro', 'Negro', 'S', 2),
    ('conjunto-negro', 'Negro', 'M', 3),
    ('conjunto-negro', 'Negro', 'L', 1);
```

El `id` (`conjunto-negro`) va en minúsculas y con guiones, distinto para cada conjunto e igual en
las dos partes. Con el primer conjunto real, las muestras desaparecen solas. Después cambias precio
y stock en **Table Editor**, como con las demás prendas.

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
