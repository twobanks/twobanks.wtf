export const BIRTH_DATE = new Date("1988-01-30");

export interface LifeTimeStats {
  playedDays: number;
  ageYears: number;
  livedDays: number;
}

export function calculateLifeTimeStats(
  totalMinutes: number,
  referenceDate: Date = new Date(),
): LifeTimeStats {
  const playedDays = totalMinutes / (24 * 60);

  const birth = new Date(BIRTH_DATE);
  birth.setHours(0, 0, 0, 0);

  const ref = new Date(referenceDate);
  ref.setHours(0, 0, 0, 0);

  // Idade completa em anos
  let ageYears = ref.getFullYear() - birth.getFullYear();
  const monthDiff = ref.getMonth() - birth.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && ref.getDate() < birth.getDate())
  ) {
    ageYears -= 1;
  }

  // Dias corridos entre nascimento e referência
  const livedDays = Math.floor(
    (ref.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24),
  );

  return { playedDays, ageYears, livedDays };
}

export function formatPlayedDays(days: number): string {
  const formatted = days.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return days === 1 ? "1 dia" : `${formatted} dias`;
}

export function formatAgeYears(years: number): string {
  return years === 1 ? "1 ano" : `${years} anos`;
}

export function formatLifeTimeLine(
  totalMinutes: number,
  referenceDate: Date = new Date(),
): string {
  const { playedDays, ageYears, livedDays } = calculateLifeTimeStats(
    totalMinutes,
    referenceDate,
  );
  return `${formatPlayedDays(playedDays)} de vida (24h = 1 dia) · ${formatAgeYears(ageYears)} desde 30/01/1988 (${livedDays.toLocaleString("pt-BR")} dias vividos)`;
}
