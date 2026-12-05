import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPrisma, isDatabaseConfigured } from "@/lib/cms/prisma";
import {
  ENV_ADMIN_SUB,
  createSessionToken,
  getEnvSuperAdminConfig,
  setSessionCookie,
  timingSafeStringEqual,
  verifyPassword,
} from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(6).max(160),
});

// Sliding window rate limit (10 attempts / 15 minutes per IP)
const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  const meta = extractRequestMeta(req);
  const rateKey = meta.ipAddress || "unknown";
  if (!checkRateLimit(rateKey)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address and password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    // 1. Primary path: Supabase PostgreSQL RBAC user lookup
    if (isDatabaseConfigured()) {
      try {
        const prisma = getPrisma();
        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            roles: {
              include: {
                role: {
                  include: { permissions: { include: { permission: true } } },
                },
              },
            },
          },
        });

        if (user && user.isActive && verifyPassword(password, user.passwordHash)) {
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          const token = await createSessionToken(user.id);
          await setSessionCookie(token);

          const roles = user.roles.map((ur) => ur.role.slug);
          const permissions = Array.from(
            new Set(user.roles.flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.slug)))
          );

          await logAuditEvent({
            actorId: user.id,
            actorEmail: user.email,
            action: "AUTH_LOGIN_SUCCESS",
            entityType: "User",
            entityId: user.id,
            summary: `Admin signed in (${roles.join(", ")})`,
            ...meta,
          });

          return NextResponse.json({
            user: { id: user.id, email: user.email, name: user.name, roles, permissions },
          });
        }
      } catch (dbErr) {
        console.warn("DB login check fell back to env superadmin check:", dbErr);
      }
    }

    // 2. Fallback / Bootstrap path: INITIAL_SUPERADMIN_EMAIL + INITIAL_SUPERADMIN_PASSWORD
    const envCfg = getEnvSuperAdminConfig();
    if (
      envCfg &&
      timingSafeStringEqual(email, envCfg.email) &&
      timingSafeStringEqual(password, envCfg.password)
    ) {
      const token = await createSessionToken(ENV_ADMIN_SUB);
      await setSessionCookie(token);

      await logAuditEvent({
        actorEmail: envCfg.email,
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "User",
        entityId: ENV_ADMIN_SUB,
        summary: "Super Admin signed in via environment bootstrap credentials",
        ...meta,
      });

      return NextResponse.json({
        user: {
          id: ENV_ADMIN_SUB,
          email: envCfg.email,
          name: envCfg.name,
          roles: ["super_admin"],
          permissions: Object.values(PERMISSIONS),
        },
      });
    }

    await logAuditEvent({
      actorEmail: email,
      action: "AUTH_LOGIN_FAILED",
      entityType: "User",
      summary: `Failed admin login attempt for ${email}`,
      ...meta,
    });

    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Unable to complete sign-in." },
      { status: 500 }
    );
  }
}
