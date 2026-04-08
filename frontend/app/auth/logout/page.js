"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { setToken } from "../../../lib/api";
import Spinner from "../../../components/ui/Spinner";

export default function LogoutPage() {
  const router = useRouter();
  useEffect(() => {
    setToken(null);
    router.replace("/auth/login");
  }, [router]);
  return (
    <div className="flex min-h-[30vh] items-center justify-center">
      <Spinner label="Đang đăng xuất…" />
    </div>
  );
}
