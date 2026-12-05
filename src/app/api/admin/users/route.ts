import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, requirePermission } from "@/lib/cms/auth";
import { PERMISSIONS } from "@/lib/cms/permissions";
import { getPrisma } from "@/lib/cms/prisma";
import { extractRequestMeta, logAuditEvent } from "@/lib/cms/audit";

const createUserSchema = z.object({
  email: z.string().email().max(180),
  name: z.string().min(2).max(120),
  password: z.string().min(10).max(160),
  roleSlugs: z.array(z.string()).min(1),
});

export async function GET() {
  const auth = await requirePermission(PERMISSIONS.USERS_MANAGE);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const prisma = getPrisma();
  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        roles: { include: { role: { select: { id: true, slug: true, name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.role.findMany({
      include: { _count: { select: { permissions: true, users: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({ users, roles });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(PERMISSIONS.USERS_MANAGE);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid user data. Password must be at least 10 characters and include at least 1 role." },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A user with this email already exists." }, { status: 409 });
    }

    const roles = await prisma.role.findMany({
      where: { slug: { in: parsed.data.roleSlugs } },
    });
    if (roles.length === 0) {
      return NextResponse.json({ error: "No valid roles selected." }, { status: 400 });
    }

    const created = await prisma.user.create({
      data: {
        email,
        name: parsed.data.name.trim(),
        passwordHash: hashPassword(parsed.data.password),
        isActive: true,
        roles: {
          create: roles.map((r) => ({ roleId: r.id })),
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
        roles: { include: { role: { select: { slug: true, name: true } } } },
      },
    });

    await logAuditEvent({
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      action: "USER_CREATED",
      entityType: "User",
      entityId: created.id,
      summary: `Created admin user ${created.email} with roles: ${roles.map((r) => r.slug).join(", ")}`,
      ...extractRequestMeta(req),
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }
}
