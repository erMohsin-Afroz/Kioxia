import { env } from "./env.js";

// JWT is retained only for the temporary registration flow.
// Login sessions do not use JWTs.

export const jwtConfig = {
  registrationSecret: env.JWT_ACCESS_SECRET,
} as const;