import type { Dataset } from "../types/domain";

export const storageKeys = [
  "users",
  "currentUser",
  "internships",
  "applications",
  "tasks",
  "reports",
  "feedbacks",
  "evaluations",
] as const;

export type StorageKey = (typeof storageKeys)[number];

export const DATASET_KEYS: StorageKey[] = [...storageKeys];

export function getItem<T>(key: StorageKey): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setItem<T>(key: StorageKey, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getArray<T>(key: StorageKey): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function setArray<T>(key: StorageKey, value: T[]): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeItem(key: StorageKey): void {
  window.localStorage.removeItem(key);
}

export function clearAll(): void {
  DATASET_KEYS.forEach((key) => window.localStorage.removeItem(key));
}

export function exportDataset(): Dataset {
  return {
    users: getArray("users"),
    currentUser: getItem("currentUser"),
    internships: getArray("internships"),
    applications: getArray("applications"),
    tasks: getArray("tasks"),
    reports: getArray("reports"),
    feedbacks: getArray("feedbacks"),
    evaluations: getArray("evaluations"),
  };
}

export function importDataset(payload: unknown): { ok: boolean; error?: string } {
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Import failed: payload is not an object." };
  }

  const candidate = payload as Partial<Dataset>;
  const arrayKeys: (keyof Dataset)[] = [
    "users",
    "internships",
    "applications",
    "tasks",
    "reports",
    "feedbacks",
    "evaluations",
  ];

  for (const key of arrayKeys) {
    if (!Array.isArray(candidate[key])) {
      return { ok: false, error: `Import failed: ${String(key)} must be an array.` };
    }
  }

  if (
    candidate.currentUser !== null &&
    candidate.currentUser !== undefined &&
    typeof candidate.currentUser !== "object"
  ) {
    return { ok: false, error: "Import failed: currentUser must be object or null." };
  }

  setArray("users", candidate.users ?? []);
  setItem("currentUser", (candidate.currentUser ?? null) as Dataset["currentUser"]);
  setArray("internships", candidate.internships ?? []);
  setArray("applications", candidate.applications ?? []);
  setArray("tasks", candidate.tasks ?? []);
  setArray("reports", candidate.reports ?? []);
  setArray("feedbacks", candidate.feedbacks ?? []);
  setArray("evaluations", candidate.evaluations ?? []);

  return { ok: true };
}
