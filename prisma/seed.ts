import "dotenv/config";
import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  ALL_PERMISSION_DEFS,
  DEFAULT_ROLE_DEFINITIONS,
} from "../src/lib/cms/permissions";

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) {
  console.error("ERROR: Set DIRECT_URL or DATABASE_URL before running prisma db seed.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const DEFAULT_CAMPAIGN_CATEGORIES = [
  { slug: "new-programs", name: "New Programs" },
  { slug: "international-tours", name: "International Tours" },
  { slug: "international-tournaments", name: "International Tournaments" },
  { slug: "football-academy-admissions", name: "Football Academy Admissions" },
  { slug: "futsal-programs", name: "Futsal Programs" },
  { slug: "holiday-camps", name: "Holiday Camps" },
  { slug: "summer-camps", name: "Summer Camps" },
  { slug: "winter-camps", name: "Winter Camps" },
  { slug: "girls-football", name: "Girls' Football" },
  { slug: "school-partnerships", name: "School Partnerships" },
  { slug: "events-competitions", name: "Events & Competitions" },
  { slug: "special-announcements", name: "Special Announcements" },
  { slug: "sponsorship-partnerships", name: "Sponsorship & Partnerships" },
  { slug: "other", name: "Other" },
];

const DEFAULT_NOTICE_CATEGORIES = [
  { slug: "general-announcement", name: "General Announcement" },
  { slug: "academy-admission", name: "Academy Admission" },
  { slug: "registration-notice", name: "Registration Notice" },
  { slug: "tournament-announcement", name: "Tournament Announcement" },
  { slug: "international-tour", name: "International Tour" },
  { slug: "camp-announcement", name: "Camp Announcement" },
  { slug: "branch-opening", name: "Branch Opening" },
  { slug: "schedule-update", name: "Schedule Update" },
  { slug: "important-deadline", name: "Important Deadline" },
  { slug: "partnership-announcement", name: "Partnership Announcement" },
  { slug: "event-announcement", name: "Event Announcement" },
  { slug: "emergency-notice", name: "Emergency Notice" },
];

const WEBSITE_PLACEMENTS = [
  {
    code: "PLACEMENT_A",
    name: "Homepage Hero Promotional Banner",
    websiteLocation: "Homepage (/) — Immediately below Hero",
    recommendedRatio: "16:9 or 2.2:1",
    recommendedDims: "1600×720px (Desktop) / 1080×1350px (Mobile)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 4,
    description: "High-priority banner for international tours, flagship programs, camps & major partnerships.",
  },
  {
    code: "PLACEMENT_B",
    name: "Homepage Announcement Popup",
    websiteLocation: "Homepage (/) — Delayed Modal Overlay",
    recommendedRatio: "4:5 or 3:4",
    recommendedDims: "1080×1350px (Desktop/Mobile)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Configurable delayed popup with frequency cap (default: once per day). Never displays two competing popups simultaneously.",
  },
  {
    code: "PLACEMENT_C",
    name: "Homepage Promotional Cards",
    websiteLocation: "Homepage (/) — Dynamic Promo Grid",
    recommendedRatio: "4:3",
    recommendedDims: "1200×900px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 6,
    description: "Dynamic reorderable promotional cards for admissions, tours, camps, girls' football & branch openings.",
  },
  {
    code: "PLACEMENT_D",
    name: "Mid-Page Promotional Banner",
    websiteLocation: "Homepage (/) — Mid-Page Band",
    recommendedRatio: "16:5",
    recommendedDims: "1600×500px (Desktop) / 1080×1080px (Mobile)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 2,
    description: "Wide editorial promotional banner positioned between homepage storytelling sections.",
  },
  {
    code: "PLACEMENT_E",
    name: "Website Notice Strip",
    websiteLocation: "Global Header — Slim Top Announcement Strip",
    recommendedRatio: "5:1 (Text + CTA)",
    recommendedDims: "Text-first bar (max 110 chars)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Dismissible top announcement strip for urgent deadlines, camp registrations & branch openings.",
  },
  {
    code: "PLACEMENT_F",
    name: "Tournament Calendar Promotional Banner",
    websiteLocation: "Tournament Calendar (/tournaments)",
    recommendedRatio: "16:5 (Banner) / 4:5 (Sidebar)",
    recommendedDims: "1400×440px (Top) / 800×1000px (Sidebar)",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 3,
    description: "Clearly labeled Aurium promotional slots above results, between groups, or in desktop sidebar.",
  },
  {
    code: "PLACEMENT_G",
    name: "Tournament Detail Page Contextual CTA",
    websiteLocation: "Tournament Detail (/tournaments/[slug])",
    recommendedRatio: "16:5",
    recommendedDims: "1200×400px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Contextual Aurium international tour assistance block shown alongside verified tournament details.",
  },
  {
    code: "PLACEMENT_H",
    name: "Programs & Academy Targeted Banner",
    websiteLocation: "Programs, Camps, Services & Arena Pages",
    recommendedRatio: "16:5",
    recommendedDims: "1400×440px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 2,
    description: "Page-targeted promotional banners for Football Academy, Girls' Football, Futsal, Camps & International Tours.",
  },
  {
    code: "PLACEMENT_I",
    name: "Pre-Footer Promotional Block",
    websiteLocation: "Global Pre-Footer Band",
    recommendedRatio: "4:3",
    recommendedDims: "1200×900px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: false,
    maxConcurrentActive: 1,
    description: "Configurable high-conversion CTA block positioned cleanly above the site footer.",
  },
  {
    code: "PLACEMENT_J",
    name: "Dedicated Announcements Board",
    websiteLocation: "Announcements Page (/announcements)",
    recommendedRatio: "16:9",
    recommendedDims: "1280×720px",
    supportsDesktop: true,
    supportsMobile: true,
    supportsRotation: true,
    maxConcurrentActive: 50,
    description: "Primary official bulletin board displaying categorized notices, deadlines & updates.",
  },
];

async function main() {
  console.log("Seeding Aurium Sports CMS...");

  // 1. Seed Permissions
  for (const p of ALL_PERMISSION_DEFS) {
    await prisma.permission.upsert({
      where: { slug: p.slug },
      update: { module: p.module, description: p.description },
      create: p,
    });
  }
  const allPerms = await prisma.permission.findMany();
  const permBySlug = new Map(allPerms.map((p) => [p.slug, p.id]));

  // 2. Seed Roles & RolePermissions
  for (const r of DEFAULT_ROLE_DEFINITIONS) {
    const role = await prisma.role.upsert({
      where: { slug: r.slug },
      update: { name: r.name, description: r.description, isSystem: true },
      create: { slug: r.slug, name: r.name, description: r.description, isSystem: true },
    });

    for (const pSlug of r.permissions) {
      const permissionId = permBySlug.get(pSlug);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 3. Seed Campaign Categories
  for (const cat of DEFAULT_CAMPAIGN_CATEGORIES) {
    await prisma.campaignCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, isDefault: true },
      create: { ...cat, isDefault: true },
    });
  }

  // 4. Seed Notice Categories
  for (const cat of DEFAULT_NOTICE_CATEGORIES) {
    await prisma.noticeCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, isDefault: true },
      create: { ...cat, isDefault: true },
    });
  }

  // 5. Seed Website Placements (A–J)
  for (const pl of WEBSITE_PLACEMENTS) {
    await prisma.websitePlacement.upsert({
      where: { code: pl.code },
      update: pl,
      create: pl,
    });
  }

  // 6. Seed Initial Super Admin (only when env vars provided)
  const adminEmail = process.env.INITIAL_SUPERADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.INITIAL_SUPERADMIN_PASSWORD;
  const adminName = process.env.INITIAL_SUPERADMIN_NAME || "Aurium Super Admin";

  if (adminEmail && adminPassword && adminPassword.length >= 10) {
    const superRole = await prisma.role.findUnique({ where: { slug: "super_admin" } });
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

    const user = existing
      ? existing
      : await prisma.user.create({
          data: {
            email: adminEmail,
            name: adminName,
            passwordHash: hashPassword(adminPassword),
            isActive: true,
          },
        });

    if (superRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: superRole.id } },
        update: {},
        create: { userId: user.id, roleId: superRole.id },
      });
    }
    console.log(`Super Admin ready: ${adminEmail}`);
  } else {
    console.log("Skipped Super Admin seed (set INITIAL_SUPERADMIN_EMAIL and 10+ char INITIAL_SUPERADMIN_PASSWORD in .env.local).");
  }

  console.log("Aurium Sports CMS seed complete.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
