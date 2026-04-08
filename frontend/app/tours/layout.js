import { Suspense } from "react";
import Spinner from "../../components/ui/Spinner";

export default function ToursLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[30vh] items-center justify-center">
          <Spinner label="Đang tải…" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
