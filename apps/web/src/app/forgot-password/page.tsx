import { SitePage } from "@/components/layout/site-page";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return <SitePage eyebrow="Account access" title="Reset your password." description="Enter your account email and we will prepare a reset request for this frontend preview." primaryAction="Request reset"><ForgotPasswordForm /></SitePage>;
}