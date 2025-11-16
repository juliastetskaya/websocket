import { WebSocket } from "ws";

import { Player } from "../types.js";
import { generatePlayerId } from "../utils/idGenerator.js";

const players = new Map<string, Player>(); // name -> Player
const activeConnections = new Map<number, WebSocket>(); // playerIndex -> WebSocket

export function registerOrLoginPlayer(
  name: string,
  password: string
): { player: Player; isNew: boolean; error?: string } {
  const existingPlayer = players.get(name);

  if (existingPlayer) {
    if (existingPlayer.password !== password) {
      return {
        player: existingPlayer,
        isNew: false,
        error: "Invalid password",
      };
    }
    return {
      player: existingPlayer,
      isNew: false,
    };
  }

  const newPlayer: Player = {
    name,
    password,
    index: generatePlayerId(),
    wins: 0,
  };

  players.set(name, newPlayer);

  return {
    player: newPlayer,
    isNew: true,
  };
}

export function getPlayer(name: string): Player | undefined {
  return players.get(name);
}

export function getPlayerByIndex(index: number): Player | undefined {
  for (const player of players.values()) {
    if (player.index === index) {
      return player;
    }
  }
  return undefined;
}

export function incrementPlayerWins(playerIndex: number): void {
  const player = getPlayerByIndex(playerIndex);
  if (player) {
    player.wins++;
  }
}

export function getAllPlayers(): Player[] {
  return Array.from(players.values());
}

export function getWinners(): Array<{ name: string; wins: number }> {
  return Array.from(players.values())
    .filter((p) => p.wins > 0)
    .sort((a, b) => b.wins - a.wins)
    .map((p) => ({ name: p.name, wins: p.wins }));
}

export function setPlayerConnection(playerIndex: number, ws: WebSocket): void {
  activeConnections.set(playerIndex, ws);
}

export function removePlayerConnection(playerIndex: number): void {
  activeConnections.delete(playerIndex);
}

export function getPlayerConnection(
  playerIndex: number
): WebSocket | undefined {
  return activeConnections.get(playerIndex);
}

export function getPlayerIndexByConnection(ws: WebSocket): number | undefined {
  for (const [index, connection] of activeConnections.entries()) {
    if (connection === ws) {
      return index;
    }
  }
  return undefined;
}
