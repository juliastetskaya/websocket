import {
  Game,
  GamePlayer,
  AttackStatus,
  Position,
  ShipWithDamage,
} from "../types.js";
import {
  getShipCells,
  getCellsAroundShip,
  validateAttackCoordinates,
} from "../utils/validators.js";
import { getOpponentGamePlayer } from "./gameManager.js";

export function processAttack(
  game: Game,
  attackerGamePlayerId: number,
  x: number,
  y: number
): {
  status: AttackStatus;
  position: Position;
  missPositions?: Position[];
} | null {
  if (!validateAttackCoordinates(x, y)) {
    return null;
  }

  const opponent = getOpponentGamePlayer(game, attackerGamePlayerId);
  if (!opponent) {
    return null;
  }

  const cellKey = `${x},${y}`;

  if (opponent.board.has(cellKey)) {
    return null;
  }

  for (const ship of opponent.ships) {
    const shipCells = getShipCells(ship);
    const hitCell = shipCells.find((cell) => cell.x === x && cell.y === y);

    if (hitCell) {
      ship.hits.add(cellKey);
      opponent.board.set(cellKey, "hit");

      if (isShipKilled(ship)) {
        const missPositions = getCellsAroundShip(ship);

        for (const pos of missPositions) {
          const key = `${pos.x},${pos.y}`;
          if (!opponent.board.has(key)) {
            opponent.board.set(key, "miss");
          }
        }

        return {
          status: "killed",
          position: { x, y },
          missPositions,
        };
      }

      return {
        status: "shot",
        position: { x, y },
      };
    }
  }

  opponent.board.set(cellKey, "miss");
  return {
    status: "miss",
    position: { x, y },
  };
}

export function getRandomAttackCoordinates(
  opponent: GamePlayer
): Position | null {
  const availableCells: Position[] = [];

  for (let x = 0; x < 10; x++) {
    for (let y = 0; y < 10; y++) {
      const key = `${x},${y}`;
      if (!opponent.board.has(key)) {
        availableCells.push({ x, y });
      }
    }
  }

  if (availableCells.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * availableCells.length);
  return availableCells[randomIndex];
}

function isShipKilled(ship: ShipWithDamage): boolean {
  return ship.hits.size === ship.length;
}
