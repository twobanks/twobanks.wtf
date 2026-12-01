import { describe, expect, it } from "vitest";
import {
  BIRTH_DATE,
  calculateLifeTimeStats,
  formatAgeYears,
  formatLifeTimeLine,
  formatPlayedDays,
} from "./life-time";

function utcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

describe("life-time helpers", () => {
  const referenceDate = utcDate(2026, 0, 30); // 2026-01-30 UTC

  describe("calculateLifeTimeStats", () => {
    it("should compute playedDays as totalMinutes / (24 * 60)", () => {
      const { playedDays } = calculateLifeTimeStats(1440, referenceDate);
      expect(playedDays).toBe(1);
    });

    it("should compute playedDays fractionally", () => {
      const { playedDays } = calculateLifeTimeStats(720, referenceDate);
      expect(playedDays).toBe(0.5);
    });

    it("should compute ageYears correctly on birthday", () => {
      // 2026-01-30 - 1988-01-30 = 38 anos completos
      const { ageYears } = calculateLifeTimeStats(0, referenceDate);
      expect(ageYears).toBe(38);
    });

    it("should compute ageYears correctly before birthday in reference year", () => {
      // 2026-01-01 is before 1988-01-30 anniversary -> still 37
      const refBeforeBirthday = utcDate(2026, 0, 1);
      const { ageYears } = calculateLifeTimeStats(0, refBeforeBirthday);
      expect(ageYears).toBe(37);
    });

    it("should compute livedDays as calendar days between birth and reference", () => {
      const { livedDays } = calculateLifeTimeStats(0, referenceDate);
      const birthUtc = utcDate(1988, 0, 30);
      const refUtc = utcDate(2026, 0, 30);
      const expected = Math.floor(
        (refUtc.getTime() - birthUtc.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(livedDays).toBe(expected);
    });

    it("should return zero playedDays for zero minutes", () => {
      const { playedDays } = calculateLifeTimeStats(0, referenceDate);
      expect(playedDays).toBe(0);
    });
  });

  describe("formatPlayedDays", () => {
    it("should format 1 day as '1 dia'", () => {
      expect(formatPlayedDays(1)).toBe("1 dia");
    });

    it("should format multiple days in pt-BR", () => {
      expect(formatPlayedDays(2.5)).toBe("2,5 dias");
    });

    it("should format zero days", () => {
      expect(formatPlayedDays(0)).toBe("0,0 dias");
    });
  });

  describe("formatAgeYears", () => {
    it("should format 1 year as '1 ano'", () => {
      expect(formatAgeYears(1)).toBe("1 ano");
    });

    it("should format multiple years", () => {
      expect(formatAgeYears(38)).toBe("38 anos");
    });
  });

  describe("formatLifeTimeLine", () => {
    it("should include played days, age years and birth date", () => {
      const line = formatLifeTimeLine(1440, referenceDate);
      expect(line).toContain("1 dia");
      expect(line).toContain("24h = 1 dia");
      expect(line).toContain("38 anos");
      expect(line).toContain("desde 30/01/1988");
    });
  });
});
