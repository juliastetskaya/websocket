import { Game, GamePlayer, Ship, ShipWithDamage } from "../types.js";
import { generateGameId, generateGamePlayerId } from "../utils/idGenerator.js";

const games = new Map<number, Game>(); // gameId -> Game
const playerGameMapping = new Map<number, number>(); // playerIndex -> gameId

export function createGame(
  roomId: number,
  player1Index: number,
  player2Index: number
): Game {
  const gameId = generateGameId();
  const gamePlayer1Id = generateGamePlayerId();
  const gamePlayer2Id = generateGamePlayerId();

  const game: Game = {
    gameId,
    roomId,
    players: new Map(),
    currentTurn: 0,
    shipsReceived: new Set(),
    status: "waiting_for_ships",
  };

  const gamePlayer1: GamePlayer = {
    playerIndex: player1Index,
    gamePlayerId: gamePlayer1Id,
    ships: [],
    board: new Map(),
  };

  const gamePlayer2: GamePlayer = {
    playerIndex: player2Index,
    gamePlayerId: gamePlayer2Id,
    ships: [],
    board: new Map(),
  };

  game.players.set(gamePlayer1Id, gamePlayer1);
  game.players.set(gamePlayer2Id, gamePlayer2);

  games.set(gameId, game);
  playerGameMapping.set(player1Index, gameId);
  playerGameMapping.set(player2Index, gameId);

  return game;
}

export function getGame(gameId: number): Game | undefined {
  return games.get(gameId);
}

export function getGameByPlayerId(playerIndex: number): Game | undefined {
  const gameId = playerGameMapping.get(playerIndex);
  if (!gameId) return undefined;
  return games.get(gameId);
}

export function getGamePlayerByPlayerIndex(
  game: Game,
  playerIndex: number
): GamePlayer | undefined {
  for (const gamePlayer of game.players.values()) {
    if (gamePlayer.playerIndex === playerIndex) {
      return gamePlayer;
    }
  }
  return undefined;
}

export function getGamePlayerByGamePlayerId(
  game: Game,
  gamePlayerId: number
): GamePlayer | undefined {
  return game.players.get(gamePlayerId);
}

export function getOpponentGamePlayer(
  game: Game,
  gamePlayerId: number
): GamePlayer | undefined {
  for (const [id, player] of game.players.entries()) {
    if (id !== gamePlayerId) {
      return player;
    }
  }
  return undefined;
}

export function setPlayerShips(
  game: Game,
  gamePlayerId: number,
  ships: Ship[]
): void {
  const gamePlayer = game.players.get(gamePlayerId);
  if (!gamePlayer) return;

  gamePlayer.ships = ships.map((ship) => ({
    ...ship,
    hits: new Set<string>(),
  }));

  game.shipsReceived.add(gamePlayerId);
}

export function startGame(game: Game): void {
  game.status = "in_progress";

  const playerIds = Array.from(game.players.keys());
  const randomIndex = Math.floor(Math.random() * playerIds.length);
  game.currentTurn = playerIds[randomIndex];
}

export function switchTurn(game: Game): void {
  const playerIds = Array.from(game.players.keys());
  const currentIndex = playerIds.indexOf(game.currentTurn);
  const nextIndex = (currentIndex + 1) % playerIds.length;
  game.currentTurn = playerIds[nextIndex];
}

export function finishGame(game: Game, winnerGamePlayerId: number): void {
  game.status = "finished";
  game.winner = winnerGamePlayerId;
}

export function removeGame(gameId: number): void {
  const game = games.get(gameId);
  if (game) {
    for (const gamePlayer of game.players.values()) {
      playerGameMapping.delete(gamePlayer.playerIndex);
    }
  }
  games.delete(gameId);
}

export function isGameReady(game: Game): boolean {
  return game.shipsReceived.size === game.players.size;
}

export function areAllShipsDestroyed(gamePlayer: GamePlayer): boolean {
  for (const ship of gamePlayer.ships) {
    const shipCells = getShipCellsCount(ship);
    if (ship.hits.size < shipCells) {
      return false;
    }
  }
  return true;
}

function getShipCellsCount(ship: ShipWithDamage): number {
  return ship.length;
}
