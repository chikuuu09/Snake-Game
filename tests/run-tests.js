import assert from "node:assert/strict";

import {
  GRID_SIZE,
  createInitialState,
  placeFood,
  queueDirection,
  stepGame
} from "../src/snake-logic.js";

const tests = [
  {
    name: "queueDirection prevents immediate reversal",
    run() {
      assert.equal(queueDirection("right", "left"), "right");
      assert.equal(queueDirection("right", "up"), "up");
    }
  },
  {
    name: "stepGame moves the snake forward",
    run() {
      const state = createInitialState(() => 0);
      const nextState = stepGame({ ...state, status: "running" }, () => 0);

      assert.deepEqual(nextState.snake[0], { x: 5, y: 8 });
      assert.equal(nextState.snake.length, 3);
      assert.equal(nextState.status, "running");
    }
  },
  {
    name: "stepGame grows snake and increments score when food is eaten",
    run() {
      const state = {
        ...createInitialState(() => 0),
        status: "running",
        food: { x: 5, y: 8 }
      };
      const nextState = stepGame(state, () => 0);

      assert.equal(nextState.score, 1);
      assert.equal(nextState.snake.length, 4);
      assert.notDeepEqual(nextState.food, { x: 5, y: 8 });
    }
  },
  {
    name: "stepGame ends the game when the snake hits a wall",
    run() {
      const state = {
        gridSize: GRID_SIZE,
        snake: [{ x: GRID_SIZE - 1, y: 0 }],
        direction: "right",
        nextDirection: "right",
        food: { x: 0, y: 0 },
        score: 0,
        status: "running"
      };

      const nextState = stepGame(state, () => 0);
      assert.equal(nextState.status, "game-over");
    }
  },
  {
    name: "stepGame ends the game when the snake runs into itself",
    run() {
      const state = {
        gridSize: GRID_SIZE,
        snake: [
          { x: 2, y: 2 },
          { x: 3, y: 2 },
          { x: 3, y: 3 },
          { x: 2, y: 3 },
          { x: 1, y: 3 },
          { x: 1, y: 2 }
        ],
        direction: "left",
        nextDirection: "down",
        food: { x: 10, y: 10 },
        score: 3,
        status: "running"
      };

      const nextState = stepGame(state, () => 0);
      assert.equal(nextState.status, "game-over");
    }
  },
  {
    name: "placeFood only chooses unoccupied cells",
    run() {
      const snake = [
        { x: 0, y: 0 },
        { x: 1, y: 0 }
      ];
      const food = placeFood(snake, 2, () => 0.99);

      assert.deepEqual(food, { x: 1, y: 1 });
    }
  }
];

let passed = 0;

for (const test of tests) {
  try {
    test.run();
    console.log(`PASS ${test.name}`);
    passed += 1;
  } catch (error) {
    console.error(`FAIL ${test.name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

if (passed === tests.length) {
  console.log(`All ${passed} tests passed.`);
}
