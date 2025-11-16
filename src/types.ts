export interface RoomPlayer {
  name: string;
  index: number;
}

export interface Room {
  roomId: number;
  roomUsers: RoomPlayer[];
}

export interface Player {
  name: string;
  password: string;
  index: number;
  wins: number;
}

export interface ShipWithDamage extends Ship {
  hits: Set<string>;
}

export interface Position {
  x: number;
  y: number;
}

export type ShipType = "small" | "medium" | "large" | "huge";

export interface Ship {
  position: Position;
  direction: boolean; // true = vertical, false = horizontal
  length: number;
  type: ShipType;
}

export interface GamePlayer {
  playerIndex: number;
  gamePlayerId: number;
  ships: ShipWithDamage[];
  board: Map<string, "miss" | "hit">;
}

export interface Game {
  gameId: number;
  roomId: number;
  players: Map<number, GamePlayer>;
  currentTurn: number;
  shipsReceived: Set<number>;
  status: "waiting_for_ships" | "in_progress" | "finished";
  winner?: number;
}

export type AttackStatus = "miss" | "shot" | "killed";
