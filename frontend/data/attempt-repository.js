import { migrateHighlights } from "../domain/attempts.js";

/** AttemptRepository: synchronous load/save port; preserves existing storage keys. */
export function createAttemptRepository({
  storage,
  key,
  fallbackKeys = [],
  highlightMoves,
  onError = () => {},
}) {
  let invalid = false;
  return {
    load() {
      const state = { attempts: {}, history: [] };
      try {
        for (const candidate of [key, ...fallbackKeys]) {
          if (!candidate) continue;
          const raw = storage.getItem(candidate);
          if (raw == null) continue;
          const saved = JSON.parse(raw);
          if (
            !saved ||
            typeof saved !== "object" ||
            Array.isArray(saved) ||
            !saved.attempts ||
            Array.isArray(saved.attempts) ||
            typeof saved.attempts !== "object" ||
            !Array.isArray(saved.history)
          )
            throw new Error("Invalid attempt record");
          Object.assign(state, saved);
          break;
        }
        migrateHighlights(state, highlightMoves);
      } catch (error) {
        invalid = true;
        onError(error);
      }
      return state;
    },
    save(state) {
      if (invalid) return false; // Do not overwrite an unreadable original record.
      try {
        storage.setItem(key, JSON.stringify(state));
        return true;
      } catch (error) {
        onError(error);
        return false;
      }
    },
  };
}
