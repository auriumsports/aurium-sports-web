import crypto from "crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getPrisma, isDatabaseConfigured } from "./prisma";
import { PERMISSIONS, type PermissionSlug } from "./permissions";

export const SESSION_COOKIE_NAME = "aurium_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const ENV_ADMIN_SUB = "env-super-admin";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

function getSessionSecretKey(): Uint8Array {
  const raw = process.env.AUTH_SESSION_SECRET;
  if (!raw || raw.length < 24) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SESSION_SECRET (24+ chars) must be set in production.");
    }
    return new TextEncoder().encode("aurium-dev-only-session-secret-change-me");
  }
  return new TextEncoder().encode(raw);
}

export function getEnvSuperAdminConfig(): {
  email: string;
  password: string;
  name: string;
} | null {
  const email = (process.env.INITIAL_SUPERADMIN_EMAIL || "auriumsports@gmail.com")
    .trim()
    .toLowerCase();
  const password = process.env.INITIAL_SUPERADMIN_PASSWORD || "";
  if (!email || !password) return null;
  return {
    email,
    password,
    name: process.env.INITIAL_SUPERADMIN_NAME || "Aurium Sports Admin",
  };
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSessionSecretKey());
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSessionSecretKey());
    const userId = typeof payload.sub === "string" ? payload.sub : null;
    if (!userId) return null;

    // Env Super Admin session (works immediately before Supabase DATABASE_URL is attached)
    if (userId === ENV_ADMIN_SUB) {
      const envCfg = getEnvSuperAdminConfig();
      if (!envCfg) return null;
      return {
        id: ENV_ADMIN_SUB,
        email: envCfg.email,
        name: envCfg.name,
        roles: ["super_admin"],
        permissions: Object.values(PERMISSIONS),
      };
    }

    if (!isDatabaseConfigured()) return null;

    const prisma = getPrisma();
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) return null;

    const roles = user.roles.map((ur) => ur.role.slug);
    const permSet = new Set<string>();
    for (const ur of user.roles) {
      for (const rp of ur.role.permissions) {
        permSet.add(rp.permission.slug);
      }
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      roles,
      permissions: Array.from(permSet),
    };
  } catch {
    return null;
  }
}

export async function requirePermission(
  required?: PermissionSlug
): Promise<{ user: SessionUser } | { error: string; status: 401 | 403 }> {
  const user = await getSessionUser();
  if (!user) {
    return { error: "Authentication required.", status: 401 };
  }
  if (required && !user.permissions.includes(required)) {
    return {
      error: `Forbidden: missing permission '${required}'.`,
      status: 403,
    };
  }
  return { user };
}

export { ENV_ADMIN_SUB };
