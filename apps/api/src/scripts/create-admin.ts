import { UserRole, UserStatus } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { Argon2PasswordService } from "../auth/password.service.js";
import "../config.js";

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Set ${name} before running this command.`);
  return value;
};

const email = required("ADMIN_EMAIL").toLowerCase();
const password = required("ADMIN_PASSWORD");
const firstName = process.env.ADMIN_FIRST_NAME?.trim() || "Qafla";
const lastName = process.env.ADMIN_LAST_NAME?.trim() || "Admin";

if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters long.");

const passwordService = new Argon2PasswordService();
const passwordHash = await passwordService.hash(password);

try {
  const user = await prisma.user.upsert({
    where: { email },
    update: { firstName, lastName, passwordHash, role: UserRole.ADMIN, status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
    create: { email, firstName, lastName, passwordHash, role: UserRole.ADMIN, status: UserStatus.ACTIVE, emailVerifiedAt: new Date() },
    select: { email: true, role: true, status: true },
  });
  console.log(`Admin account ready: ${user.email} (${user.role}, ${user.status})`);
} finally {
  await prisma.$disconnect();
}
