"use client";

import RequireAuth from "../../components/RequireAuth";

export default function BookingLayoutClient({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
