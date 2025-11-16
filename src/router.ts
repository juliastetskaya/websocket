import { WebSocket } from "ws";
import {
  WSMessage,
  RegData,
  AddUserToRoomData,
  AddShipsData,
  AttackData,
  RandomAttackData,
  RegResponse,
  CreateGameResponse,
  StartGameResponse,
  AttackResponse,
  TurnResponse,
  FinishResponse,
} from "./types.js";
import {
  registerOrLoginPlayer,
  getPlayerByIndex,
  incrementPlayerWins,
  getWinners,
  setPlayerConnection,
  getPlayerIndexByConnection,
} from "./database/players.js";
import {
  createRoom,
  addPlayerToRoom,
  getRoom,
  getAvailableRooms,
  removeRoom,
} from "./managers/roomManager.js";
import {
  createGame,
  getGame,
  setPlayerShips,
  isGameReady,
  startGame,
  switchTurn,
  finishGame,
  areAllShipsDestroyed,
  getOpponentGamePlayer,
} from "./managers/gameManager.js";
import {
  processAttack,
  getRandomAttackCoordinates,
} from "./managers/attackManager.js";
import { validateShipPlacement } from "./utils/validators.js";
import { logCommand, logResult, logError, logInfo } from "./utils/logger.js";
import {
  generateBotShips,
  getBotAttackCoordinates,
  getBotCredentials,
  isBotPlayer,
} from "./managers/botManager.js";

export function handleMessage(
  ws: WebSocket,
  message: string,
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  try {
    const parsedMessage: WSMessage = JSON.parse(message);
    const { type, data } = parsedMessage;

    let parsedData: any = data;
    if (typeof data === "string" && data !== "") {
      try {
        parsedData = JSON.parse(data);
      } catch (e) {
        parsedData = data;
      }
    }

    logCommand(type, parsedData);

    switch (type) {
      case "reg":
        handleRegistration(ws, parsedData as RegData, broadcast);
        break;

      case "create_room":
        handleCreateRoom(ws, broadcast);
        break;

      case "single_play":
        handleSinglePlay(ws, broadcast, sendToPlayer);
        break;

      case "add_user_to_room":
        handleAddUserToRoom(
          ws,
          parsedData as AddUserToRoomData,
          broadcast,
          sendToPlayer
        );
        break;

      case "add_ships":
        handleAddShips(ws, parsedData as AddShipsData, sendToPlayer);
        break;

      case "attack":
        handleAttack(ws, parsedData as AttackData, sendToPlayer);
        break;

      case "randomAttack":
        handleRandomAttack(ws, parsedData as RandomAttackData, sendToPlayer);
        break;

      default:
        logError("Unknown message type", type);
    }
  } catch (error) {
    logError("Message handling", error);
  }
}

function handleRegistration(
  ws: WebSocket,
  data: RegData,
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void
): void {
  const { name, password } = data;
  const result = registerOrLoginPlayer(name, password);

  const response: RegResponse = {
    name: result.player.name,
    index: result.player.index,
    error: !!result.error,
    errorText: result.error || "",
  };

  const message: WSMessage = {
    type: "reg",
    data: JSON.stringify(response),
    id: 0,
  };

  ws.send(JSON.stringify(message));
  logResult("reg", response);

  if (!result.error) {
    setPlayerConnection(result.player.index, ws);
    broadcastRoomUpdate(broadcast);
    broadcastWinnersUpdate(broadcast);
  }
}

function handleCreateRoom(
  ws: WebSocket,
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void
): void {
  const playerIndex = getPlayerIndexByConnection(ws);
  if (!playerIndex) return;

  const player = getPlayerByIndex(playerIndex);
  if (!player) return;

  const room = createRoom({
    name: player.name,
    index: player.index,
  });

  logResult("create_room", { roomId: room.roomId });
  broadcastRoomUpdate(broadcast);
}

function handleSinglePlay(
  ws: WebSocket,
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const playerIndex = getPlayerIndexByConnection(ws);
  if (!playerIndex) return;

  const player = getPlayerByIndex(playerIndex);
  if (!player) return;

  const botCreds = getBotCredentials();
  const botResult = registerOrLoginPlayer(botCreds.name, botCreds.password);

  if (botResult.error) {
    logError("single_play", "Failed to register bot");
    return;
  }

  const room = createRoom({
    name: player.name,
    index: player.index,
  });

  logResult("single_play_room_created", { roomId: room.roomId });

  const roomWithBot = addPlayerToRoom(room.roomId, {
    name: botResult.player.name,
    index: botResult.player.index,
  });

  if (!roomWithBot) {
    logError("single_play", "Failed to add bot to room");
    return;
  }

  logResult("single_play_bot_added", { roomId: roomWithBot.roomId });

  const game = createGame(
    roomWithBot.roomId,
    roomWithBot.roomUsers[0].index,
    roomWithBot.roomUsers[1].index
  );

  for (const gamePlayer of game.players.values()) {
    const createGameResponse: CreateGameResponse = {
      idGame: game.gameId,
      idPlayer: gamePlayer.gamePlayerId,
    };

    const message: WSMessage = {
      type: "create_game",
      data: JSON.stringify(createGameResponse),
      id: 0,
    };

    sendToPlayer(gamePlayer.playerIndex, message);
    logResult("create_game", createGameResponse);
  }

  const botShips = generateBotShips();
  const botGamePlayer = Array.from(game.players.values()).find(
    (gp) => gp.playerIndex === botResult.player.index
  );

  if (botGamePlayer) {
    setPlayerShips(game, botGamePlayer.gamePlayerId, botShips);
    logResult("bot_ships_placed", {
      gameId: game.gameId,
      botPlayerId: botGamePlayer.gamePlayerId,
      shipsCount: botShips.length,
    });
  }

  removeRoom(roomWithBot.roomId);
  broadcastRoomUpdate(broadcast);
}

function handleAddUserToRoom(
  ws: WebSocket,
  data: AddUserToRoomData,
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const playerIndex = getPlayerIndexByConnection(ws);
  if (!playerIndex) return;

  const player = getPlayerByIndex(playerIndex);
  if (!player) return;

  const existingRoom = getRoom(data.indexRoom);
  if (
    existingRoom &&
    existingRoom.roomUsers.some((u) => u.index === player.index)
  ) {
    logError("add_user_to_room", "Cannot join your own room");
    return;
  }

  const room = addPlayerToRoom(data.indexRoom, {
    name: player.name,
    index: player.index,
  });

  if (!room) {
    logError("add_user_to_room", "Room not found or full");
    return;
  }

  logResult("add_user_to_room", {
    roomId: room.roomId,
    players: room.roomUsers,
  });

  const game = createGame(
    room.roomId,
    room.roomUsers[0].index,
    room.roomUsers[1].index
  );

  for (const gamePlayer of game.players.values()) {
    const createGameResponse: CreateGameResponse = {
      idGame: game.gameId,
      idPlayer: gamePlayer.gamePlayerId,
    };

    const message: WSMessage = {
      type: "create_game",
      data: JSON.stringify(createGameResponse),
      id: 0,
    };

    sendToPlayer(gamePlayer.playerIndex, message);
    logResult("create_game", createGameResponse);
  }

  removeRoom(room.roomId);
  broadcastRoomUpdate(broadcast);
}

function handleAddShips(
  ws: WebSocket,
  data: AddShipsData,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const { gameId, ships, indexPlayer } = data;

  const game = getGame(gameId);
  if (!game) {
    logError("add_ships", "Game not found");
    return;
  }

  const gamePlayer = game.players.get(indexPlayer);
  if (!gamePlayer) {
    logError(
      "add_ships",
      `Game player not found for gamePlayerId: ${indexPlayer}`
    );
    return;
  }

  const validation = validateShipPlacement(ships);
  if (!validation.valid) {
    logError("add_ships", validation.error);
    return;
  }

  setPlayerShips(game, gamePlayer.gamePlayerId, ships);
  logResult("add_ships", {
    gameId,
    playerId: gamePlayer.gamePlayerId,
    shipsReceived: game.shipsReceived.size,
    totalPlayers: game.players.size,
  });

  const ready = isGameReady(game);
  logResult("add_ships_check", {
    isReady: ready,
    shipsReceived: Array.from(game.shipsReceived),
    playerIds: Array.from(game.players.keys()),
  });

  if (ready) {
    startGame(game);
    logResult("game_started", { gameId, currentTurn: game.currentTurn });

    for (const gp of game.players.values()) {
      const startGameResponse: StartGameResponse = {
        ships: gp.ships.map((s) => ({
          position: s.position,
          direction: s.direction,
          length: s.length,
          type: s.type,
        })),
        currentPlayerIndex: gp.gamePlayerId,
      };

      const message: WSMessage = {
        type: "start_game",
        data: JSON.stringify(startGameResponse),
        id: 0,
      };

      sendToPlayer(gp.playerIndex, message);
      logResult("start_game", startGameResponse);
    }

    sendTurnUpdate(game, sendToPlayer);

    makeBotMoveIfNeeded(game, sendToPlayer);
  } else {
    logResult("add_ships_waiting", {
      message: "Waiting for other player to send ships",
    });
  }
}

function handleAttack(
  ws: WebSocket,
  data: AttackData,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const { gameId, x, y, indexPlayer } = data;

  const game = getGame(gameId);
  if (!game) {
    logError("attack", "Game not found");
    return;
  }

  const gamePlayer = game.players.get(indexPlayer);
  if (!gamePlayer) {
    logError(
      "attack",
      `Game player not found for gamePlayerId: ${indexPlayer}`
    );
    return;
  }

  if (game.currentTurn !== gamePlayer.gamePlayerId) {
    logError("attack", "Not player's turn");
    return;
  }

  const result = processAttack(game, gamePlayer.gamePlayerId, x, y);
  if (!result) {
    logError("attack", "Invalid attack");
    return;
  }

  const attackResponse: AttackResponse = {
    position: result.position,
    currentPlayer: gamePlayer.gamePlayerId,
    status: result.status,
  };

  sendAttackResponse(game, attackResponse, sendToPlayer);

  if (result.status === "killed" && result.missPositions) {
    for (const pos of result.missPositions) {
      const missResponse: AttackResponse = {
        position: pos,
        currentPlayer: gamePlayer.gamePlayerId,
        status: "miss",
      };
      sendAttackResponse(game, missResponse, sendToPlayer);
    }
  }

  const opponent = getOpponentGamePlayer(game, gamePlayer.gamePlayerId);
  if (opponent && areAllShipsDestroyed(opponent)) {
    finishGame(game, gamePlayer.gamePlayerId);

    const finishResponse: FinishResponse = {
      winPlayer: gamePlayer.gamePlayerId,
    };

    const message: WSMessage = {
      type: "finish",
      data: JSON.stringify(finishResponse),
      id: 0,
    };

    for (const gp of game.players.values()) {
      sendToPlayer(gp.playerIndex, message);
    }

    logResult("finish", finishResponse);

    incrementPlayerWins(gamePlayer.playerIndex);

    const winnersMessage: WSMessage = {
      type: "update_winners",
      data: JSON.stringify(getWinners()),
      id: 0,
    };

    for (const gp of game.players.values()) {
      sendToPlayer(gp.playerIndex, winnersMessage);
    }

    return;
  }

  if (result.status === "miss" || result.status === "killed") {
    switchTurn(game);
  }

  sendTurnUpdate(game, sendToPlayer);

  makeBotMoveIfNeeded(game, sendToPlayer);
}

function handleRandomAttack(
  ws: WebSocket,
  data: RandomAttackData,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const { gameId, indexPlayer } = data;

  const game = getGame(gameId);
  if (!game) {
    logError("randomAttack", "Game not found");
    return;
  }

  const gamePlayer = game.players.get(indexPlayer);
  if (!gamePlayer) {
    logError(
      "randomAttack",
      `Game player not found for gamePlayerId: ${indexPlayer}`
    );
    return;
  }

  if (game.currentTurn !== gamePlayer.gamePlayerId) {
    logError("randomAttack", "Not player's turn");
    return;
  }

  const opponent = getOpponentGamePlayer(game, gamePlayer.gamePlayerId);
  if (!opponent) {
    logError("randomAttack", "Opponent not found");
    return;
  }

  const coords = getRandomAttackCoordinates(opponent);
  if (!coords) {
    logError("randomAttack", "No available cells");
    return;
  }

  handleAttack(
    ws,
    {
      gameId,
      x: coords.x,
      y: coords.y,
      indexPlayer,
    },
    sendToPlayer
  );
}

function makeBotMoveIfNeeded(
  game: any,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const currentPlayer = game.players.get(game.currentTurn);
  if (!currentPlayer) return;

  const player = getPlayerByIndex(currentPlayer.playerIndex);
  if (!player || !isBotPlayer(player.name)) return;

  setTimeout(() => {
    makeBotAttack(game, currentPlayer.gamePlayerId, sendToPlayer);
  }, 1000);
}

function makeBotAttack(
  game: any,
  botGamePlayerId: number,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const opponent = getOpponentGamePlayer(game, botGamePlayerId);
  if (!opponent) return;

  const attackedCells = new Set(opponent.board.keys());

  const coords = getBotAttackCoordinates(attackedCells);

  logInfo(`Bot attacking at (${coords.x}, ${coords.y})`);

  const result = processAttack(game, botGamePlayerId, coords.x, coords.y);
  if (!result) {
    logError("bot_attack", "Invalid attack");
    return;
  }

  const attackResponse: AttackResponse = {
    position: result.position,
    currentPlayer: botGamePlayerId,
    status: result.status,
  };

  sendAttackResponse(game, attackResponse, sendToPlayer);

  if (result.status === "killed" && result.missPositions) {
    for (const pos of result.missPositions) {
      const missResponse: AttackResponse = {
        position: pos,
        currentPlayer: botGamePlayerId,
        status: "miss",
      };
      sendAttackResponse(game, missResponse, sendToPlayer);
    }
  }

  if (areAllShipsDestroyed(opponent)) {
    finishGame(game, botGamePlayerId);

    const finishResponse: FinishResponse = {
      winPlayer: botGamePlayerId,
    };

    const message: WSMessage = {
      type: "finish",
      data: JSON.stringify(finishResponse),
      id: 0,
    };

    for (const gp of game.players.values()) {
      sendToPlayer(gp.playerIndex, message);
    }

    logResult("finish", finishResponse);

    const botPlayer = game.players.get(botGamePlayerId);
    if (botPlayer) {
      incrementPlayerWins(botPlayer.playerIndex);
    }

    const winnersMessage: WSMessage = {
      type: "update_winners",
      data: JSON.stringify(getWinners()),
      id: 0,
    };

    for (const gp of game.players.values()) {
      sendToPlayer(gp.playerIndex, winnersMessage);
    }

    return;
  }

  if (result.status === "miss" || result.status === "killed") {
    switchTurn(game);
    sendTurnUpdate(game, sendToPlayer);
  } else {
    sendTurnUpdate(game, sendToPlayer);
    makeBotMoveIfNeeded(game, sendToPlayer);
  }
}

function sendAttackResponse(
  game: any,
  response: AttackResponse,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const message: WSMessage = {
    type: "attack",
    data: JSON.stringify(response),
    id: 0,
  };

  for (const gp of game.players.values()) {
    sendToPlayer(gp.playerIndex, message);
  }

  logResult("attack", response);
}

function sendTurnUpdate(
  game: any,
  sendToPlayer: (playerIndex: number, msg: WSMessage) => void
): void {
  const turnResponse: TurnResponse = {
    currentPlayer: game.currentTurn,
  };

  const message: WSMessage = {
    type: "turn",
    data: JSON.stringify(turnResponse),
    id: 0,
  };

  for (const gp of game.players.values()) {
    sendToPlayer(gp.playerIndex, message);
  }

  logResult("turn", turnResponse);
}

function broadcastRoomUpdate(
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void
): void {
  const rooms = getAvailableRooms();
  const message: WSMessage = {
    type: "update_room",
    data: JSON.stringify(rooms),
    id: 0,
  };

  broadcast(message);
  logResult("update_room", rooms);
}

function broadcastWinnersUpdate(
  broadcast: (msg: WSMessage, exclude?: WebSocket) => void
): void {
  const winners = getWinners();
  const message: WSMessage = {
    type: "update_winners",
    data: JSON.stringify(winners),
    id: 0,
  };

  broadcast(message);
  logResult("update_winners", winners);
}
