import { Suspense } from "react";
import HomeContent from "./home-content";
import Spinner from "../components/ui/Spinner";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
