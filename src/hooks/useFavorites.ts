import { useCallback, useEffect, useState } from "react";
import type { IndicatorCode } from "../types/bcb";

export const FAVORITES_STORAGE_KEY = "bcb_indicators_favorites_v1";

const VALID_CODES = new Set<number>([432, 433, 12, 189, 1]);

function readInitialFavorites(): IndicatorCode[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [432, 1];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [432, 1];
    return parsed.filter((item): item is IndicatorCode => typeof item === "number" && VALID_CODES.has(item));
  } catch {
    return [432, 1];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<IndicatorCode[]>(readInitialFavorites);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [favorites]);

  const toggleFavorite = useCallback((code: IndicatorCode) => {
    setFavorites((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  }, []);

  const isFavorite = useCallback(
    (code: IndicatorCode) => favorites.includes(code),
    [favorites],
  );

  return { favorites, toggleFavorite, isFavorite };
}
