# WebSocket Battleship Server

## Overview

Complete TypeScript implementation of a WebSocket-based battleship game server with multiplayer and single-player (bot) support.

## Features Implemented

### ✅ Core Functionality

- **Player Management**: Registration/login with in-memory database
- **Room System**: Create and join game rooms
- **Game Sessions**: Full game lifecycle management
- **Ship Placement**: Validation of 10 ships (1×4, 2×3, 3×2, 4×1)
- **Attack System**: Hit/miss/kill detection with turn management
- **Winner Tracking**: Leaderboard with win statistics
- **Comprehensive Logging**: All commands and results are logged
- **🤖 Bot Support**: Single-player mode with AI opponent

### ✅ Technical Requirements

- ✅ TypeScript implementation (no classes, functional approach)
- ✅ Node.js 24.x.x compatible
- ✅ WebSocket server on port 3000
- ✅ HTTP server on port 8181 for frontend
- ✅ All messages in JSON format
- ✅ Proper error handling and validation

## Project Structure

```
websockets-ui/
├── src/
│   ├── types.ts                    # TypeScript type definitions
│   ├── server.ts                   # WebSocket server
│   ├── router.ts                   # Message routing and handlers
│   ├── database/
│   │   └── players.ts              # In-memory player storage
│   ├── managers/
│   │   ├── roomManager.ts          # Room management
│   │   ├── gameManager.ts          # Game session management
│   │   ├── attackManager.ts        # Attack logic
│   │   └── botManager.ts           # Bot AI and ship generation
│   ├── utils/
│   │   ├── idGenerator.ts          # Unique ID generation
│   │   ├── logger.ts               # Logging utilities
│   │   └── validators.ts           # Ship placement validation
│   └── http_server/
│       └── index.ts                # Static file server
├── index.ts                        # Main entry point
├── tsconfig.json                   # TypeScript configuration
└── package.json                    # Dependencies and scripts
```

## Installation & Running

```bash
# Install dependencies
npm install

# Start server (production)
npm start

# Start server (development with auto-reload)
npm run start:dev
```

The server will start:

- WebSocket server on `ws://localhost:3000`
- HTTP server on `http://localhost:8181`

## Game Modes

### Multiplayer Mode

1. Player 1: Register → Create room
2. Player 2: Register → Join room
3. Both players: Place ships
4. Game starts automatically

### Single Player Mode (Bot)

1. Player: Register → Send `single_play` command
2. Bot automatically joins and places ships
3. Player: Place ships
4. Game starts automatically
5. Bot attacks automatically on its turn

## Commands

### Standard Commands

All commands from the specification are supported:

- `reg` - Player registration/login
- `create_room` - Create game room
- `add_user_to_room` - Join existing room
- `add_ships` - Place ships on board
- `attack` - Attack specific coordinates
- `randomAttack` - Random attack
- `single_play` - **NEW**: Start game with bot

## Ship Validation Rules

### Ship Configuration

- **1 Huge ship**: 4 cells
- **2 Large ships**: 3 cells each
- **3 Medium ships**: 2 cells each
- **4 Small ships**: 1 cell each
- **Total**: 10 ships

### Placement Rules

- Ships must be within 10×10 board (coordinates 0-9)
- Ships cannot overlap
- Ships CAN touch each other (updated rule)
- Ships can be placed horizontally (direction=false) or vertically (direction=true)

## Attack Logic

### Attack Results

- **miss**: Empty cell hit → turn switches to opponent
- **shot**: Ship cell hit but ship not destroyed → same player continues
- **killed**: All ship cells destroyed → surrounding cells marked as miss, same player continues

### Turn Management

- First player selected randomly at game start
- Turn switches only on miss or after killing a ship
- Player continues attacking after successful hit (shot status)

### Win Condition

- Game ends when all opponent's ships are destroyed
- Winner's statistics are updated
- Leaderboard is broadcast to all players

## Bot Implementation

### Bot Features

- **Automatic ship placement**: Generates valid 10-ship configuration
- **AI attacks**: Random attack strategy
- **Auto-play**: Bot attacks automatically on its turn with 1-second delay
- **No touching validation**: Bot ships can touch (matching player rules)

### Bot Credentials

- Name: "Bot"
- Password: "bot_password_secret"

## Key Implementation Details

### Data Format

- All WebSocket messages: `{type, data, id}`
- The `data` field is a JSON string
- The `id` field is always 0

### Player IDs

- **playerIndex**: Original player ID from registration
- **gamePlayerId**: Unique ID for player within a specific game session
- Frontend sends `gamePlayerId` as `indexPlayer` in game commands

### Error Handling

- All errors are logged with context
- Invalid operations are rejected with error messages
- Server continues running even if individual operations fail

## Testing

Tested with provided frontend:

- ✅ Multiple concurrent games
- ✅ Player registration and authentication
- ✅ Room creation and joining
- ✅ Ship placement with validation
- ✅ Complete game flow with attacks
- ✅ Win detection and leaderboard updates
- ✅ Proper turn management
- ✅ Random attack functionality
- ✅ Single-player mode with bot
- ✅ Bot automatic attacks
