import { Suspense } from "react";
import { AuthExperience } from "@/features/auth/auth-experience";

export default function LoginPage() {
  return <Suspense fallback={null}><AuthExperience key="customer-login" initialMode="login" /></Suspense>;
}
