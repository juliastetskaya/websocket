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
