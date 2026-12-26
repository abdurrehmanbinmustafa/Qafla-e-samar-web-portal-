"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AuthForm } from "@/features/auth/auth-form";
import type { AuthMode } from "@/types/auth";
import styles from "./auth-experience.module.css";

type AuthAudience = "customer" | "partner";

type AuthExperienceProps = {
  initialMode?: AuthMode;
  initialAudience?: AuthAudience;
};

export function AuthExperience({ initialMode = "login", initialAudience = "customer" }: AuthExperienceProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [audience, setAudience] = useState<AuthAudience>(initialAudience);
  const isPartner = audience === "partner";
  const isRegister = mode === "register";

  return (
    <main className={styles.authPage}>
      <section className={styles.storyPanel} aria-label="Qafla-e-Samar (PVT) Ltd travel support">
        <div className={styles.storyImage}>
          <Image src="/hero-slider/fly-2.jpg" alt="" fill priority sizes="(max-width: 760px) 100vw, 54vw" />
        </div>
        <div className={styles.storyOverlay} />
        <div className={styles.storyGrid} aria-hidden="true" />
        <div className={styles.storyContent}>
          <Link className={styles.brandMark} href="/" aria-label="Qafla-e-Samar (PVT) Ltd homepage">
            <span>Qafla-e-Samar (PVT) Ltd</span>
          </Link>
          <div className={styles.storyMessage}>
            <p className={styles.storyEyebrow}>A more considered way to travel</p>
            <h1>Make room for what&apos;s next.</h1>
            <p>Travel with clarity, care, and confidence.</p>
          </div>
          <div className={styles.flightPath} aria-hidden="true">
            <span />
            <svg viewBox="0 0 32 32" fill="none"><path d="m4 18 10-3.1 3.8-8a1.8 1.8 0 0 1 3.3 1.2l-2.1 6 5.5-1.6a2.2 2.2 0 1 1 1.2 4.2l-17 5.1L4 18Z" /><path d="m8 24-2.4.7" /></svg>
          </div>
          <div className={styles.storyFooter}>
            <span>Thoughtful travel planning</span>
          </div>
        </div>
      </section>

      <section className={styles.formStage} aria-label="Account access">
        <div className={styles.formStagePattern} aria-hidden="true" />
        <div className={styles.authCard}>
          <div className={styles.cardTopline}>
            <span>SECURE ACCOUNT ACCESS</span>
            <span className={styles.liveMark}><span /> PRIVATE PORTAL</span>
          </div>

          <div className={`${styles.roleSwitch} ${isPartner ? styles.partnerSelected : ""}`} role="group" aria-label="Choose portal">
            <span className={styles.roleIndicator} aria-hidden="true" />
            <button className={styles.roleOption} type="button" aria-pressed={!isPartner} onClick={() => setAudience("customer")}>Customer Portal</button>
            <button className={styles.roleOption} type="button" aria-pressed={isPartner} onClick={() => setAudience("partner")}>Partner / Agency Portal</button>
          </div>

          <div className={styles.formHeading}>
            <p className={styles.formEyebrow}>{isPartner ? "Partner access" : "Your travel space"}</p>
            <h2>{isRegister ? (isPartner ? "Join our partner network." : "Create your account.") : (isPartner ? "Welcome, travel partner." : "Welcome back.")}</h2>
            <p>{isRegister ? (isPartner ? "Apply to work with Qafla-e-Samar (PVT) Ltd as an official partner." : "Keep your plans and travel details close at hand.") : (isPartner ? "Sign in to continue to your partner workspace." : "Sign in to keep your journeys close.")}</p>
          </div>

          <div className={styles.modeSwitch} role="group" aria-label="Choose sign-in or registration">
            <button className={mode === "login" ? styles.modeActive : ""} type="button" aria-pressed={!isRegister} onClick={() => setMode("login")}>Sign In</button>
            <button className={mode === "register" ? styles.modeActive : ""} type="button" aria-pressed={isRegister} onClick={() => setMode("register")}>Create Account</button>
          </div>

          <div className={styles.formContent} key={`${audience}-${mode}`}>
            {isPartner && isRegister ? (
              <div className={styles.partnerApply}>
                <span className={styles.partnerApplyIcon} aria-hidden="true">01</span>
                <h3>Start with a partner request</h3>
                <p>Partner access is activated after your agency or business request is reviewed. Share your business details to get started.</p>
                <Link className={styles.primaryAction} href="/partner">Apply for partner access <span aria-hidden="true">-&gt;</span></Link>
              </div>
            ) : (
              <AuthForm mode={mode} audience={audience} />
            )}
          </div>

          {mode === "login" ? (
            <div className={styles.cardFooter}>
              {!isPartner ? <Link href="/forgot-password">Forgot password?</Link> : <span>Need partner access? Apply to join our network.</span>}
            </div>
          ) : (
            <div className={styles.cardFooter}><span>By continuing, you agree to use your account responsibly.</span></div>
          )}
        </div>
        <p className={styles.formStageNote}>Your journeys, supported by people who care.</p>
      </section>

    </main>
  );
}