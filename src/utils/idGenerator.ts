let roomIdCounter = 0;
let playerIdCounter = 0;
let gameIdCounter = 0;
let gamePlayerIdCounter = 0;

export function generateRoomId(): number {
  return ++roomIdCounter;
}

export function generatePlayerId(): number {
  return ++playerIdCounter;
}

export function generateGameId(): number {
  return ++gameIdCounter;
}

export function generateGamePlayerId(): number {
  return ++gamePlayerIdCounter;
}

export function resetCounters(): void {
  roomIdCounter = 0;
  playerIdCounter = 0;
  gameIdCounter = 0;
  gamePlayerIdCounter = 0;
}
