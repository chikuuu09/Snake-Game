import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  queueDirection,
  stepGame,
  toCellKey
} from "./snake-logic.js";

const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const bestScoreValue = document.querySelector("#best-score");
const statusValue = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let bestScore = 0;
let timerId = null;

const directionByKey = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  a: "left",
  A: "left",
  s: "down",
  S: "down",
  d: "right",
  D: "right"
};

function buildBoard() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    fragment.appendChild(cell);
  }

  board.appendChild(fragment);
}

function updateHud() {
  scoreValue.textContent = String(state.score);
  bestScoreValue.textContent = String(bestScore);
  statusValue.textContent =
    state.status === "game-over"
      ? "Game Over"
      : state.status === "paused"
        ? "Paused"
        : state.status === "ready"
          ? "Ready"
          : "Running";
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";
}

function render() {
  const snakeCells = new Set(state.snake.map(toCellKey));
  const headKey = toCellKey(state.snake[0]);
  const foodKey = state.food ? toCellKey(state.food) : "";

  [...board.children].forEach((cell, index) => {
    const x = index % GRID_SIZE;
    const y = Math.floor(index / GRID_SIZE);
    const key = `${x},${y}`;

    cell.className = "cell";

    if (snakeCells.has(key)) {
      cell.classList.add("snake");
    }

    if (key === headKey) {
      cell.classList.add("head");
    }

    if (key === foodKey) {
      cell.classList.add("food");
    }
  });

  updateHud();
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  if (state.status === "paused" || state.status === "game-over") {
    return;
  }

  state = stepGame(state);
  bestScore = Math.max(bestScore, state.score);
  render();

  if (state.status === "game-over") {
    stopTimer();
  }
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(tick, TICK_MS);
}

function restartGame() {
  state = createInitialState();
  render();
  startTimer();
  board.focus();
}

function togglePause() {
  if (state.status === "game-over") {
    return;
  }

  if (state.status === "paused") {
    state = { ...state, status: "running" };
    startTimer();
  } else {
    state = { ...state, status: "paused" };
    stopTimer();
  }

  render();
}

function handleDirectionInput(direction) {
  if (!direction || state.status === "game-over") {
    return;
  }

  if (state.status === "ready") {
    state = { ...state, status: "running" };
    startTimer();
  }

  if (state.status === "paused") {
    return;
  }

  state = {
    ...state,
    nextDirection: queueDirection(state.direction, direction)
  };
  render();
}

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  const direction = directionByKey[event.key];
  if (direction) {
    event.preventDefault();
    handleDirectionInput(direction);
  }
});

restartButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", togglePause);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirectionInput(button.dataset.direction);
    board.focus();
  });
});

buildBoard();
render();
board.focus();
