"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getToken } from "../lib/api";
import Spinner from "./ui/Spinner";

export default function RequireAuth({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      const next = pathname || "/";
      router.replace(`/auth/login?next=${encodeURIComponent(next)}`);
      return;
    }
    setReady(true);
  }, [router, pathname]);

  if (!ready) {
    return (
      <div className="min-h-[40vh]">
        <Spinner label="Đang kiểm tra đăng nhập…" />
      </div>
    );
  }
  return children;
}
