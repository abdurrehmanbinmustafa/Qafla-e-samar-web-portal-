"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth-service";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setSubmitting(true);
    const result = await authService.requestPasswordReset(email.trim());
    setMessage(result.message);
    setSubmitting(false);
  };

  if (message) return <Card className="auth-success"><p className="eyebrow">Request received</p><h2>Check your email.</h2><p>{message}</p><Button as="a" href="/login">Return to sign in</Button></Card>;

  return <Card className="auth-card"><form onSubmit={submit} noValidate><div className="auth-fields"><Input label="Email address" name="email" type="email" autoComplete="email" value={email} error={error} onChange={(event) => setEmail(event.target.value)} /></div><Button type="submit" disabled={submitting}>{submitting ? "Preparing request..." : "Request reset link"}</Button></form><div className="auth-links"><a href="/login">Return to sign in</a></div></Card>;
}