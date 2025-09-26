// Variables globales del juego
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configuración del canvas
canvas.width = 800;
canvas.height = 400;

// Configuración del juego
const GAME_CONFIG = {
    gravity: 0.8,
    jumpForce: -15,
    groundLevel: canvas.height - 60,
    initialSpeed: 4,
    speedIncrement: 0.1,
    obstacleSpawnRate: 0.008,
    minObstacleDistance: 150,
    levelUpScore: 666
};

// Estado del juego
let gameState = {
    isRunning: false,
    score: 0,
    level: 1,
    speed: GAME_CONFIG.initialSpeed,
    highScore: localStorage.getItem('skeletonRunnerHighScore') || 0
};

// Objetos del juego
let player = {
    x: 100,
    y: GAME_CONFIG.groundLevel,
    width: 40,
    height: 50,
    velocityY: 0,
    isJumping: false,
    animationFrame: 0
};

let obstacles = [];
let particles = [];

// Referencias DOM
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const saveScoreBtn = document.getElementById('save-score');
const playerNameInput = document.getElementById('player-name');
const currentScoreEl = document.getElementById('current-score');
const currentLevelEl = document.getElementById('current-level');
const highScoreEl = document.getElementById('high-score');
const finalScoreEl = document.getElementById('final-score');
const finalLevelEl = document.getElementById('final-level');

// Inicializar el juego
function init() {
    console.log('Juego inicializando...');
    updateHighScoreDisplay();
    loadLeaderboard();
    
    // Event listeners
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    saveScoreBtn.addEventListener('click', saveScore);
    
    // Controles del jugador
    document.addEventListener('keydown', handleKeyPress);
    canvas.addEventListener('click', handleCanvasClick);
    
    console.log('Juego inicializado correctamente');
    
    // Iniciar el bucle de renderizado
    gameLoop();
}

// Manejo de controles
function handleKeyPress(event) {
    if ((event.code === 'Space' || event.code === 'ArrowUp') && gameState.isRunning) {
        event.preventDefault();
        jump();
    } else if (event.code === 'Space' && !gameState.isRunning && !startScreen.classList.contains('hidden')) {
        event.preventDefault();
        startGame();
    }
}

// Manejo de click en canvas
function handleCanvasClick(event) {
    if (gameState.isRunning) {
        jump();
    }
}

// Función de salto
function jump() {
    console.log('Intento de salto');
    if (!player.isJumping) {
        player.velocityY = GAME_CONFIG.jumpForce;
        player.isJumping = true;
        console.log('Salto ejecutado');
    }
}

// Iniciar juego
function startGame() {
    console.log('Iniciando juego...');
    resetGame();
    gameState.isRunning = true;
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
}

// Reiniciar juego
function restartGame() {
    console.log('Reiniciando juego...');
    resetGame();
    gameState.isRunning = true;
    gameOverScreen.classList.add('hidden');
}

// Resetear estado del juego
function resetGame() {
    gameState.score = 0;
    gameState.level = 1;
    gameState.speed = GAME_CONFIG.initialSpeed;
    
    player.x = 100;
    player.y = GAME_CONFIG.groundLevel;
    player.velocityY = 0;
    player.isJumping = false;
    player.animationFrame = 0;
    
    obstacles = [];
    particles = [];
    
    updateScore();
}

// Actualizar puntuación
function updateScore() {
    currentScoreEl.textContent = gameState.score;
    currentLevelEl.textContent = gameState.level;
    
    // Verificar nuevo nivel
    const newLevel = Math.floor(gameState.score / GAME_CONFIG.levelUpScore) + 1;
    if (newLevel > gameState.level) {
        gameState.level = newLevel;
        gameState.speed += GAME_CONFIG.speedIncrement;
        createLevelUpParticles();
    }
}

// Crear partículas de subida de nivel
function createLevelUpParticles() {
    for (let i = 0; i < 10; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            velocityX: (Math.random() - 0.5) * 4,
            velocityY: (Math.random() - 0.5) * 4,
            life: 60,
            color: '#ff6b35'
        });
    }
}

// Actualizar high score display
function updateHighScoreDisplay() {
    highScoreEl.textContent = gameState.highScore;
}

// Actualizar jugador
function updatePlayer() {
    if (!gameState.isRunning) return;
    
    // Aplicar gravedad
    player.velocityY += GAME_CONFIG.gravity;
    player.y += player.velocityY;
    
    // Verificar colisión con el suelo
    if (player.y >= GAME_CONFIG.groundLevel) {
        player.y = GAME_CONFIG.groundLevel;
        player.velocityY = 0;
        player.isJumping = false;
    }
    
    // Animación del personaje
    player.animationFrame = (player.animationFrame + 0.2) % 4;
}

// Generar obstáculos
function spawnObstacles() {
    if (!gameState.isRunning) return;
    
    // Verificar distancia del último obstáculo
    const lastObstacle = obstacles[obstacles.length - 1];
    if (lastObstacle && (canvas.width - lastObstacle.x) < GAME_CONFIG.minObstacleDistance) {
        return;
    }
    
    // Probabilidad de spawn
    const spawnChance = GAME_CONFIG.obstacleSpawnRate + (gameState.level * 0.001);
    
    if (Math.random() < spawnChance) {
        obstacles.push({
            x: canvas.width,
            y: GAME_CONFIG.groundLevel + 30 - 25,
            width: 30,
            height: 25,
            type: Math.random() > 0.6 ? 'rock' : 'spikes'
        });
    }
}

// Actualizar obstáculos
function updateObstacles() {
    if (!gameState.isRunning) return;
    
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameState.speed;
        
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
            gameState.score += 10;
            updateScore();
        }
    }
}

// Verificar colisiones
function checkCollisions() {
    if (!gameState.isRunning) return;
    
    for (let obstacle of obstacles) {
        if (player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y) {
            gameOver();
            return;
        }
    }
}

// Actualizar partículas
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let particle = particles[i];
        particle.x += particle.velocityX;
        particle.y += particle.velocityY;
        particle.life--;
        
        if (particle.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Dibujar fondo
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#2d1b2d');
    gradient.addColorStop(0.5, '#1a0d1a');
    gradient.addColorStop(1, '#0d0d0d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Suelo
    ctx.fillStyle = '#2d1a0d';
    ctx.fillRect(0, GAME_CONFIG.groundLevel + 30, canvas.width, 30);
    
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GAME_CONFIG.groundLevel + 30);
    ctx.lineTo(canvas.width, GAME_CONFIG.groundLevel + 30);
    ctx.stroke();
}

// Dibujar jugador
function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.width/2, player.y + player.height/2);
    
    // Cabeza
    ctx.fillStyle = '#f8f8f8';
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 2;
    ctx.fillRect(-15, -25, 30, 25);
    ctx.strokeRect(-15, -25, 30, 25);
    
    // Ojos
    ctx.fillStyle = '#000000';
    ctx.fillRect(-12, -20, 8, 8);
    ctx.fillRect(4, -20, 8, 8);
    
    // Torso
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(-20, -10, 40, 35);
    ctx.strokeRect(-20, -10, 40, 35);
    
    ctx.restore();
}

// Dibujar obstáculos
function drawObstacles() {
    for (let obstacle of obstacles) {
        if (obstacle.type === 'rock') {
            ctx.fillStyle = '#404040';
            ctx.strokeStyle = '#2a2a2a';
            ctx.lineWidth = 2;
            ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        } else {
            ctx.fillStyle = '#6d4423';
            ctx.strokeStyle = '#4a2f18';
            ctx.beginPath();
            ctx.moveTo(obstacle.x + 15, obstacle.y);
            ctx.lineTo(obstacle.x, obstacle.y + obstacle.height);
            ctx.lineTo(obstacle.x + 30, obstacle.y + obstacle.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }
}

// Dibujar partículas
function drawParticles() {
    for (let particle of particles) {
        ctx.fillStyle = particle.color;
        ctx.globalAlpha = particle.life / 60;
        ctx.fillRect(particle.x, particle.y, 3, 3);
        ctx.globalAlpha = 1;
    }
}

// Game Over
function gameOver() {
    gameState.isRunning = false;
    
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('skeletonRunnerHighScore', gameState.highScore);
        updateHighScoreDisplay();
    }
    
    finalScoreEl.textContent = gameState.score;
    finalLevelEl.textContent = gameState.level;
    gameOverScreen.classList.remove('hidden');
    
    playerNameInput.value = '';
}

// Guardar puntuación
function saveScore() {
    const playerName = playerNameInput.value.trim();
    if (!playerName) {
        alert('¡Ingresa tu nombre para guardar la puntuación!');
        return;
    }
    
    const scoreData = {
        name: playerName,
        score: gameState.score,
        level: gameState.level,
        date: new Date().toISOString()
    };
    
    saveScoreLocally(scoreData);
    
    saveScoreBtn.textContent = '¡Guardado!';
    saveScoreBtn.disabled = true;
    
    setTimeout(() => {
        loadLeaderboard();
        saveScoreBtn.textContent = 'Guardar Puntuación';
        saveScoreBtn.disabled = false;
    }, 1000);
}

// Guardar localmente
function saveScoreLocally(scoreData) {
    let scores = JSON.parse(localStorage.getItem('skeletonRunnerScores')) || [];
    scores.push(scoreData);
    scores.sort((a, b) => b.score - a.score);
    scores = scores.slice(0, 10);
    localStorage.setItem('skeletonRunnerScores', JSON.stringify(scores));
}

// Cargar leaderboard
function loadLeaderboard() {
    const leaderboardList = document.getElementById('leaderboard-list');
    const scores = JSON.parse(localStorage.getItem('skeletonRunnerScores')) || [];
    
    if (scores.length === 0) {
        leaderboardList.innerHTML = '<div class="loading">No hay puntuaciones aún</div>';
        return;
    }
    
    leaderboardList.innerHTML = scores.map((score, index) => `
        <div class="leaderboard-entry">
            <div class="player-info">
                <strong>${index + 1}. ${score.name}</strong>
            </div>
            <div class="score-info">
                <div>Puntos: ${score.score}</div>
                <div>Nivel: ${score.level}</div>
            </div>
        </div>
    `).join('');
}

// Bucle principal
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBackground();
    
    if (gameState.isRunning) {
        updatePlayer();
        spawnObstacles();
        updateObstacles();
        updateParticles();
        checkCollisions();
        
        gameState.score += 1;
        if (gameState.score % 10 === 0) {
            updateScore();
        }
    }
    
    drawPlayer();
    drawObstacles();
    drawParticles();
    
    requestAnimationFrame(gameLoop);
}

// Inicializar cuando carga la página
document.addEventListener('DOMContentLoaded', init);Actualizar