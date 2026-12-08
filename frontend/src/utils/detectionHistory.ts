import type { DetectionHistoryItem, PredictionResponse } from "../types/prediction";

export const HISTORY_STORAGE_KEY = "dragon-fruit-detection-history-v1";
export const MAX_HISTORY_ITEMS = 20;

const isHistoryItem = (value: unknown): value is DetectionHistoryItem => {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<DetectionHistoryItem>;
  return (
    typeof item.id === "string" &&
    typeof item.createdAt === "string" &&
    typeof item.fileName === "string" &&
    typeof item.fileSize === "number" &&
    Boolean(item.result && typeof item.result === "object")
  );
};

export const loadDetectionHistory = (): DetectionHistoryItem[] => {
  try {
    const savedValue = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!savedValue) return [];

    const parsedValue: unknown = JSON.parse(savedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue.filter(isHistoryItem).slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
};

export const saveDetectionHistory = (items: DetectionHistoryItem[]): boolean => {
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS)),
    );
    return true;
  } catch {
    return false;
  }
};

export const createHistoryItem = (
  file: File,
  result: PredictionResponse,
): DetectionHistoryItem => ({
  id: `${Date.now()}-${crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)}`,
  createdAt: new Date().toISOString(),
  fileName: file.name,
  fileSize: file.size,
  result,
});
