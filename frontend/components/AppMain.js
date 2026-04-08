"use client";

import { usePathname } from "next/navigation";

export default function AppMain({ children }) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <main
      className={
        isHome
          ? "min-h-screen"
          : "mx-auto min-h-screen max-w-6xl px-4 pb-12 pt-20"
      }
    >
      {children}
    </main>
  );
}
