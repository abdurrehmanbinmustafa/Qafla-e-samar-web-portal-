import { Suspense } from "react";
import { AuthExperience } from "@/features/auth/auth-experience";

export default function RegisterPage() {
  return <Suspense fallback={null}><AuthExperience key="customer-register" initialMode="register" /></Suspense>;
}
