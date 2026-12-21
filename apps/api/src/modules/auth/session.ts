import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { SignJWT, createRemoteJWKSet, jwtVerify } from "jose";
import type { Request } from "express";
import { db, demo, identity, personas } from "../../db";
import { uuid } from "../shopping/compare";
const issuer = demo ? "local-pangandekat" : process.env.AUTH_ISSUER;
if (!issuer || (!demo && !issuer.startsWith("https://")))
  throw Error("Configure Supabase issuer");
const key = new TextEncoder().encode(process.env.DEMO_KEY);
const keys = demo
  ? null
  : createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"));
export async function login(name: string) {
  if (!demo || !personas.includes(name)) throw new ForbiddenException();
  return {
    token: await new SignJWT({})
      .setSubject(identity(personas.indexOf(name)))
      .setIssuer("local-pangandekat")
      .setAudience("authenticated")
      .setExpirationTime("1h")
      .setProtectedHeader({ alg: "HS256" })
      .sign(key),
  };
}
export type Session = Request & { user: { id: string; role: string } };
@Injectable()
export class Guard implements CanActivate {
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<Session>();
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
    if (!token) throw new UnauthorizedException();
    let id: string;
    try {
      const opts = {
        issuer,
        audience: "authenticated",
        requiredClaims: ["exp", "sub"],
      };
      const { payload } = keys
        ? await jwtVerify(token, keys, {
            ...opts,
            algorithms: ["ES256", "RS256"],
          })
        : await jwtVerify(token, key, { ...opts, algorithms: ["HS256"] });
      id = uuid.parse(payload.sub);
    } catch {
      throw new UnauthorizedException();
    }
    req.user = await db.profile.upsert({
      where: { id },
      update: {},
      create: { id },
    });
    return true;
  }
}
export function admin(req: Session, moderation = false) {
  if (
    req.user.role !== "ADMIN" &&
    !(moderation && req.user.role === "MODERATOR")
  )
    throw new ForbiddenException();
  return req.user.id;
}
