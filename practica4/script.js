// Elementos del DOM
const botones = document.querySelectorAll('.opcion');
const resultadoDiv = document.getElementById('resultado');
const victoriasSpan = document.getElementById('victorias');
const derrotasSpan = document.getElementById('derrotas');
const empatesSpan = document.getElementById('empates');

// Contadores
let victorias = 0;
let derrotas = 0;
let empates = 0;

// Opciones del juego
const opciones = ['piedra', 'papel', 'tijera'];

// Escuchar clicks en los botones
botones.forEach(boton => {
    boton.addEventListener('click', () => {
        const eleccionJugador = boton.getAttribute('data-eleccion');
        const eleccionComputadora = obtenerEleccionComputadora();
        const resultado = determinarGanador(eleccionJugador, eleccionComputadora);

        mostrarResultado(eleccionJugador, eleccionComputadora, resultado);
        actualizarContadores(resultado);
    });
});

// Función para obtener la elección aleatoria de la computadora
function obtenerEleccionComputadora() {
    const indice = Math.floor(Math.random() * 3);
    return opciones[indice];
}

// Determinar el resultado del juego
function determinarGanador(jugador, computadora) {
    if (jugador === computadora) return 'empate';

    if (
        (jugador === 'piedra' && computadora === 'tijera') ||
        (jugador === 'papel' && computadora === 'piedra') ||
        (jugador === 'tijera' && computadora === 'papel')
    ) {
        return 'victoria';
    }

    return 'derrota';
}

// Mostrar mensaje del resultado
function mostrarResultado(jugador, computadora, resultado) {
    let mensaje = `Elegiste <strong>${jugador}</strong>, la computadora eligió <strong>${computadora}</strong>.<br>`;

    if (resultado === 'victoria') {
        mensaje += '<span style="color: #00ff00;">¡Ganaste! 🏆</span>';
    } else if (resultado === 'derrota') {
        mensaje += '<span style="color: #ff3333;">¡Perdiste! 💀</span>';
    } else {
        mensaje += '<span style="color: #cccccc;">¡Empate! 🌓</span>';
    }

    resultadoDiv.innerHTML = mensaje;
}

// Actualizar los contadores
function actualizarContadores(resultado) {
    if (resultado === 'victoria') {
        victorias++;
        victoriasSpan.textContent = victorias;
    } else if (resultado === 'derrota') {
        derrotas++;
        derrotasSpan.textContent = derrotas;
    } else {
        empates++;
        empatesSpan.textContent = empates;
    }
}
