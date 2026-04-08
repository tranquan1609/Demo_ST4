import { Suspense } from "react";
import LoginForm from "./login-form";
import Spinner from "../../../components/ui/Spinner";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
