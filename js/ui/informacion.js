// =============================================================
// INTERFAZ: CORTE, MEDIDAS, ENVÍOS, PAGOS Y CAMBIOS
// Convierte los textos de js/informacion.js en renglones que se
// despliegan. Lo que esté vacío no se crea.
// Estilos: css/03-componentes.css (.informacion)
// =============================================================
import { GUIA_TALLAS, INFORMACION } from '../informacion.js';

const TITULOS = { corte: '¿Cómo queda?', envios: 'Envíos', pagos: 'Formas de pago', cambios: 'Cambios' };

/** Crea una etiqueta HTML con texto (textContent: seguro). */
function crear(etiqueta, texto = '') {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    return elemento;
}

/** <details> es el desplegable nativo de HTML: abre y cierra sin JavaScript. */
function desplegable(titulo, contenido) {
    const caja = crear('details');
    caja.append(crear('summary', titulo), contenido);
    return caja;
}

/** La nota y, debajo, la tabla de tallas. */
function guiaTallas({ nota, titulos, filas }) {
    const fila = (etiqueta, textos) => {
        const tr = crear('tr');
        tr.append(...textos.map((texto) => crear(etiqueta, texto)));
        return tr;
    };
    const tabla = crear('table');
    tabla.append(fila('th', titulos), ...filas.map((textos) => fila('td', textos)));

    const caja = crear('div');
    caja.append(crear('p', sinSangria(nota)), tabla);
    return caja;
}

/** Quita los espacios del comienzo de cada renglón (la sangría del código). */
const sinSangria = (texto) => texto.trim().replace(/\n[ \t]+/g, '\n');

/**
 * Llena un contenedor con los temas pedidos que sí tengan texto.
 * @param {HTMLElement} contenedor
 * @param {{ temas: string[], conTallas?: boolean }} opciones
 */
export function pintarInformacion(contenedor, { temas, conTallas = false }) {
    const partes = [];
    if (conTallas && GUIA_TALLAS.filas.length > 0) {
        partes.push(desplegable('Guía de tallas', guiaTallas(GUIA_TALLAS)));
    }
    for (const tema of temas) {
        const texto = sinSangria(INFORMACION[tema]);
        if (texto) partes.push(desplegable(TITULOS[tema], crear('p', texto)));
    }
    contenedor.replaceChildren(...partes);
}
