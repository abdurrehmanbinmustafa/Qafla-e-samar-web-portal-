"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/auth-context";
import { ApiRequestError } from "@/services/auth-service";
import { partnerService } from "@/services/partner-service";
import type { AuthUser } from "@/types/auth";
import type { PartnerRequest, PartnerRequestInput } from "@/types/partner";
import styles from "./partner-request-form.module.css";

type PartnerRequestFormProps = { name?: string; email?: string; phone?: string };
type PartnerErrors = Partial<Record<keyof PartnerRequestInput, string>>;

const emptyRequest: PartnerRequestInput = { name: "", email: "", phone: "", city: "", businessType: "", message: "", idCardNumber: "", idCardFileName: "" };

export function PartnerRequestForm({ name = "", email = "", phone = "" }: PartnerRequestFormProps) {
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return <div className={styles.statusPanel} role="status"><p className={styles.statusCopy}>Checking your account access...</p></div>;
  }

  if (!user) {
    return (
      <div className={styles.statusPanel}>
        <span className={styles.statusMark} aria-hidden="true">01</span>
        <p className={styles.formEyebrow}>Partner application</p>
        <h3>Sign in to apply.</h3>
        <p className={styles.statusCopy}>Partner requests are linked to a customer account so our team can review and follow up with you.</p>
        <Link className={styles.statusLink} href="/login?returnTo=%2Fpartner">Sign in to continue <span aria-hidden="true">-&gt;</span></Link>
      </div>
    );
  }

  if (user.role === "PARTNER") {
    return (
      <div className={styles.statusPanel}>
        <span className={`${styles.statusMark} ${styles.statusApproved}`} aria-hidden="true">✓</span>
        <p className={styles.formEyebrow}>Partner account</p>
        <h3>You’re already a Qafla partner.</h3>
        <p className={styles.statusCopy}>Your business account is active. Open your partner workspace to manage your account.</p>
        <Link className={styles.statusLink} href="/partner/dashboard">Open partner workspace <span aria-hidden="true">-&gt;</span></Link>
      </div>
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <div className={styles.statusPanel}>
        <p className={styles.formEyebrow}>Partner application</p>
        <h3>Use a customer account to apply.</h3>
        <p className={styles.statusCopy}>Partner requests can only be submitted from a customer account. Sign out and continue with a customer account.</p>
      </div>
    );
  }

  return <CustomerPartnerRequestForm name={name || user.name} email={email || user.email} phone={phone || user.phone || ""} user={user} />;
}

function CustomerPartnerRequestForm({ name = "", email = "", phone = "", user }: PartnerRequestFormProps & { user: AuthUser }) {
  const [form, setForm] = useState<PartnerRequestInput>(() => ({ ...emptyRequest, name, email, phone }));
  const [request, setRequest] = useState<PartnerRequest>();
  const [whatsappPreview, setWhatsappPreview] = useState<string>();
  const [errors, setErrors] = useState<PartnerErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    partnerService.listMine().then((requests) => {
      if (requests[0]) setRequest(requests[0]);
    }).catch(() => undefined);
  }, [user.id]);

  const update = (field: keyof PartnerRequestInput, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const startNewRequest = () => {
    setRequest(undefined);
    setWhatsappPreview(undefined);
    setSubmitError(undefined);
    setErrors({});
    setForm({ ...emptyRequest, name, email, phone });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: PartnerErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!/^\+?[0-9\s-]{7,}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid WhatsApp number.";
    if (form.city.trim().length < 2) nextErrors.city = "Enter your city.";
    if (form.businessType.trim().length < 2) nextErrors.businessType = "Tell us what type of business you run.";
    if (form.message.trim().length < 10) nextErrors.message = "Tell us a little about your partnership idea.";
    if (form.idCardNumber.trim().length < 5) nextErrors.idCardNumber = "Enter your ID card number.";
    if (!form.idCardFileName) nextErrors.idCardFileName = "Upload a clear ID card copy.";
    setErrors(nextErrors);
    setSubmitError(undefined);
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      const result = await partnerService.submitRequest({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        businessType: form.businessType.trim(),
        message: form.message.trim(),
        idCardNumber: form.idCardNumber.trim(),
      });
      setRequest(result.request);
      setWhatsappPreview(result.whatsappPreview);
    } catch (reason) {
      setSubmitError(reason instanceof ApiRequestError
        ? reason.status === 403
          ? "Request not sent. Partner applications require a customer account. Sign in with a customer account to continue."
          : `${reason.code ?? "API_ERROR"} (HTTP ${reason.status}): ${reason.message}`
        : reason instanceof Error ? reason.message : "The partner request could not be submitted.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (request) {
    const isApproved = request.status === "APPROVED";
    const isRejected = request.status === "REJECTED";
    return (
      <div className={styles.statusPanel}>
        <span className={`${styles.statusMark} ${isApproved ? styles.statusApproved : ""}`} aria-hidden="true">{isApproved ? "✓" : "01"}</span>
        <p className={styles.formEyebrow}>Partner request status</p>
        <h3>{isApproved ? "Approved — you are now a partner" : isRejected ? "Request rejected" : "Pending review"}</h3>
        <p className={styles.statusReference}>Reference <strong>{request.reference}</strong></p>
        <p className={styles.statusCopy}>{isApproved ? "Your partner account is ready. Sign out and sign in again to refresh your partner access." : isRejected ? request.rejectionReason ?? "Our team could not approve this request at this time." : "Our team has received your request and will review the details."}</p>
        {isApproved ? <Link className={styles.statusLink} href="/partner/dashboard">Open partner workspace <span aria-hidden="true">-&gt;</span></Link> : null}
        {isRejected ? <button className={styles.secondaryButton} type="button" onClick={startNewRequest}>Send a new request</button> : null}
        {whatsappPreview ? <details className={styles.previewDetails}><summary>Notification details</summary><pre>{whatsappPreview}</pre><small>The request notification is queued for admin review.</small></details> : null}
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.fields}>
        <Input label="Full name" name="partner-name" autoComplete="name" value={form.name} error={errors.name} onChange={(event) => update("name", event.target.value)} />
        <Input label="Email address" name="partner-email" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(event) => update("email", event.target.value)} />
        <Input label="WhatsApp number" name="partner-phone" type="tel" autoComplete="tel" placeholder="+92 300 1234567" value={form.phone} error={errors.phone} onChange={(event) => update("phone", event.target.value)} />
        <Input label="City" name="partner-city" autoComplete="address-level2" value={form.city} error={errors.city} onChange={(event) => update("city", event.target.value)} />
        <label className={`${styles.field} ${errors.businessType ? styles.fieldError : ""}`}>
          <span>Business type</span>
          <select name="partner-business" value={form.businessType} aria-invalid={Boolean(errors.businessType)} aria-describedby={errors.businessType ? "partner-business-error" : undefined} onChange={(event) => update("businessType", event.target.value)}>
            <option value="">Choose a business type</option>
            <option value="Travel Agency">Travel agency</option>
            <option value="Tour Operator">Tour operator</option>
            <option value="Corporate">Corporate organisation</option>
            <option value="Other">Other</option>
          </select>
          {errors.businessType ? <small id="partner-business-error">{errors.businessType}</small> : null}
        </label>
        <Input label="ID card number" name="partner-id-card" autoComplete="off" value={form.idCardNumber} error={errors.idCardNumber} onChange={(event) => update("idCardNumber", event.target.value)} />
        <label className={`${styles.field} ${styles.fileField} ${errors.idCardFileName ? styles.fieldError : ""}`}>
          <span>ID card copy</span>
          <span className={styles.fileControl}>
            <input ref={fileInputRef} name="partner-id-card-file" type="file" accept="image/jpeg,image/png,application/pdf" aria-invalid={Boolean(errors.idCardFileName)} aria-describedby="partner-file-help" onChange={(event) => update("idCardFileName", event.target.files?.[0]?.name ?? "")} />
            <span className={styles.fileButton}>Choose file</span>
            <span className={styles.fileName}>{form.idCardFileName || "No file selected"}</span>
          </span>
          <small id="partner-file-help">JPG, PNG, or PDF.</small>
          {errors.idCardFileName ? <small className={styles.errorText}>{errors.idCardFileName}</small> : null}
        </label>
        <label className={`${styles.field} ${styles.messageField} ${errors.message ? styles.fieldError : ""}`}>
          <span>Partnership description / query</span>
          <textarea name="partner-message" rows={5} placeholder="Tell us about your business and the kind of partnership you’re looking for..." value={form.message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "partner-message-error" : undefined} onChange={(event) => update("message", event.target.value)} />
          {errors.message ? <small id="partner-message-error">{errors.message}</small> : null}
        </label>
      </div>
      {submitError ? <p className={styles.submitError} role="alert">{submitError}</p> : null}
      <button className={styles.submitButton} type="submit" disabled={isSubmitting}>{isSubmitting ? "Submitting your request..." : "Submit partner request"}<span aria-hidden="true">-&gt;</span></button>
      <p className={styles.privacyNote}>Your information is used to review and respond to your partner application.</p>
    </form>
  );
}