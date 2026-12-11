"use client";

/**
 * Único componente de ícone de modalidade para toda a tela /treinos.
 * Padroniza o uso dos SVGs oficiais de /icons:
 * - Bike/Ciclismo (Ride, MountainBikeRide, GravelRide, VirtualRide, EBikeRide) → bike.svg
 * - Corrida (Run, TrailRun, VirtualRun) → running.svg
 *
 * Reutiliza o mesmo estilo de CustomSvgIcon (brilho + invert) para consistência
 * entre temas light/dark.
 */
function ModalityIcon({
  type,
  className = "size-4",
}: {
  type: string | null;
  className?: string;
}) {
  const isBike =
    !!type &&
    (["Ride", "MountainBikeRide", "GravelRide", "VirtualRide", "EBikeRide"].includes(
      type.trim(),
    ) ||
      type.trim().toLowerCase().includes("bike") ||
      type.trim().toLowerCase().includes("ride"));

  const src = isBike ? "/icons/bike.svg" : "/icons/running.svg";

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={`${className} object-contain brightness-0 invert dark:invert shrink-0`}
    />
  );
}

export { ModalityIcon };
