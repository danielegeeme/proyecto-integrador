const boton = document.getElementById('boton-contacto');
const contacto = document.getElementById('contacto');

boton.addEventListener('click', function () {
    contacto.classList.toggle('mostrar');
    
    // Cambia el texto del botón según el estado
    if (contacto.classList.contains('mostrar')) {
        boton.textContent = 'Ocultar contacto';
    } else {
        boton.textContent = 'Mostrar contacto';
    }
});
