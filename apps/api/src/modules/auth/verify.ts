import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { uuid } from "../shopping/compare";

export function authIssuer(value: string | undefined) {
  if (!value) throw Error("AUTH_ISSUER required");
  const url = new URL(value);
  if (url.protocol !== "https:" || value !== url.origin + "/auth/v1")
    throw Error("Expected HTTPS Supabase issuer ending in /auth/v1");
  return value;
}

export function providerVerifier(
  issuer: string,
  keys: JWTVerifyGetKey = createRemoteJWKSet(
    new URL(authIssuer(issuer) + "/.well-known/jwks.json"),
    { timeoutDuration: 4000 },
  ),
) {
  return async (token: string) => {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ["ES256", "RS256"],
      issuer,
      audience: "authenticated",
      requiredClaims: ["exp", "sub", "iat", "role"],
    });
    if (
      payload.role !== "authenticated" ||
      payload.is_anonymous === true ||
      typeof payload.iat !== "number" ||
      payload.iat > Date.now() / 1000 + 30
    )
      throw Error("Authenticated account required");
    return uuid.parse(payload.sub);
  };
}
