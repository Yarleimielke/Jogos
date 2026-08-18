const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const statusElement = document.getElementById('gameStatus');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const startButton = document.getElementById('startBtn');
const pauseButton = document.getElementById('pauseBtn');

const gridSize = 20;
const tileSize = canvas.width / gridSize;
const tickRate = 100; // milliseconds
const directions = {
	up: { x: 0, y: -1 },
	down: { x: 0, y: 1 },
	left: { x: -1, y: 0 },
	right: { x: 1, y: 0 }
};

let snake;
let food;
let direction;
let nextDirection;
let score = 0;
let highScore = Number(localStorage.getItem('snakeHighScore')) || 0;
let gameLoop = null;
let isRunning = false;
let isPaused = false;

function resetGame() {
	snake = [
		{ x: 10, y: 10 },
		{ x: 9, y: 10 },
		{ x: 8, y: 10 }
	];
	direction = directions.right;
	nextDirection = directions.right;
	score = 0;
	food = createFood();
	scoreElement.textContent = score;
	highScoreElement.textContent = highScore;
	gameOverScreen.classList.add('hidden');
	draw();
}

function createFood() {
	let position;
	do {
		position = {
			x: Math.floor(Math.random() * gridSize),
			y: Math.floor(Math.random() * gridSize)
		};
	} while (snake && snake.some(segment => segment.x === position.x && segment.y === position.y));
	return position;
}

function draw() {
	context.fillStyle = '#dce9d7';
	context.fillRect(0, 0, canvas.width, canvas.height);

	context.strokeStyle = 'rgba(33, 110, 77, 0.12)';
	context.lineWidth = 1;
	for (let index = 1; index < gridSize; index += 1) {
		const position = index * tileSize;
		context.beginPath();
		context.moveTo(position, 0);
		context.lineTo(position, canvas.height);
		context.moveTo(0, position);
		context.lineTo(canvas.width, position);
		context.stroke();
	}

	drawFood();
	snake.forEach((segment, index) => {
		context.fillStyle = index === 0 ? '#174b36' : '#216e4d';
		context.fillRect(
			segment.x * tileSize + 2,
			segment.y * tileSize + 2,
			tileSize - 4,
			tileSize - 4
		);
	});
}

function drawFood() {
	const centerX = food.x * tileSize + tileSize / 2;
	const centerY = food.y * tileSize + tileSize / 2;
	context.fillStyle = '#e75843';
	context.beginPath();
	context.arc(centerX, centerY + 1, tileSize * 0.34, 0, Math.PI * 2);
	context.fill();
	context.fillStyle = '#f3c84b';
	context.fillRect(centerX + 3, centerY - 9, 5, 4);
}

function update() {
	direction = nextDirection;
	const head = {
		x: snake[0].x + direction.x,
		y: snake[0].y + direction.y
	};
	const hitWall = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
	const hitBody = snake.some(segment => segment.x === head.x && segment.y === head.y);

	if (hitWall || hitBody) {
		endGame();
		return;
	}

	snake.unshift(head);
	if (head.x === food.x && head.y === food.y) {
		score += 10;
		scoreElement.textContent = score;
		if (score > highScore) {
			highScore = score;
			highScoreElement.textContent = highScore;
			localStorage.setItem('snakeHighScore', highScore);
		}
		food = createFood();
	} else {
		snake.pop();
	}
	draw();
}

function startGame() {
	if (isRunning) return;
	resetGame();
	isRunning = true;
	isPaused = false;
	statusElement.textContent = 'Jogando';
	startButton.disabled = true;
	pauseButton.disabled = false;
	gameLoop = setInterval(update, tickRate);
}

function togglePause() {
	if (!isRunning) return;
	isPaused = !isPaused;
	if (isPaused) {
		clearInterval(gameLoop);
		statusElement.textContent = 'Pausado';
		pauseButton.textContent = '▶️ Continuar';
	} else {
		gameLoop = setInterval(update, tickRate);
		statusElement.textContent = 'Jogando';
		pauseButton.textContent = '⏸️ Pausar';
	}
}

function endGame() {
	clearInterval(gameLoop);
	isRunning = false;
	isPaused = false;
	statusElement.textContent = 'Game Over';
	finalScoreElement.textContent = score;
	gameOverScreen.classList.remove('hidden');
	startButton.disabled = false;
	pauseButton.disabled = true;
}

function changeDirection(newDirection) {
	if (!isRunning || isPaused) return;
	const candidate = directions[newDirection];
	if (candidate.x + direction.x !== 0 || candidate.y + direction.y !== 0) {
		nextDirection = candidate;
	}
}

document.addEventListener('keydown', event => {
	const keyMap = {
		ArrowUp: 'up',
		ArrowDown: 'down',
		ArrowLeft: 'left',
		ArrowRight: 'right',
		w: 'up',
		s: 'down',
		a: 'left',
		d: 'right'
	};
	if (keyMap[event.key]) {
		event.preventDefault();
		changeDirection(keyMap[event.key]);
	}
	if (event.key === ' ') togglePause();
});

['up', 'down', 'left', 'right'].forEach(name => {
	document.getElementById(`${name}Btn`).addEventListener('click', () => changeDirection(name));
});

startButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', togglePause);
document.getElementById('restartBtn').addEventListener('click', startGame);
pauseButton.disabled = true;
resetGame();
