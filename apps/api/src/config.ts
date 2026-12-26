import dotenv from "dotenv";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const required = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const durationMs = (name: string, fallback: number) => {
  const value = process.env[name];
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) throw new Error(`Invalid duration environment variable: ${name}`);
  return parsed;
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  accessSecret: () => required("JWT_ACCESS_SECRET"),
  accessExpiresInSeconds: () => durationMs("JWT_ACCESS_EXPIRES_IN_SECONDS", 900),
  refreshExpiresInMs: () => durationMs("JWT_REFRESH_EXPIRES_IN_MS", 1000 * 60 * 60 * 24 * 30),
  verificationExpiresInMs: () => durationMs("EMAIL_VERIFICATION_EXPIRES_IN_MS", 1000 * 60 * 60 * 24),
  adminWhatsappNumber: () => process.env.ADMIN_WHATSAPP_NUMBER,
  whatsappCloudApiAccessToken: () => process.env.WHATSAPP_CLOUD_API_ACCESS_TOKEN,
  whatsappPhoneNumberId: () => process.env.WHATSAPP_PHONE_NUMBER_ID,
  whatsappGraphApiVersion: () => process.env.WHATSAPP_GRAPH_API_VERSION,
  whatsappBookingTemplateName: () => process.env.WHATSAPP_BOOKING_TEMPLATE_NAME,
  whatsappBookingTemplateLanguage: () => process.env.WHATSAPP_BOOKING_TEMPLATE_LANGUAGE,
  whatsappTimeoutMs: () => durationMs("WHATSAPP_TIMEOUT_MS", 15000),
  duffelApiToken: () => process.env.DUFFEL_API_TOKEN,
  duffelApiBaseUrl: () => process.env.DUFFEL_API_BASE_URL ?? "https://api.duffel.com",
  duffelTimeoutMs: () => durationMs("DUFFEL_TIMEOUT_MS", 15000),
  isProduction: process.env.NODE_ENV === "production",
};
