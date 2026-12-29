// =============================================================
// UTILIDADES
// Funciones pequeñas que se usan en varias partes.
// No son de ninguna sección en particular.
// =============================================================

// Formato de pesos colombianos, sin decimales.
const formato = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
});

/** 125000 -> "$ 125.000" */
export const formatearPrecio = (valor) => formato.format(valor);

/** Quita los repetidos de una lista: ['S','S','M'] -> ['S','M'] */
export const unicos = (lista) => [...new Set(lista)];

/** Atajo para buscar un elemento. Lanza un error claro si no existe. */
export function $(selector, raiz = document) {
    const elemento = raiz.querySelector(selector);
    if (!elemento) throw new Error(`No encontré el elemento: ${selector}`);
    return elemento;
}

/**
 * Las fotos salen en un marco de 4:3. Si la foto tiene casi esa forma, llena el marco;
 * si es más ancha o más alta, se muestra completa para no cortar el estampado.
 */
export function ajustarFoto(imagen) {
    imagen.addEventListener('load', () => {
        const forma = imagen.naturalWidth / imagen.naturalHeight;
        imagen.classList.toggle('foto--completa', Math.abs(forma - 4 / 3) > 0.07);
    });
}

/** Copia el contenido de un <template> y devuelve su primer elemento. */
export function clonarPlantilla(id) {
    const plantilla = document.getElementById(id);
    return plantilla.content.firstElementChild.cloneNode(true);
}

/** Crea un botón de opción (filtro, color o talla). Usa textContent: seguro ante datos raros. */
export function crearOpcion({ texto, activa, deshabilitada, datos }) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'opcion';
    boton.textContent = texto;
    boton.setAttribute('aria-pressed', String(activa));
    boton.disabled = deshabilitada;
    Object.assign(boton.dataset, datos);
    return boton;
}

let temporizadorAviso;

/** Muestra un mensaje corto abajo de la pantalla y lo esconde a los 2,6 segundos (2600). */
export function mostrarAviso(texto) {
    const aviso = $('[data-aviso]');
    aviso.textContent = texto;
    aviso.classList.add('aviso--visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove('aviso--visible'), 2600);
}
