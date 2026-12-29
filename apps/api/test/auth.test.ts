import test from "node:test";
import assert from "node:assert/strict";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { authIssuer, providerVerifier } from "../src/modules/auth/verify";
const issuer = "https://pilot.example.test/auth/v1";
test("only canonical HTTPS issuers are accepted", () => {
  assert.equal(authIssuer(issuer), issuer);
  for (const candidate of [
    undefined,
    "http://pilot.example.test/auth/v1",
    issuer + "/",
    issuer + "?test=1",
    "https://example.test",
    "https://user@pilot.example.test/auth/v1",
  ])
    assert.throws(() => authIssuer(candidate));
});
for (const alg of ["ES256", "RS256"]) {
  test(
    "offline signing fixture: verify authenticated accounts with " + alg,
    async () => {
      const { privateKey, publicKey } = await generateKeyPair(alg);
      const verify = providerVerifier(
        issuer,
        createLocalJWKSet({
          keys: [{ ...(await exportJWK(publicKey)), alg, kid: "test" }],
        }),
      );
      const sub = crypto.randomUUID();
      const now = Math.floor(Date.now() / 1000);
      const sign = (overrides: Record<string, unknown>) =>
        new SignJWT({
          sub,
          iss: issuer,
          aud: "authenticated",
          role: "authenticated",
          exp: now + 90,
          iat: now,
          ...overrides,
        })
          .setProtectedHeader({ alg, kid: "test" })
          .sign(privateKey);
      assert.equal(await verify(await sign({})), sub);
      for (const claims of [
        { iss: "https://other.example.test/auth/v1" },
        { aud: "other" },
        { exp: now - 2 },
        { is_anonymous: true },
        { role: "anon" },
        { iat: now + 600 },
        { sub: "not-a-uuid" },
        { exp: undefined },
      ])
        await assert.rejects(verify(await sign(claims)));
    },
  );
}
