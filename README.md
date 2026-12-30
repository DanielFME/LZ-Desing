# LzDesing · Tienda web

Tienda de ropa urbana de LzDesing (Bogotá). Los clientes ven el catálogo, eligen
color, talla y cantidad, arman su carrito y envían el pedido por WhatsApp.

Sitio estático: solo HTML, CSS y JavaScript moderno, **sin frameworks ni librerías**.
Así puedes entender cada línea.

**¿Quieres cambiar algo y no sabes dónde está? Abre [GUIA.md](GUIA.md).**

## Cómo verla en tu computador

Los archivos JavaScript usan `import` / `export` (módulos), y el navegador no los
deja funcionar si abres `index.html` con doble clic. Necesitas un servidor local:

- **VS Code:** instala la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.
- **Terminal (Python):** en la carpeta del proyecto, `python3 -m http.server` y abre http://localhost:8000

## Tienda en internet (GitHub Pages)

La tienda se publica sola en **https://danielfme.github.io/LZ-Desing/** cada vez que
subes cambios a la rama `main`. Lo hace el archivo `.github/workflows/pages.yml`.

### Encenderlo (una sola vez)

1. En GitHub abre el repositorio → pestaña **Settings** (Configuración).
2. En el menú de la izquierda, entra a **Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Ve a la pestaña **Actions**, abre *Publicar en GitHub Pages* y pulsa **Run workflow**
   (o simplemente sube cualquier cambio a `main`).
5. Cuando salga el visto verde ✅ (1 o 2 minutos), abre la dirección de arriba.

Si algo sale en rojo ❌, entra a esa ejecución en **Actions** y lee el paso que falló.

### Conectar un dominio propio después (ej. `lzdesing.co`)

1. Compra el dominio (GoDaddy, Namecheap, Hostinger, etc.).
2. En el panel del dominio, crea estos registros DNS:
   - Para `www`: un registro **CNAME** que apunte a `danielfme.github.io`
   - Para el dominio sin www: cuatro registros **A** con
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`
3. En GitHub → **Settings → Pages → Custom domain**, escribe tu dominio y guarda.
4. Espera a que GitHub lo verifique (puede tardar hasta un día) y marca **Enforce HTTPS**.
5. Cambia `https://danielfme.github.io/LZ-Desing/` por tu dominio en `index.html`
   (canonical, og:url, og:image, twitter:image), `robots.txt` y `sitemap.xml`,
   y en `404.html` cambia `href="/LZ-Desing/"` por `href="/"`.

No hay que tocar Supabase: acepta pedidos desde cualquier dirección y la seguridad
la ponen las reglas RLS.

### Ver cómo se ve al compartir el enlace

Después de publicar, pega la dirección en https://www.opengraph.xyz para ver la
vista previa que mostrarán WhatsApp y Facebook. WhatsApp guarda la vista previa
un tiempo, así que si cambias la imagen puede tardar en actualizarse.

## Estructura

```
index.html            Toda la estructura de la página y las <template> de tarjetas
GUIA.md               "Quiero cambiar X → abre este archivo"
css/                  Un archivo por sección, en el orden de la página
  01-variables.css    Colores, letras y medidas de toda la tienda
  02-base.css         Reglas generales
  03-componentes.css  Botones, títulos, ventanas y piezas que se repiten
  04 a 12             Encabezado, inicio, catálogo, videos, valores, historia, contacto, detalle, carrito
supabase/
  esquema.sql         Tablas, reglas de seguridad (RLS), función crear_pedido y bucket de videos
js/
  config.js           Número de WhatsApp, URL y clave PÚBLICA de Supabase
  supabase.js         Cliente mínimo de Supabase hecho con fetch
  productos.js        Carga productos desde Supabase (+ respaldo local)
  muestras.js         Conjuntos deportivos de ejemplo: están escondidos
  informacion.js      Corte, medidas, envíos, pagos y cambios (los textos que lee el cliente)
  pedido.js           Recuerda el último pedido, por si el cliente no alcanzó a enviar el WhatsApp
  videos.js           Lee la lista de videos del bucket "videos" de Supabase Storage
  main.js             Punto de entrada: conecta todas las piezas
  carrito.js          Lógica del carrito (agregar, quitar, guardar), sin HTML
  whatsapp.js         Arma el texto del pedido y el enlace wa.me
  utils.js            Funciones pequeñas reutilizables
  ui/catalogo.js      Pinta los filtros y las tarjetas
  ui/detalle.js       Ventana de producto (color, talla, cantidad)
  ui/panel-carrito.js Panel lateral del carrito y formulario de pedido
  ui/agregado.js      Ventanita "Ver carrito / Seguir comprando"
  ui/informacion.js   Pinta los textos de informacion.js
  ui/ventanas.js      Abre y cierra ventanas, y hace que "atrás" las cierre
  ui/menu.js          Menú hamburguesa en celular
  ui/videos.js        Los círculos de "Día a día"
  ui/historia.js      La historia abierta: el video a pantalla completa
img/                  Imágenes y, en historias/, los videos de ejemplo de "Día a día"
404.html              Página que sale si alguien abre un enlace que no existe
robots.txt, sitemap.xml  Ayudan a Google a encontrar la tienda
.github/workflows/pages.yml  Publica la tienda en GitHub Pages
```

## Base de datos (Supabase)

Los productos, el stock y los pedidos viven en Supabase.

- **Cambiar precio o stock:** Supabase → *Table Editor* → tabla `productos` (precio)
  o `variantes` (stock por color y talla). Stock `0` = la talla sale tachada.
- **Ocultar un producto:** pon `activo` en `false`.
- **Agregar un producto:** una fila en `productos` (el `id` en minúsculas y con guiones,
  ej. `gorra-lz`) y sus filas en `variantes`. Sube la foto a `img/` y escribe su ruta en `imagenes`.
  (Una foto de otro sitio web no se ve: la regla de seguridad de `index.html` la bloquea.)
- **Ver pedidos:** tabla `pedidos`. Cada pedido llega con número, nombre, productos y
  total calculado por el servidor. Cambia `estado` a `confirmado`, `enviado` o `cancelado`.
  El total guardado es solo el de las prendas: el envío se suma en el carrito y en el WhatsApp.
  Cuando confirmes uno, baja el stock a mano en `variantes`.
- **Instalar desde cero:** *SQL Editor* → pega `supabase/esquema.sql` → *Run*.

Si Supabase no responde, la tienda muestra los productos de respaldo de `js/productos.js`
y el pedido igual sale por WhatsApp (sin número).

**Cambiar el número de WhatsApp:** `WHATSAPP_NUMERO` en `js/config.js`, y el número
que se lee en la sección CONTACTO de `index.html`.

**Cambiar colores o fuentes:** `css/01-variables.css`.

## Videos del día a día

La sección **Día a día** muestra videos cortos de la vida real (el gym, la calle, la casa)
con la ropa puesta. Aparece sola todo video que esté en Supabase Storage, en la carpeta
(bucket) `videos`, del más nuevo al más viejo, cada uno con su "hace 2 días".
Cada video es un círculo, como las historias de Instagram: al tocarlo se abre a pantalla completa
y va pasando solo al siguiente. El aro se pone gris cuando el cliente ya lo vio.
Mientras no haya ninguno salen tres historias de ejemplo hechas con las fotos de las prendas
(carpeta `img/historias/`). Desaparecen solas con tu primer video. Para quitarlas antes, en `js/videos.js`
cambia `MOSTRAR_EJEMPLOS = true` por `false`: el sello LZ avisará que la primera historia viene en camino.
**No hay que tocar código ni volver a publicar la página.**

### Preparar Supabase (una sola vez)

*SQL Editor* → *New query* → pega `supabase/esquema.sql` completo → *Run*.
Eso crea el bucket `videos` y el permiso para que la página pueda verlos
(no borra nada de lo que ya tienes).

### Subir un video (cada vez)

1. Entra a https://supabase.com/dashboard, abre el proyecto de la tienda.
2. Menú de la izquierda → **Storage** → carpeta **videos**.
3. Botón **Upload file** (Subir archivo) → elige el video → espera a que termine.
4. Listo. Recarga la tienda y el video aparece de primero.

### El nombre del archivo (opcional)

Si subes el video con el nombre que le puso el celular, sale tal cual, sin texto.
Si quieres, renómbralo **antes de subirlo** para agregar dos cosas:

- **Una frase corta** en la historia: escríbela con guiones.
- **El botón "Ver" la prenda**: empieza el nombre con el id del producto
  (tabla `productos`, columna `id`).

| Nombre del archivo | Qué sale |
|---|---|
| `VID_20261201_0815.mp4` | Solo el video |
| `rumbo-al-gym.mp4` | Frase "Rumbo al gym" |
| `calle-base-rumbo-al-gym.mp4` | Frase "Rumbo al gym" + "Lleva: Calle Base" con su botón |
| `calle-base.mp4` | Solo "Lleva: Calle Base" con su botón |

Para renombrar uno ya subido: en Storage, clic en los tres puntos del archivo → *Rename*
(Renombrar). **Para quitarlo de la tienda:** tres puntos → *Delete* (Borrar).

### Consejos para grabar

- **Vertical**, como una historia de Instagram. Cortos: **menos de 1 minuto**.
- Si hablas en el video, mejor en un lugar sin mucho ruido: la gente lo oye con sonido.
- **Máximo 50 MB por video** (es el límite del plan gratis). Si el archivo pesa más,
  mándatelo por WhatsApp a ti misma y descarga el que llega: WhatsApp lo comprime
  y además lo deja en `.mp4`, que se ve en todos los celulares.
- **iPhone:** en *Ajustes → Cámara → Formatos* elige **Más compatible**. El formato
  "Alta eficiencia" no se reproduce en muchos Android ni computadores.
- Si un video no se puede reproducir en el navegador de alguien, la tienda lo esconde
  en vez de mostrar un cuadro roto.

### Límites del plan gratis de Supabase

1 GB de espacio (unos 50 videos de 20 MB) y unos 5 GB de descarga al mes.
La página solo baja la portada de cada video hasta que alguien abre las historias,
así que alcanza para bastantes visitas. En Supabase → *Settings → Usage* ves cuánto llevas.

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
| Supabase Storage (archivos) | `videos.js` | Subes un archivo y la página lo descubre sola |
| `<dialog>` nativo | detalle y carrito | Cerrar con Esc, foco y fondo oscuro sin librerías |
| Delegación de eventos | `ui/catalogo.js` | Un solo listener para muchos botones |
| CSS Grid, `clamp()`, variables | `css/` | Diseño adaptable sin Bootstrap |
| Nombres BEM (`bloque__parte--variante`) | HTML y CSS | Clases fáciles de leer y sin choques |

## Seguridad

- **Content-Security-Policy** en `index.html`: el navegador solo ejecuta scripts de este mismo sitio.
- Nunca se usa `innerHTML` con datos: todo texto entra con `textContent`.
- **Supabase con RLS:** el público solo puede *leer* productos activos. Los pedidos no se pueden
  leer ni modificar desde afuera; solo se crean con `crear_pedido`, que revisa stock y recalcula precios.
- La clave de `js/config.js` es la **publicable** (pública a propósito). La clave secreta
  (`sb_secret_...`) nunca va en el código.
- El carrito guardado en el navegador se **valida** contra `productos.js` al cargar (si alguien lo edita, no puede inventar precios ni pasar el stock).
- Los videos son públicos solo para **ver**: subir o borrar se hace únicamente desde tu panel de Supabase.
- Los enlaces externos usan `rel="noopener noreferrer"`.
- **No hay login.** La versión anterior guardaba contraseñas en el navegador
  (`localStorage`), que cualquiera con acceso al equipo podía leer. Para una tienda que
  cierra ventas por WhatsApp no hace falta cuenta. Si más adelante quieres usuarios,
  se hace con un servicio real de autenticación (por ejemplo Firebase Auth o Supabase).

## Importante

El stock **no se descuenta solo** al recibir un pedido (así nadie puede "apartar" todo
con pedidos falsos). Cuando confirmes una venta por WhatsApp, bájalo en `variantes`.
