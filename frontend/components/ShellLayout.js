"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import MarketingHeader from "./home/MarketingHeader";
import AppMain from "./AppMain";

function HeaderFallback() {
  return <div className="fixed left-0 right-0 top-0 z-50 h-16 bg-white/90 shadow-sm backdrop-blur" />;
}

export default function ShellLayout({ children }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen bg-slate-100">{children}</div>;
  }

  return (
    <>
      <Suspense fallback={<HeaderFallback />}>
        <MarketingHeader />
      </Suspense>
      <AppMain>{children}</AppMain>
    </>
  );
}
