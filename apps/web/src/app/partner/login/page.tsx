import { Suspense } from "react";
import { AuthExperience } from "@/features/auth/auth-experience";

export default function PartnerLoginPage() {
  return <Suspense fallback={null}><AuthExperience key="partner-login" initialMode="login" initialAudience="partner" /></Suspense>;
}
