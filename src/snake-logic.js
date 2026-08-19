export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";
export const TICK_MS = 160;

const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

export function createInitialState(random = Math.random) {
  const snake = [
    { x: 4, y: 8 },
    { x: 3, y: 8 },
    { x: 2, y: 8 }
  ];

  return {
    gridSize: GRID_SIZE,
    snake,
    direction: INITIAL_DIRECTION,
    nextDirection: INITIAL_DIRECTION,
    food: placeFood(snake, GRID_SIZE, random),
    score: 0,
    status: "ready"
  };
}

export function queueDirection(currentDirection, requestedDirection) {
  if (!DIRECTION_VECTORS[requestedDirection]) {
    return currentDirection;
  }

  return OPPOSITES[currentDirection] === requestedDirection
    ? currentDirection
    : requestedDirection;
}

export function stepGame(state, random = Math.random) {
  if (state.status === "game-over") {
    return state;
  }

  const direction = state.nextDirection;
  const vector = DIRECTION_VECTORS[direction];
  const currentHead = state.snake[0];
  const nextHead = {
    x: currentHead.x + vector.x,
    y: currentHead.y + vector.y
  };

  const eatsFood = Boolean(state.food) && nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = eatsFood ? state.snake : state.snake.slice(0, -1);
  const hitsWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize;
  const hitsSelf = bodyToCheck.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitsWall || hitsSelf) {
    return {
      ...state,
      direction,
      nextDirection: direction,
      status: "game-over"
    };
  }

  const snake = [nextHead, ...state.snake];

  if (!eatsFood) {
    snake.pop();
  }

  return {
    ...state,
    snake,
    direction,
    nextDirection: direction,
    food: eatsFood ? placeFood(snake, state.gridSize, random) : state.food,
    score: eatsFood ? state.score + 1 : state.score,
    status: "running"
  };
}

export function placeFood(snake, gridSize, random = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const openCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function toCellKey(position) {
  return `${position.x},${position.y}`;
}
