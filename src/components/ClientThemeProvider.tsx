"use client";

import { ThemeProvider } from "@/components/ThemeProvider";
import { usePathname } from "next/navigation";

export function ClientThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      themes={["light", "dark", "green"]}
      enableSystem={false}
      forcedTheme={pathname?.startsWith("/admin") ? "dark" : undefined}
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}