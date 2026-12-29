/**
 * Generates human-friendly 6-character room codes and maps them to Colyseus room IDs.
 * Excludes visually ambiguous characters (0, O, 1, I, L).
 */

const ROOM_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const ROOM_CODE_LENGTH = 6;

interface RoomCodeRecord {
  roomId: string;
  roomCode: string;
  createdAt: number;
}

class RoomCodeRegistry {
  private readonly codeToRecord = new Map<string, RoomCodeRecord>();
  private readonly roomIdToCode = new Map<string, string>();

  generateAndRegister(roomId: string): string {
    for (let attempt = 0; attempt < 25; attempt++) {
      const code = this.createRandomCode();
      if (!this.codeToRecord.has(code)) {
        this.codeToRecord.set(code, {
          roomId,
          roomCode: code,
          createdAt: Date.now(),
        });
        this.roomIdToCode.set(roomId, code);
        return code;
      }
    }
    throw new Error("Unable to allocate a unique room code.");
  }

  resolveRoomId(rawCode: string): string | undefined {
    const normalized = rawCode.trim().toUpperCase();
    return this.codeToRecord.get(normalized)?.roomId;
  }

  unregisterRoom(roomId: string): void {
    const code = this.roomIdToCode.get(roomId);
    if (code) {
      this.codeToRecord.delete(code);
      this.roomIdToCode.delete(roomId);
    }
  }

  getActiveRoomCount(): number {
    return this.codeToRecord.size;
  }

  private createRandomCode(): string {
    let result = "";
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
      result += ROOM_CODE_ALPHABET[idx];
    }
    return result;
  }
}

export const roomCodeService = new RoomCodeRegistry();
