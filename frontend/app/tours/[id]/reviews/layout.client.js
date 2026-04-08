"use client";

import RequireAuth from "../../../../components/RequireAuth";

export default function ReviewsLayoutClient({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
