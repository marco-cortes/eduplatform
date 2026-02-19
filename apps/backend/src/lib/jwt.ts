import * as jose from "jose";

export type JWTPayload = {
  sub: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
  type: "access" | "refresh" | "mfa_temp";
};

const ACCESS_TOKEN_EXP = "15m";
const REFRESH_TOKEN_EXP = "7d";
const MFA_TEMP_EXP = "5m";

export async function signAccessToken(
  payload: Omit<JWTPayload, "type" | "iat" | "exp">,
  secret: string
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new jose.SignJWT({ ...payload, type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXP)
    .sign(key);
}

export async function signRefreshToken(
  payload: Omit<JWTPayload, "type" | "iat" | "exp">,
  secret: string
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new jose.SignJWT({ ...payload, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXP)
    .sign(key);
}

export async function signMfaTempToken(
  payload: { sub: string; email: string; role: string },
  secret: string
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new jose.SignJWT({ ...payload, type: "mfa_temp" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(MFA_TEMP_EXP)
    .sign(key);
}

export async function verifyToken(
  token: string,
  secret: string
): Promise<JWTPayload> {
  const key = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, key);
  return payload as unknown as JWTPayload;
}
