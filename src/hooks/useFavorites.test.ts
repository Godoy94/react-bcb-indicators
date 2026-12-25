import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { FAVORITES_STORAGE_KEY, useFavorites } from "./useFavorites";

describe("useFavorites", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads default favorites when localStorage is empty", () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([432, 1]);
    expect(result.current.isFavorite(432)).toBe(true);
    expect(result.current.isFavorite(433)).toBe(false);
  });

  it("toggles favorites and persists them to localStorage", () => {
    const { result } = renderHook(() => useFavorites());
    act(() => {
      result.current.toggleFavorite(433);
    });
    expect(result.current.favorites).toContain(433);
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY)!)).toContain(433);

    act(() => {
      result.current.toggleFavorite(432);
    });
    expect(result.current.isFavorite(432)).toBe(false);
  });

  it("recovers gracefully from malformed JSON in localStorage", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, "{bad-json");
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([432, 1]);
  });

  it("filters out invalid indicator codes from stored favorites", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify([433, 9999, "bad"]));
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([433]);
  });
});
