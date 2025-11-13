const board = document.querySelector('.board');
const modal = document.querySelector('.modal');
const startButton = document.querySelector('.btn-start');
const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const restartButton = document.querySelector('.btn-restart');

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

let highScore = Number(localStorage.getItem('highScore')) || 0;
let score = 0;
let time = "00-00";
highScoreElement.innerText = highScore;

const blockSize = 50;
const cols = Math.floor(board.clientWidth / blockSize);
const rows = Math.floor(board.clientHeight / blockSize);

let intervalId = null;
let timerIntervalId = null;

const blocks = {};

let snake = [{ x: 1, y: 3 }];
let directions = "down";

let food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols)
};

// Build board
for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
        const block = document.createElement("div");
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${r}-${c}`] = block;
    }
}

function updateTimer() {
    let [m, s] = time.split("-").map(Number);

    s++;
    if (s === 60) { m++; s = 0; }

    time = `${String(m).padStart(2, '0')}-${String(s).padStart(2, '0')}`;
    timeElement.innerText = time;
}

function gameOver() {
    clearInterval(intervalId);
    clearInterval(timerIntervalId);

    gameOverModal.style.display = "flex";
    startGameModal.style.display = "none";
    modal.style.display = "flex";
}

function render() {
    blocks[`${food.x}-${food.y}`].classList.add("food");

    let head;
    if (directions === "up") head = { x: snake[0].x - 1, y: snake[0].y };
    if (directions === "down") head = { x: snake[0].x + 1, y: snake[0].y };
    if (directions === "left") head = { x: snake[0].x, y: snake[0].y - 1 };
    if (directions === "right") head = { x: snake[0].x, y: snake[0].y + 1 };

    // Wall collision
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        gameOver();
        return;
    }

    // Eating food
    if (head.x === food.x && head.y === food.y) {

        score += 10;
        scoreElement.innerText = score;

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore);
            highScoreElement.innerText = highScore;
        }

        blocks[`${food.x}-${food.y}`].classList.remove("food");

        food = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };

        snake.unshift(head);
        return;
    }

    snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.remove("fill"));
    snake.unshift(head);
    snake.pop();
    snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.add("fill"));
}

function startGame() {
    modal.style.display = "none";

    intervalId = setInterval(render, 300);
    timerIntervalId = setInterval(updateTimer, 1000);
}

function restartGame() {

    clearInterval(intervalId);
    clearInterval(timerIntervalId);

    score = 0;
    time = "00-00";
    scoreElement.innerText = score;
    timeElement.innerText = time;

    snake.forEach(seg => blocks[`${seg.x}-${seg.y}`].classList.remove("fill"));
    blocks[`${food.x}-${food.y}`].classList.remove("food");

    snake = [{ x: 1, y: 3 }];
    directions = "down";

    food = {
        x: Math.floor(Math.random() * rows),
        y: Math.floor(Math.random() * cols)
    };

    modal.style.display = "none";

    intervalId = setInterval(render, 300);
    timerIntervalId = setInterval(updateTimer, 1000);
}

// Buttons
startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);

// Controls
addEventListener("keydown", event => {
    if (event.key === "ArrowUp" && directions !== "down") directions = "up";
    if (event.key === "ArrowDown" && directions !== "up") directions = "down";
    if (event.key === "ArrowLeft" && directions !== "right") directions = "left";
    if (event.key === "ArrowRight" && directions !== "left") directions = "right";
});
