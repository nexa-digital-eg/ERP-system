import { createHash, timingSafeEqual } from "node:crypto";
import { store } from "@/lib/store";
import type { User } from "@/types/erp";

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function verifyPassword(password: string, passwordHash: string) {
  const submitted = Buffer.from(sha256(password), "hex");
  const expected = Buffer.from(passwordHash, "hex");

  return submitted.length === expected.length && timingSafeEqual(submitted, expected);
}

export function authenticateUser(email: string, password: string): Omit<User, "passwordHash"> | null {
  const user = store.users.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}
