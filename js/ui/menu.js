// Menú hamburguesa para celular.
import { $ } from '../utils.js';

export function iniciarMenu() {
    const boton = $('.boton-menu');
    const menu = $('#menu-principal');

    const cambiar = (abierto) => {
        boton.setAttribute('aria-expanded', String(abierto));
        menu.classList.toggle('menu--abierto', abierto);
    };

    boton.addEventListener('click', () => cambiar(boton.getAttribute('aria-expanded') !== 'true'));
    // Al tocar un enlace, cerramos el menú.
    menu.addEventListener('click', (evento) => {
        if (evento.target.closest('a')) cambiar(false);
    });
}
