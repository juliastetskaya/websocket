export interface RoomPlayer {
  name: string;
  index: number;
}

export interface Room {
  roomId: number;
  roomUsers: RoomPlayer[];
}
