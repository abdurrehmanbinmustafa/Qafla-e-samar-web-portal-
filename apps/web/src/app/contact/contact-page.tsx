"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { whatsappContactService } from "@/services/whatsapp-contact-service";
import type { ContactTopic } from "@/types/contact";
import styles from "./contact-page.module.css";

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  topic: ContactTopic;
  message: string;
};

type ContactIconName = "phone" | "mail" | "pin" | "whatsapp" | "arrow" | "check";

const serviceItems = [
  "Air Ticket Booking",
  "Hotel Reservations Worldwide",
  "Umrah Packages",
  "Travel Insurance",
  "Domestic Tour Packages",
  "International Tour Packages",
  "Visa Consultancy & Processing",
];

const visaInfoColumns = [
  [
    "Visa Assistance",
    "Azerbaijan Visa",
    "Bahrain E-Visa",
    "Cambodia Visa",
    "Canada Visa",
    "China Visa",
    "Dubai (UAE) Visa",
    "Egypt Visa",
    "Hong Kong Visa",
    "Indonesia Visa",
    "Italy Visa",
    "Japan Visa",
    "Kenya Visa",
    "Malaysia Visa",
  ],
  [
    "Mauritius Visa",
    "Morocco Visa",
    "Qatar Visa",
    "Russia Visa",
    "Singapore Visa",
    "Sri Lanka Visa",
    "Thailand Visa",
    "Turkey Visa",
    "Uganda E-Visa",
    "UK Requirement",
    "USA Requirements",
    "Uzbekistan Visa",
    "Vietnam Visa",
    "Visa on Arrival List",
  ],
];

const initialForm: ContactForm = {
  name: "",
  email: "",
  phone: "",
  topic: "GENERAL",
  message: "",
};

function ContactIcon({ name }: { name: ContactIconName }) {
  const sharedProps = {
    "aria-hidden": true as const,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.7,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "phone":
      return <svg {...sharedProps}><path d="M21 16.5v3a1.5 1.5 0 0 1-1.7 1.5 18.8 18.8 0 0 1-8.2-2.9 18.4 18.4 0 0 1-5.7-5.7 18.8 18.8 0 0 1-2.9-8.2A1.5 1.5 0 0 1 4 2.5h3a1.5 1.5 0 0 1 1.5 1.3c.1.8.3 1.6.6 2.4a1.5 1.5 0 0 1-.3 1.6L7.5 9.1a15 15 0 0 0 5.4 5.4l1.3-1.3a1.5 1.5 0 0 1 1.6-.3c.8.3 1.6.5 2.4.6a1.5 1.5 0 0 1 1.3 1.5Z" /></svg>;
    case "mail":
      return <svg {...sharedProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
    case "pin":
      return <svg {...sharedProps}><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></svg>;
    case "whatsapp":
      return <svg {...sharedProps}><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z" /><path d="M9 8.5c.3-.5.5-.5.8-.5h.4l.7 1.8-.8 1c.6 1.1 1.4 1.9 2.6 2.5l.9-.8 1.8.8v.5c0 .3-.1.6-.5.8-.6.4-1.4.5-2.2.3-2.2-.6-4.5-2.6-5.3-4.7-.3-.7-.1-1.3.2-1.7Z" /></svg>;
    case "arrow":
      return <svg {...sharedProps}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "check":
      return <svg {...sharedProps}><path d="m5 12 4 4L19 6" /></svg>;
  }
}

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactForm, string>>>({});
  const [reference, setReference] = useState<string>();
  const [preview, setPreview] = useState<string>();
  const [submissionError, setSubmissionError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof ContactForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Partial<Record<keyof ContactForm, string>> = {};
    if (form.name.trim().length < 2) nextErrors.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!/^\+?[0-9\s()-]{7,}$/.test(form.phone.trim())) nextErrors.phone = "Enter a valid WhatsApp number.";
    if (form.message.trim().length < 10) nextErrors.message = "Tell us a little more so we can help.";

    setErrors(nextErrors);
    setSubmissionError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await whatsappContactService.queueContactMessage({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      });
      setReference(result.reference);
      setPreview(result.message);
    } catch {
      setSubmissionError("We could not prepare your message. Please try again or contact us directly on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = preview
    ? `https://wa.me/923390971125?text=${encodeURIComponent(preview)}`
    : "https://wa.me/923390971125";

  const startAnotherMessage = () => {
    setForm(initialForm);
    setErrors({});
    setReference(undefined);
    setPreview(undefined);
    setSubmissionError(undefined);
  };

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.infoPanel} aria-labelledby="contact-title">
          <div className={styles.infoContent}>
            <p className={styles.eyebrow}>Qafla-e-Samar (PVT) Ltd · Here to help</p>
            <h1 className={styles.title} id="contact-title">Get in Touch with Qafla-e-Samar (PVT) Ltd</h1>
            <p className={styles.intro}>
              Tell us what you need for your next journey. Our team is here to make the next step clear.
            </p>

            <div className={styles.contactDetails}>
              <a className={styles.contactDetail} href="https://maps.google.com/?q=Office+No.+17,+Shalimar+Plaza,+Aziz+Bhatti+Road,+Rawalpindi" target="_blank" rel="noreferrer">
                <span className={styles.detailIcon}><ContactIcon name="pin" /></span>
                <span className={styles.detailText}><span className={styles.detailLabel}>Visit our office</span><span>Office No. 17, Shalimar Plaza, Aziz Bhatti Road, Rawalpindi</span></span>
              </a>
              <a className={styles.contactDetail} href="mailto:Qafla.e.samar@gmail.com">
                <span className={styles.detailIcon}><ContactIcon name="mail" /></span>
                <span className={styles.detailText}><span className={styles.detailLabel}>Email our team</span><span>Qafla.e.samar@gmail.com</span></span>
              </a>
              <a className={styles.contactDetail} href="tel:+923390971125">
                <span className={styles.detailIcon}><ContactIcon name="phone" /></span>
                <span className={styles.detailText}><span className={styles.detailLabel}>Call our helpline</span><span>+92 339 0971125</span></span>
              </a>
            </div>

            <a className={styles.whatsappCard} href="https://wa.me/923390971125" target="_blank" rel="noreferrer" aria-label="Open WhatsApp support chat">
              <span className={styles.whatsappIcon}><ContactIcon name="whatsapp" /></span>
              <span className={styles.whatsappText}><strong>Prefer WhatsApp?</strong><span>Chat directly with our support team</span></span>
              <span className={styles.whatsappArrow}><ContactIcon name="arrow" /></span>
            </a>

            <div className={styles.trustBadges} aria-label="Support commitments">
              <span><ContactIcon name="check" /> Quick response</span>
              <span><ContactIcon name="check" /> Clear travel guidance</span>
            </div>
          </div>
          <span className={styles.panelIndex} aria-hidden="true">01 / CONTACT</span>
        </aside>

        {reference ? (
          <section className={`${styles.formPanel} ${styles.successPanel}`} aria-live="polite" aria-labelledby="success-title">
            <div className={styles.successMark}><ContactIcon name="check" /></div>
            <p className={styles.formEyebrow}>Your request is ready</p>
            <h2 className={styles.formTitle} id="success-title">Thanks for reaching out.</h2>
            <p className={styles.successCopy}>Your reference is <strong>{reference}</strong>. Our team will follow up using the details you shared.</p>
            <div className={styles.messagePreview}>
              <span className={styles.detailLabel}>WhatsApp message preview</span>
              <pre>{preview}</pre>
            </div>
            <div className={styles.successActions}>
              <a className={styles.submitButton} href={whatsappHref} target="_blank" rel="noreferrer">
                Continue in WhatsApp <ContactIcon name="arrow" />
              </a>
              <button className={styles.secondaryButton} type="button" onClick={startAnotherMessage}>Send another message</button>
            </div>
          </section>
        ) : (
          <section className={styles.formPanel} aria-labelledby="form-title">
            <div className={styles.formHeading}>
              <div>
                <p className={styles.formEyebrow}>Start a conversation</p>
                <h2 className={styles.formTitle} id="form-title">How can we help?</h2>
              </div>
              <span className={styles.formStep}>01 <span>/ 01</span></span>
            </div>
            <p className={styles.formIntro}>Share a few details and we?’ll prepare your message for our team.</p>

            <form className={styles.form} onSubmit={submit} noValidate>
              <div className={styles.fields}>
                <label className={styles.field}>
                  <span>Full name</span>
                  <input autoComplete="name" name="name" placeholder="Your name" value={form.name} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} onChange={(event) => update("name", event.target.value)} />
                  {errors.name ? <small className={styles.fieldError} id="contact-name-error">{errors.name}</small> : null}
                </label>
                <label className={styles.field}>
                  <span>Email address</span>
                  <input autoComplete="email" name="email" type="email" placeholder="you@example.com" value={form.email} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} onChange={(event) => update("email", event.target.value)} />
                  {errors.email ? <small className={styles.fieldError} id="contact-email-error">{errors.email}</small> : null}
                </label>
                <label className={styles.field}>
                  <span>WhatsApp number</span>
                  <input autoComplete="tel" name="phone" type="tel" placeholder="+92 300 1234567" value={form.phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "contact-phone-error" : undefined} onChange={(event) => update("phone", event.target.value)} />
                  {errors.phone ? <small className={styles.fieldError} id="contact-phone-error">{errors.phone}</small> : null}
                </label>
                <label className={styles.field}>
                  <span>Subject / inquiry type</span>
                  <select name="topic" value={form.topic} onChange={(event) => update("topic", event.target.value as ContactTopic)}>
                    <option value="GENERAL">General inquiry</option>
                    <option value="BOOKING">Existing booking</option>
                    <option value="UMRAH">Umrah package</option>
                  </select>
                </label>
                <label className={`${styles.field} ${styles.messageField}`}>
                  <span>Your message</span>
                  <textarea name="message" rows={5} placeholder="Tell us a little about your plans or question..." value={form.message} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} onChange={(event) => update("message", event.target.value)} />
                  {errors.message ? <small className={styles.fieldError} id="contact-message-error">{errors.message}</small> : null}
                </label>
              </div>

              {submissionError ? <p className={styles.submissionError} role="alert">{submissionError}</p> : null}

              <button className={styles.submitButton} type="submit" disabled={submitting}>
                {submitting ? "Preparing your message..." : "Prepare WhatsApp message"}
                <ContactIcon name="arrow" />
              </button>
              <p className={styles.formFootnote}>Your contact details are used only to respond to this inquiry.</p>
            </form>
          </section>
        )}
      </div>

      <section className={styles.helpSection} aria-labelledby="how-we-help-title">
        <p className={styles.helpEyebrow}>Visa guidance</p>
        <h2 className={styles.helpTitle} id="how-we-help-title">How We Help</h2>
        <ul className={styles.helpList}>
          <li><span className={styles.helpCheck}><ContactIcon name="check" /></span><span>Expert visa consultation for your specific travel purpose and profile</span></li>
          <li><span className={styles.helpCheck}><ContactIcon name="check" /></span><span>Reviewing and verifying your documentation before submission</span></li>
          <li><span className={styles.helpCheck}><ContactIcon name="check" /></span><span>Guiding you through the complete application process</span></li>
          <li><span className={styles.helpCheck}><ContactIcon name="check" /></span><span>Confirmed flight reservations and hotel vouchers for your file</span></li>
          <li><span className={styles.helpCheck}><ContactIcon name="check" /></span><span>Travel medical insurance where the mission requires it</span></li>
        </ul>
      </section>

      <section className={styles.catalogSection} aria-label="Our services and visa information">
        <article className={styles.catalogCard} aria-labelledby="our-services-title">
          <h2 className={styles.catalogTitle} id="our-services-title">Our Services</h2>
          <ul className={styles.serviceList}>
            {serviceItems.map((service) => <li key={service}>{service}</li>)}
          </ul>
        </article>

        <article className={styles.catalogCard} aria-labelledby="visa-information-title">
          <h2 className={styles.catalogTitle} id="visa-information-title">Visa Information</h2>
          <div className={styles.visaColumns}>
            {visaInfoColumns.map((column, index) => (
              <ul className={styles.visaList} key={index}>
                {column.map((visa) => <li key={visa}>{visa}</li>)}
              </ul>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}