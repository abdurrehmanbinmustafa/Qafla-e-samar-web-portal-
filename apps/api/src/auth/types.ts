import type { FastifyRequest } from "fastify";
import type { UserRole, UserStatus } from "@prisma/client";

type AuthenticatedUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
};

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthenticatedUser;
  }
}

export type { AuthenticatedUser };
