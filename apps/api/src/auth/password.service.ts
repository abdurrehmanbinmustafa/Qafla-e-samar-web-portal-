import argon2 from "argon2";

export interface PasswordService {
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash: string): Promise<boolean>;
}

export class Argon2PasswordService implements PasswordService {
  hash(password: string) {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verify(password: string, passwordHash: string) {
    try {
      return await argon2.verify(passwordHash, password);
    } catch {
      return false;
    }
  }
}
