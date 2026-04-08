"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "../lib/api";
import { isAdmin } from "../lib/auth";
import Spinner from "./ui/Spinner";

export default function RequireAdmin({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace(`/auth/login?next=${encodeURIComponent("/admin")}`);
      return;
    }
    if (!isAdmin()) {
      router.replace("/?forbidden=admin");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-[40vh]">
        <Spinner label="Đang xác minh quyền admin…" />
      </div>
    );
  }
  return children;
}
