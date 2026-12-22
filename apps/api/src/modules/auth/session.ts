import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { SignJWT, jwtVerify } from "jose";
import type { Request } from "express";
import { db, demo, identity, personas } from "../../db";
import { uuid } from "../shopping/compare";
import { authIssuer, providerVerifier } from "./verify";
const issuer = "local-pangandekat";
const key = demo ? new TextEncoder().encode(process.env.DEMO_KEY) : null;
const verify = demo
  ? null
  : providerVerifier(authIssuer(process.env.AUTH_ISSUER));
export async function login(name: string) {
  if (!key || !personas.includes(name)) throw new ForbiddenException();
  return {
    token: await new SignJWT({})
      .setSubject(identity(personas.indexOf(name)))
      .setIssuer(issuer)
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
      if (verify) id = await verify(token);
      else if (key) {
        const { payload } = await jwtVerify(token, key, {
          issuer,
          audience: "authenticated",
          requiredClaims: ["exp", "sub"],
          algorithms: ["HS256"],
        });
        id = uuid.parse(payload.sub);
      } else throw new UnauthorizedException();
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
