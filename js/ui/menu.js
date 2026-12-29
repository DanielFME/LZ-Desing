// =============================================================
// INTERFAZ: MENÚ DE CELULAR
// El botón ☰ que abre y cierra el menú.
// HTML: sección ENCABEZADO · Estilos: css/04-encabezado.css
// =============================================================
import { $ } from '../utils.js';

export function iniciarMenu() {
    const boton = $('.boton-menu');
    const menu = $('#menu-principal');

    // Abre (true) o cierra (false). La clase "menu--abierto" es la que lo hace visible en el CSS.
    const cambiar = (abierto) => {
        boton.setAttribute('aria-expanded', String(abierto));
        menu.classList.toggle('menu--abierto', abierto);
    };

    // Cada toque en ☰ lo pone al contrario de como estaba.
    boton.addEventListener('click', () => cambiar(boton.getAttribute('aria-expanded') !== 'true'));
    // Al tocar un enlace, cerramos el menú.
    menu.addEventListener('click', (evento) => {
        if (evento.target.closest('a')) cambiar(false);
    });
}
