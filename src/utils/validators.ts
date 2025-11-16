import { Ship, Position } from "../types.js";

const BOARD_SIZE = 10;
const TOTAL_SHIP_COUNT = 10;
const SHIP_LENGTHS: Record<string, number> = {
  small: 1,
  medium: 2,
  large: 3,
  huge: 4,
};

export function validateShipPlacement(ships: Ship[]): {
  valid: boolean;
  error?: string;
} {
  if (ships.length !== TOTAL_SHIP_COUNT) {
    return {
      valid: false,
      error: `Must have exactly 10 ships, got ${ships.length}`,
    };
  }

  const shipCounts: Record<string, number> = {
    huge: 0,
    large: 0,
    medium: 0,
    small: 0,
  };

  for (const ship of ships) {
    if (shipCounts[ship.type] !== undefined) {
      shipCounts[ship.type]++;
    }
  }

  if (shipCounts.huge !== 1) {
    return {
      valid: false,
      error: `Must have exactly 1 huge ship, got ${shipCounts.huge}`,
    };
  }
  if (shipCounts.large !== 2) {
    return {
      valid: false,
      error: `Must have exactly 2 large ships, got ${shipCounts.large}`,
    };
  }
  if (shipCounts.medium !== 3) {
    return {
      valid: false,
      error: `Must have exactly 3 medium ships, got ${shipCounts.medium}`,
    };
  }
  if (shipCounts.small !== 4) {
    return {
      valid: false,
      error: `Must have exactly 4 small ships, got ${shipCounts.small}`,
    };
  }

  for (const ship of ships) {
    if (SHIP_LENGTHS[ship.type] !== ship.length) {
      return {
        valid: false,
        error: `Ship type ${ship.type} must have length ${
          SHIP_LENGTHS[ship.type]
        }`,
      };
    }

    const cells = getShipCells(ship);

    for (const cell of cells) {
      if (
        cell.x < 0 ||
        cell.x >= BOARD_SIZE ||
        cell.y < 0 ||
        cell.y >= BOARD_SIZE
      ) {
        return {
          valid: false,
          error: `Ship at (${ship.position.x}, ${
            ship.position.y
          }) with length ${ship.length} and direction ${
            ship.direction ? "horizontal" : "vertical"
          } goes outside board at cell (${cell.x}, ${cell.y})`,
        };
      }
    }
  }

  const occupiedCells = new Set<string>();
  for (const ship of ships) {
    const cells = getShipCells(ship);
    for (const cell of cells) {
      const key = `${cell.x},${cell.y}`;
      if (occupiedCells.has(key)) {
        return { valid: false, error: "Ships cannot overlap" };
      }
      occupiedCells.add(key);
    }
  }

  return { valid: true };
}

export function getShipCells(ship: Ship): Position[] {
  const cells: Position[] = [];
  const { x, y } = ship.position;

  for (let i = 0; i < ship.length; i++) {
    if (ship.direction) {
      cells.push({ x, y: y + i });
    } else {
      cells.push({ x: x + i, y });
    }
  }

  return cells;
}

function shipsTouch(ship1: Ship, ship2: Ship): boolean {
  const cells1 = getShipCells(ship1);
  const cells2 = getShipCells(ship2);

  for (const cell1 of cells1) {
    for (const cell2 of cells2) {
      const dx = Math.abs(cell1.x - cell2.x);
      const dy = Math.abs(cell1.y - cell2.y);

      if (dx <= 1 && dy <= 1 && !(dx === 0 && dy === 0)) {
        return true;
      }
    }
  }

  return false;
}

export function validateAttackCoordinates(x: number, y: number): boolean {
  return x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;
}

export function getCellsAroundShip(ship: Ship): Position[] {
  const cells = getShipCells(ship);
  const surroundingCells = new Set<string>();

  for (const cell of cells) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const newX = cell.x + dx;
        const newY = cell.y + dy;

        if (dx === 0 && dy === 0) continue;

        if (newX < 0 || newX >= BOARD_SIZE || newY < 0 || newY >= BOARD_SIZE)
          continue;

        const isShipCell = cells.some((c) => c.x === newX && c.y === newY);
        if (isShipCell) continue;

        surroundingCells.add(`${newX},${newY}`);
      }
    }
  }

  return Array.from(surroundingCells).map((key) => {
    const [x, y] = key.split(",").map(Number);
    return { x, y };
  });
}
