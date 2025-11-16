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

export interface WSMessage {
  type: string;
  data: string | object;
  id: number;
}

export interface RegData {
  name: string;
  password: string;
}

export interface AddUserToRoomData {
  indexRoom: number;
}

export interface AddShipsData {
  gameId: number;
  ships: Ship[];
  indexPlayer: number;
}

export interface AttackData {
  gameId: number;
  x: number;
  y: number;
  indexPlayer: number;
}

export interface RandomAttackData {
  gameId: number;
  indexPlayer: number;
}

export interface RegResponse {
  name: string;
  index: number;
  error: boolean;
  errorText: string;
}

export interface CreateGameResponse {
  idGame: number;
  idPlayer: number;
}

export interface StartGameResponse {
  ships: Ship[];
  currentPlayerIndex: number;
}

export interface AttackResponse {
  position: Position;
  currentPlayer: number;
  status: "miss" | "killed" | "shot";
}

export interface TurnResponse {
  currentPlayer: number;
}

export interface FinishResponse {
  winPlayer: number;
}
