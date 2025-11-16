let roomIdCounter = 0;
let playerIdCounter = 0;

export function generateRoomId(): number {
  return ++roomIdCounter;
}

export function generatePlayerId(): number {
  return ++playerIdCounter;
}

export function resetCounters(): void {
  roomIdCounter = 0;
  playerIdCounter = 0;
}
