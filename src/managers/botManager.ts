import { Ship, Position } from "../types.js";
import { getShipCells, validateShipPlacement } from "../utils/validators.js";

const BOT_NAME = "Bot";
const BOT_PASSWORD = "bot_password_secret";

export function generateBotShips(): Ship[] {
  let attempts = 0;
  const maxGlobalAttempts = 100;

  while (attempts < maxGlobalAttempts) {
    attempts++;
    const result = tryGenerateAllShips();

    if (result.length === 10) {
      const validation = validateShipPlacement(result);
      if (validation.valid) {
        console.log(
          `Bot: Successfully placed all 10 ships on attempt ${attempts}`
        );
        logShipsSummary(result);
        return result;
      } else {
        console.error(
          `Bot: Validation failed on attempt ${attempts}: ${validation.error}`
        );
      }
    }
  }

  console.error(
    `Bot: Failed to place all ships after ${maxGlobalAttempts} attempts`
  );
  return tryGenerateAllShips();
}

function tryGenerateAllShips(): Ship[] {
  const ships: Ship[] = [];
  const board: boolean[][] = [];
  for (let i = 0; i < 10; i++) {
    board.push(Array(10).fill(false));
  }

  const shipConfigs: Array<[string, number, number]> = [
    ["huge", 4, 1],
    ["large", 3, 2],
    ["medium", 2, 3],
    ["small", 1, 4],
  ];

  for (const [type, length, count] of shipConfigs) {
    for (let i = 0; i < count; i++) {
      let placed = false;
      let attempts = 0;
      const maxAttempts = 200;

      while (!placed && attempts < maxAttempts) {
        attempts++;

        const direction = Math.random() < 0.5;
        const x = Math.floor(Math.random() * 10);
        const y = Math.floor(Math.random() * 10);

        const ship: Ship = {
          position: { x, y },
          direction,
          length,
          type: type as any,
        };

        // Check if ship can be placed
        if (canPlaceShip(ship, board)) {
          ships.push(ship);
          placeShipOnBoard(ship, board);
          placed = true;
        }
      }

      if (!placed) {
        return [];
      }
    }
  }

  return ships;
}

function canPlaceShip(ship: Ship, board: boolean[][]): boolean {
  const cells = getShipCells(ship);

  for (const cell of cells) {
    if (cell.x < 0 || cell.x >= 10 || cell.y < 0 || cell.y >= 10) {
      return false;
    }
  }

  for (const cell of cells) {
    if (board[cell.y][cell.x] === true) {
      return false;
    }
  }
  return true;
}

function placeShipOnBoard(ship: Ship, board: boolean[][]): void {
  const cells = getShipCells(ship);
  for (const cell of cells) {
    if (board[cell.y][cell.x] === true) {
      console.error(
        `Bot: WARNING - Overwriting cell (${cell.x}, ${cell.y}) for ship type ${ship.type}`
      );
    }
    board[cell.y][cell.x] = true;
  }
}

function logShipsSummary(ships: Ship[]): void {
  const counts = { huge: 0, large: 0, medium: 0, small: 0 };
  for (const ship of ships) {
    counts[ship.type]++;
  }
  console.log(
    `Bot ships: huge=${counts.huge}, large=${counts.large}, medium=${counts.medium}, small=${counts.small}`
  );
}

export function getBotAttackCoordinates(attackedCells: Set<string>): Position {
  const availableCells: Position[] = [];

  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      const key = `${x},${y}`;
      if (!attackedCells.has(key)) {
        availableCells.push({ x, y });
      }
    }
  }

  if (availableCells.length === 0) {
    return {
      x: Math.floor(Math.random() * 10),
      y: Math.floor(Math.random() * 10),
    };
  }

  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
}

export function getBotCredentials() {
  return {
    name: BOT_NAME,
    password: BOT_PASSWORD,
  };
}

export function isBotPlayer(playerName: string): boolean {
  return playerName === BOT_NAME;
}
