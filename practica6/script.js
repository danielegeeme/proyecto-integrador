// Lógica principal del juego de memoria
document.addEventListener('DOMContentLoaded', () => {

    // --- Variables de estado del juego ---
    const board = document.getElementById('game-board');
    const resetButton = document.getElementById('reset-button');
    const timerDisplay = document.getElementById('timer');
    const attemptsDisplay = document.getElementById('attempts');
    const levelDisplay = document.getElementById('level');
    const victoryModal = document.getElementById('victory-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const finalTimeDisplay = document.getElementById('final-time');
    const finalAttemptsDisplay = document.getElementById('final-attempts');
    const continueButton = victoryModal.querySelector('button');

    let cardsArray = [];
    let flippedCards = []; // Almacena las 2 cartas volteadas
    let matchedPairs = 0;
    let lockBoard = false; // Bloquea el tablero para evitar clics adicionales
    let attempts = 0;
    let timer = 0;
    let timerInterval = null; // Para controlar el temporizador
    let currentLevel = 1;
    const maxLevels = 6;
    
    // --- Define los tamaños del tablero para cada nivel (filas x columnas) ---
    const levelSizes = [
        { rows: 2, cols: 2 }, // Nivel 1: 4 cartas (2 pares)
        { rows: 2, cols: 3 }, // Nivel 2: 6 cartas (3 pares)
        { rows: 3, cols: 4 }, // Nivel 3: 12 cartas (6 pares)
        { rows: 4, cols: 4 }, // Nivel 4: 16 cartas (8 pares)
        { rows: 4, cols: 5 }, // Nivel 5: 20 cartas (10 pares)
        { rows: 5, cols: 6 }  // Nivel 6: 30 cartas (15 pares)
    ];

    // --- Datos de las cartas: íconos de casino para todos los niveles ---
    const allCardIcons = [
        '🎲', '♠️', '♦️', '♣️', '♥️', '💰', '🃏', '👑', '💎', '🎰',
        '🔔', '⚜️', '⭐', '🍀', '🍒', '7️⃣', '🔔', '⚜️', '⭐', '🍀',
        '🔑', '🏆', '💎', '🎯', '💯', '💰', '🔑', '🏆', '💎', '🎯'
    ];

    // --- Funciones del juego ---

    // 1. Inicia el temporizador
    const startTimer = () => {
        if (!timerInterval) {
            timerInterval = setInterval(() => {
                timer++;
                const minutes = String(Math.floor(timer / 60)).padStart(2, '0');
                const seconds = String(timer % 60).padStart(2, '0');
                timerDisplay.textContent = `${minutes}:${seconds}`;
            }, 1000);
        }
    };

    // 2. Detiene el temporizador
    const stopTimer = () => {
        clearInterval(timerInterval);
        timerInterval = null;
    };

    // 3. Mezcla un array de forma aleatoria (Algoritmo de Fisher-Yates)
    const shuffleArray = (array) => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };

    // 4. Crea las cartas en el DOM y las inserta en el tablero
    const createBoard = () => {
        const levelData = levelSizes[currentLevel - 1];
        const numCards = levelData.rows * levelData.cols;
        const numPairs = numCards / 2;

        // Selecciona los íconos para el nivel actual
        const currentIcons = allCardIcons.slice(0, numPairs);
        const duplicatedCards = [...currentIcons, ...currentIcons];
        
        // Configura el estilo de la cuadrícula dinámicamente
        board.style.gridTemplateColumns = `repeat(${levelData.cols}, var(--card-size))`;
        board.style.gridTemplateRows = `repeat(${levelData.rows}, var(--card-size))`;

        // Asigna un valor y un ID único a cada carta
        cardsArray = shuffleArray(duplicatedCards).map((icon, index) => ({
            id: `card-${index}`,
            value: icon,
            isFlipped: false,
            isMatched: false
        }));

        // Limpia el tablero y crea los elementos HTML para cada carta
        board.innerHTML = '';
        cardsArray.forEach(card => {
            const cardContainer = document.createElement('div');
            cardContainer.classList.add('card-container');
            cardContainer.dataset.value = card.value;

            // La cara frontal de la carta
            const cardFront = document.createElement('div');
            cardFront.classList.add('card-face', 'card-front');
            cardFront.textContent = card.value;

            // La cara trasera de la carta
            const cardBack = document.createElement('div');
            cardBack.classList.add('card-face', 'card-back');
            cardBack.textContent = '🎰';

            cardContainer.appendChild(cardFront);
            cardContainer.appendChild(cardBack);
            board.appendChild(cardContainer);

            // Añade el evento de clic a cada carta
            cardContainer.addEventListener('click', handleCardClick);
        });
    };

    // 5. Maneja la lógica al hacer clic en una carta
    const handleCardClick = (event) => {
        // Inicia el temporizador al primer clic
        startTimer();

        const clickedCard = event.currentTarget;

        // Si el tablero está bloqueado, o la carta ya está volteada o emparejada, ignora el clic
        if (lockBoard || clickedCard.classList.contains('is-flipped') || clickedCard.classList.contains('is-matched')) {
            return;
        }

        // Voltea la carta
        clickedCard.classList.add('is-flipped');
        flippedCards.push(clickedCard);

        // Si ya hay dos cartas volteadas
        if (flippedCards.length === 2) {
            attempts++;
            attemptsDisplay.textContent = attempts;
            lockBoard = true; // Bloquea el tablero
            setTimeout(checkForMatch, 1000);
        }
    };

    // 6. Comprueba si las dos cartas volteadas coinciden
    const checkForMatch = () => {
        const [card1, card2] = flippedCards;
        const isMatch = card1.dataset.value === card2.dataset.value;

        if (isMatch) {
            disableCards(card1, card2); // Desactiva las cartas
        } else {
            unflipCards(card1, card2); // Voltea las cartas de nuevo
        }

        // Resetea el estado para el siguiente turno
        flippedCards = [];
        lockBoard = false;
    };

    // 7. Desactiva las cartas que coinciden
    const disableCards = (card1, card2) => {
        card1.removeEventListener('click', handleCardClick);
        card2.removeEventListener('click', handleCardClick);
        card1.classList.add('is-matched');
        card2.classList.add('is-matched');
        
        matchedPairs++;
        const totalPairsForLevel = levelSizes[currentLevel - 1].rows * levelSizes[currentLevel - 1].cols / 2;
        if (matchedPairs === totalPairsForLevel) {
            setTimeout(handleLevelCompletion, 500);
        }
    };

    // 8. Voltea las cartas si no coinciden
    const unflipCards = (card1, card2) => {
        setTimeout(() => {
            card1.classList.remove('is-flipped');
            card2.classList.remove('is-flipped');
        }, 1500);
    };

    // 9. Maneja la victoria de nivel o del juego
    const handleLevelCompletion = () => {
        stopTimer();
        finalTimeDisplay.textContent = timerDisplay.textContent;
        finalAttemptsDisplay.textContent = attempts;

        if (currentLevel < maxLevels) {
            modalTitle.textContent = `¡Nivel ${currentLevel} Completado!`;
            modalMessage.textContent = '¡Felicidades! Siguiente nivel.';
            continueButton.textContent = 'Continuar';
            victoryModal.style.display = 'flex';
        } else {
            modalTitle.textContent = '¡Jackpot de Memoria!';
            modalMessage.textContent = '¡Has completado todos los niveles!';
            continueButton.textContent = 'Jugar de nuevo';
            victoryModal.style.display = 'flex';
        }
    };

    // 10. Cierra el modal y avanza al siguiente nivel o reinicia el juego
    window.closeModal = () => {
        victoryModal.style.display = 'none';
        if (currentLevel < maxLevels) {
            currentLevel++;
            resetGame(false); // Inicia un nuevo nivel sin reiniciar el puntaje
        } else {
            resetGame(true); // Reinicia el juego completo
        }
    };

    // 11. Resetea el juego a su estado inicial o de nivel
    const resetGame = (fullReset) => {
        if (fullReset) {
            currentLevel = 1;
        }
        stopTimer();
        timer = 0;
        attempts = 0;
        matchedPairs = 0;
        levelDisplay.textContent = currentLevel;
        timerDisplay.textContent = '00:00';
        attemptsDisplay.textContent = '0';
        flippedCards = [];
        lockBoard = false;
        createBoard();
    };

    // 12. Evento para el botón de reinicio (reinicia el juego completo)
    resetButton.addEventListener('click', () => resetGame(true));

    // Inicia el juego al cargar la página
    resetGame(true);
});
