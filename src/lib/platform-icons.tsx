import React from "react";
import { Gamepad } from "lucide-react";

export interface PlatformInfo {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SteamIcon: React.ComponentType<{ className?: string }> = ({
  className,
}: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.47 2 2 6.47 2 12c0 4.73 3.26 8.66 7.62 9.43v-7.6h-1.83c-2.16 0-2.62 1.05-2.62 2.27v1.31h3.69l-.56 2.62h-1.43l2.59 6.32H15.7l-1.18-3.08h2.16c.92 0 1.5-.45 1.5-1.18 0-.68-.55-1.29-1.6-1.29h-1.33v-1.18c0-1.18.68-2.01 2.2-2.01 1.48 0 2.38.9 2.38 2.12v2.36h3.49l-.38-1.95h-3.86v-2.62c0-1.59-1.15-2.59-2.67-2.59-1.73 0-2.51 1.29-2.51 2.43v1.6h-3.32l-.55-2.62h3.11v-1.6c0-.82.52-1.48 1.46-1.48 1.06 0 1.57.62 1.57 1.42v1.03h3.02l.35-1.65H12c-1.14-.02-2.07-.73-2.07-1.8 0-1.18.88-1.96 2.13-1.96 1.19 0 1.84.69 1.84 1.43 0 .57-.49.93-1.21.93-.57 0-.85-.36-.85-.85 0-.71.59-1.23 1.35-1.23 1.12 0 1.92.78 1.92 1.78v2.54h-3.28l-.37 1.81h3.56v2.58c0 1.32-1.01 2.12-2.36 2.12-1.54 0-2.4-.91-2.4-2.18v-2.3h-3.39l.44-2.12h3.05v1.84c0 1.23-.69 1.98-1.87 1.98-1.38 0-2.18-.81-2.18-1.92 0-1.07.7-1.72 1.74-1.72 1.16 0 1.77.74 1.77 1.39 0 .6-.55.99-1.34.99-.71 0-1.06-.44-1.06-1.03 0-.74.57-1.3 1.32-1.3 1.18 0 2.1-.86 2.1-2.04V12c0-5.53-4.47-10-10-10" />
  </svg>
);

const PlayStationIcon: React.ComponentType<{ className?: string }> = ({
  className,
}: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 1.64c1.98 0 3.6 1.62 3.6 3.6s-1.62 3.6-3.6 3.6-3.6-1.62-3.6-3.6 1.62-3.6 3.6-3.6m0 2.36c1.38 0 2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5-2.5-1.12-2.5-2.5 1.12-2.5 2.5-2.5m0 4.04c1.11 0 2 0.89 2 2s-0.89 2-2 2-2-0.89-2-2 0.89-2 2-2m-5.48 5.12h2.5c0.69 0 1.25 0.56 1.25 1.25s-0.56 1.25-1.25 1.25h-2.5c-0.69 0-1.25-0.56-1.25-1.25s0.56-1.25 1.25-1.25m0 3.24h2.5c0.69 0 1.25 0.56 1.25 1.25s-0.56 1.25-1.25 1.25h-2.5c-0.69 0-1.25-0.56-1.25-1.25s0.56-1.25 1.25-1.25" />
  </svg>
);

export const PLATFORM_INFO: Record<string, PlatformInfo> = {
  steam: {
    label: "Steam",
    icon: SteamIcon,
  },
  psn: {
    label: "PlayStation",
    icon: PlayStationIcon,
  },
};

export function getPlatformIcon(platform: string): PlatformInfo {
  return PLATFORM_INFO[platform] ?? { label: platform, icon: Gamepad };
}