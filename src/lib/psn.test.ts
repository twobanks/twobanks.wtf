import { describe, it, expect } from "vitest";
import { isPsnNonGameApp, NON_GAME_APP_NAMES } from "./psn";

describe("isPsnNonGameApp", () => {
  const makeItem = (overrides: Partial<Parameters<typeof isPsnNonGameApp>[0]> = {}) => ({
    titleId: "CUSA12345_00",
    name: "Some Game",
    imageUrl: undefined,
    playDuration: undefined,
    lastPlayedDateTime: undefined,
    category: undefined,
    service: undefined,
    ...overrides,
  });

  it("deve retornar true para YouTube", () => {
    expect(isPsnNonGameApp(makeItem({ name: "YouTube" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "youtube" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "YOUTUBE" }))).toBe(true);
  });

  it("deve retornar true para Netflix", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Netflix" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "NETFLIX" }))).toBe(true);
  });

  it("deve retornar true para Plex", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Plex" }))).toBe(true);
  });

  it("deve retornar true para NBA App", () => {
    expect(isPsnNonGameApp(makeItem({ name: "NBA App" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "nba app" }))).toBe(true);
  });

  it("deve retornar true para Spotify", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Spotify" }))).toBe(true);
  });

  it("deve retornar true para Disney+", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Disney+" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "disney+" }))).toBe(true);
  });

  it("deve retornar true para HBO Max", () => {
    expect(isPsnNonGameApp(makeItem({ name: "HBO Max" }))).toBe(true);
  });

  it("deve retornar true para Prime Video", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Prime Video" }))).toBe(true);
  });

  it("deve retornar true para Twitch", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Twitch" }))).toBe(true);
  });

  it("deve retornar true para Share Factory", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Share Factory" }))).toBe(true);
    expect(isPsnNonGameApp(makeItem({ name: "ShareFactory" }))).toBe(true);
  });

  it("deve retornar true para Media Player", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Media Player" }))).toBe(true);
  });

  it("deve retornar true para Internet Browser", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Internet Browser" }))).toBe(true);
  });

  it("deve retornar true para PlayStation Store", () => {
    expect(isPsnNonGameApp(makeItem({ name: "PlayStation Store" }))).toBe(true);
  });

  it("deve retornar true para PlayStation Music", () => {
    expect(isPsnNonGameApp(makeItem({ name: "PlayStation Music" }))).toBe(true);
  });

  it("deve retornar true para Discord", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Discord" }))).toBe(true);
  });

  it("deve retornar true por categoria 'media'", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Qualquer Coisa", category: "media" }))).toBe(true);
  });

  it("deve retornar true por categoria 'app'", () => {
    expect(isPsnNonGameApp(makeItem({ name: "Qualquer Coisa", category: "app" }))).toBe(true);
  });

  it("deve retornar true por categoria 'ps4_media'", () => {
    expect(
      isPsnNonGameApp(makeItem({ name: "Qualquer Coisa", category: "ps4_media" })),
    ).toBe(true);
  });

  it("deve retornar true por categoria 'ps5_media'", () => {
    expect(
      isPsnNonGameApp(makeItem({ name: "Qualquer Coisa", category: "ps5_media" })),
    ).toBe(true);
  });

  it("deve retornar false para jogos reais", () => {
    expect(isPsnNonGameApp(makeItem({ name: "God of War" }))).toBe(false);
    expect(isPsnNonGameApp(makeItem({ name: "Spider-Man" }))).toBe(false);
    expect(isPsnNonGameApp(makeItem({ name: "The Last of Us" }))).toBe(false);
    expect(isPsnNonGameApp(makeItem({ name: "Horizon Forbidden West" }))).toBe(false);
    expect(isPsnNonGameApp(makeItem({ name: "Gran Turismo 7" }))).toBe(false);
  });

  it("deve retornar false para jogo com nome similar mas não exato", () => {
    // "NBA 2K24" é um jogo, não o app "NBA"
    expect(isPsnNonGameApp(makeItem({ name: "NBA 2K24" }))).toBe(false);
    // "Spotify" puro é app, mas "Spotify Wrapped" não está na lista exata
    // (normalização remove caracteres especiais, então "spotifywrapped" não bate com "spotify")
    expect(isPsnNonGameApp(makeItem({ name: "Spotify Wrapped" }))).toBe(false);
  });

  it("NON_GAME_APP_NAMES deve conter os apps esperados", () => {
    expect(NON_GAME_APP_NAMES).toContain("youtube");
    expect(NON_GAME_APP_NAMES).toContain("netflix");
    expect(NON_GAME_APP_NAMES).toContain("plex");
    expect(NON_GAME_APP_NAMES).toContain("nbaapp");
    expect(NON_GAME_APP_NAMES).toContain("spotify");
  });
});