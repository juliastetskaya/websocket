let roomIdCounter = 0;

export function generateRoomId(): number {
  return ++roomIdCounter;
}

export function resetCounters(): void {
  roomIdCounter = 0;
}
