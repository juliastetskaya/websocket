import { Room, RoomPlayer } from "../types.js";
import { generateRoomId } from "../utils/idGenerator.js";

const rooms = new Map<number, Room>(); // roomId -> Room

export function createRoom(player: RoomPlayer): Room {
  const roomId = generateRoomId();
  const room: Room = {
    roomId,
    roomUsers: [player],
  };

  rooms.set(roomId, room);
  return room;
}

export function addPlayerToRoom(
  roomId: number,
  player: RoomPlayer
): Room | null {
  const room = rooms.get(roomId);

  if (!room) {
    return null;
  }

  if (room.roomUsers.length >= 2) {
    return null;
  }

  room.roomUsers.push(player);
  return room;
}

export function getRoom(roomId: number): Room | undefined {
  return rooms.get(roomId);
}

export function removeRoom(roomId: number): void {
  rooms.delete(roomId);
}

export function getAvailableRooms(): Room[] {
  return Array.from(rooms.values()).filter(
    (room) => room.roomUsers.length === 1
  );
}

export function getRoomByPlayerId(playerIndex: number): Room | undefined {
  for (const room of rooms.values()) {
    if (room.roomUsers.some((user) => user.index === playerIndex)) {
      return room;
    }
  }
  return undefined;
}
