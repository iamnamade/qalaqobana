const ROOM_PLAYER_SESSION_KEY = "qalaqobana-room-player";

export interface RoomPlayerSession {
  playerId: string;
  playerName: string;
  roomCode: string;
}

function canUseSessionStorage() {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

export function readRoomPlayerSession(): RoomPlayerSession | null {
  if (!canUseSessionStorage()) {
    return null;
  }

  try {
    const rawValue = window.sessionStorage.getItem(ROOM_PLAYER_SESSION_KEY);

    if (!rawValue) {
      return null;
    }

    const parsedValue = JSON.parse(rawValue) as Partial<RoomPlayerSession>;

    if (
      typeof parsedValue.playerId !== "string" ||
      typeof parsedValue.playerName !== "string" ||
      typeof parsedValue.roomCode !== "string"
    ) {
      return null;
    }

    return {
      playerId: parsedValue.playerId,
      playerName: parsedValue.playerName,
      roomCode: parsedValue.roomCode.toUpperCase(),
    };
  } catch {
    return null;
  }
}

export function writeRoomPlayerSession(session: RoomPlayerSession) {
  if (!canUseSessionStorage()) {
    return;
  }

  window.sessionStorage.setItem(
    ROOM_PLAYER_SESSION_KEY,
    JSON.stringify({
      playerId: session.playerId,
      playerName: session.playerName,
      roomCode: session.roomCode.toUpperCase(),
    }),
  );
}

export function clearRoomPlayerSession(roomCode?: string) {
  if (!canUseSessionStorage()) {
    return;
  }

  if (!roomCode) {
    window.sessionStorage.removeItem(ROOM_PLAYER_SESSION_KEY);
    return;
  }

  const session = readRoomPlayerSession();

  if (session?.roomCode === roomCode.toUpperCase()) {
    window.sessionStorage.removeItem(ROOM_PLAYER_SESSION_KEY);
  }
}

