export interface StoredUser {
  name: string;
}

export interface SavedScoreEntry {
  game: string;
  score: number;
  name: string;
  at: number;
}

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyUserChange() {
  listeners.forEach((listener) => listener());
}

export function subscribeToUser(listener: Listener): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

let cachedRaw: string | null | undefined;
let cachedUser: StoredUser | null = null;

export function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedUser = JSON.parse(raw || "null");
    }
    return cachedUser;
  } catch {
    return null;
  }
}

export function getServerStoredUser(): StoredUser | null {
  return null;
}

export function setStoredUser(user: StoredUser): void {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // localStorage no disponible (p.ej. modo privado); la sesión no persiste.
  }
  notifyUserChange();
}

export function clearStoredUser(): void {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // localStorage no disponible; nada que limpiar.
  }
  notifyUserChange();
}

export function saveScore(entry: Omit<SavedScoreEntry, "at">): void {
  try {
    const all: SavedScoreEntry[] = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
    all.push({ ...entry, at: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    // localStorage no disponible; la puntuación no persiste.
  }
}
