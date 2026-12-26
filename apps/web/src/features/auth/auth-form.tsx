"use client";

import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth-service";
import { useAuth } from "@/features/auth/auth-context";
import type { AuthMode, AuthUser } from "@/types/auth";

type AuthFormProps = { mode: AuthMode; audience?: "customer" | "partner" };

type FormValues = { name: string; email: string; password: string };

export function AuthForm({ mode, audience = "customer" }: AuthFormProps) {
  const isRegister = mode === "register";
  const isPartner = audience === "partner";
  const { setUser: setAuthUser } = useAuth();
  const searchParams = useSearchParams();
  const partnerIntent = searchParams.get("partner") === "1";
  const returnTo = searchParams.get("returnTo")?.startsWith("/") ? searchParams.get("returnTo") : null;
  const customerLoginHref = returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login";
  const partnerLoginHref = returnTo ? `/partner/login?returnTo=${encodeURIComponent(returnTo)}` : "/partner/login";
  const [values, setValues] = useState<FormValues>({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [formError, setFormError] = useState("");
  const [user, setRegistrationUser] = useState<AuthUser>();
  const [verificationMessage, setVerificationMessage] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (field: keyof FormValues, value: string) => setValues((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (isRegister && values.name.trim().length < 2) nextErrors.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = "Enter a valid email address.";
    if (values.password.length < 12) nextErrors.password = "Use at least 12 characters.";
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = isRegister ? await authService.register(values.name.trim(), values.email.trim(), values.password) : await authService.login(values.email.trim(), values.password);
      if (isRegister) {
        setRegistrationUser(result.user);
      } else {
        if (isPartner && result.user.role !== "PARTNER") throw new Error("Partner access is available after your partner request is approved.");
        setAuthUser(result.user);
        const defaultDestination = result.user.role === "PARTNER" ? "/partner/dashboard" : partnerIntent ? "/partner" : "/";
        const destination = result.user.role === "ADMIN" || result.user.role === "STAFF" ? "/admin" : returnTo ?? defaultDestination;
        window.location.href = destination;
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user && isRegister) return <Card className="auth-success"><p className="eyebrow">Account created</p><h2>Welcome, {user.name}.</h2><p>Your customer account has been created successfully with <strong>{user.email}</strong>. Please sign in to continue.</p><p className="auth-success-message" role="status">You may also verify your email from the link sent to your inbox.</p>{verificationMessage ? <p className="auth-success-message" role="status">{verificationMessage}</p> : null}<Button as="a" href="/login">Continue to sign in</Button><Button type="button" variant="outline" disabled={isResending} onClick={async () => { setIsResending(true); const result = await authService.resendVerification(user.email); setVerificationMessage(result.message); setIsResending(false); }}>{isResending ? "Preparing link..." : "Resend verification link"}</Button></Card>;
  if (user) return <Card className="auth-success"><p className="eyebrow">{isPartner ? "Partner access ready" : "Account ready"}</p><h2>Welcome, {user.name}.</h2><p>{isPartner ? "Taking you to the partner workspace." : "Taking you back to the homepage."}</p><Button as="a" href={isPartner ? "/partner/dashboard" : "/"}>{isPartner ? "Open partner workspace" : "Go to homepage"}</Button></Card>;

  return <Card className="auth-card"><form onSubmit={submit} noValidate><div className="auth-fields">{isRegister ? <Input label="Full name" name="name" autoComplete="name" value={values.name} error={errors.name} onChange={(event) => update("name", event.target.value)} /> : null}<Input label="Email address" name="email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={(event) => update("email", event.target.value)} /><Input label="Password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={values.password} error={errors.password} onChange={(event) => update("password", event.target.value)} /></div>{formError ? <p className="auth-error" role="alert">{formError}</p> : null}<Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait..." : isPartner ? "Sign in as partner" : isRegister ? "Create account" : "Sign in"}</Button></form>{!isRegister && !isPartner ? <Button as="a" href={partnerLoginHref} variant="outline">Sign in as partner</Button> : null}<div className="auth-links">{isPartner ? <a href={customerLoginHref}>Customer sign in</a> : isRegister ? <a href={customerLoginHref}>Already have an account? Sign in</a> : <><a href="/register">Create an account</a><a href="/forgot-password">Forgot password?</a></>}</div></Card>;
}
