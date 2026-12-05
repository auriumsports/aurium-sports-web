// ============================================================================
// AURIUM SPORTS CMS — CANONICAL RBAC PERMISSIONS & ROLES
// Enforced server-side in API routes & Server Actions (never UI-only)
// ============================================================================

export const PERMISSIONS = {
  // Dashboard & Analytics
  DASHBOARD_VIEW: "dashboard:view",
  ANALYTICS_VIEW: "analytics:view",

  // Tournament Intelligence
  TOURNAMENTS_VIEW: "tournaments:view",
  TOURNAMENTS_EDIT: "tournaments:edit",
  TOURNAMENTS_VERIFY: "tournaments:verify",
  TOURNAMENTS_PUBLISH: "tournaments:publish",
  TOURNAMENTS_IMPORT: "tournaments:import",
  TOURNAMENTS_RESEARCH: "tournaments:research",

  // Advertisements & Campaigns
  CAMPAIGNS_VIEW: "campaigns:view",
  CAMPAIGNS_EDIT: "campaigns:edit",
  CAMPAIGNS_PUBLISH: "campaigns:publish",
  PLACEMENTS_MANAGE: "placements:manage",

  // Notices & Announcements
  NOTICES_VIEW: "notices:view",
  NOTICES_EDIT: "notices:edit",
  NOTICES_PUBLISH: "notices:publish",

  // Media Library
  MEDIA_VIEW: "media:view",
  MEDIA_UPLOAD: "media:upload",
  MEDIA_DELETE: "media:delete",

  // Website Management & Approvals
  WEBSITE_MANAGE: "website:manage",
  APPROVALS_REVIEW: "approvals:review",

  // Administration
  USERS_MANAGE: "users:manage",
  ROLES_MANAGE: "roles:manage",
  AUDIT_VIEW: "audit:view",
  SETTINGS_MANAGE: "settings:manage",
} as const;

export type PermissionSlug = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSION_DEFS: Array<{
  slug: PermissionSlug;
  module: string;
  description: string;
}> = [
  { slug: PERMISSIONS.DASHBOARD_VIEW, module: "Dashboard", description: "View admin dashboard & operational KPIs" },
  { slug: PERMISSIONS.ANALYTICS_VIEW, module: "Analytics", description: "View campaign & notice analytics" },

  { slug: PERMISSIONS.TOURNAMENTS_VIEW, module: "Tournaments", description: "View tournament database & calendar" },
  { slug: PERMISSIONS.TOURNAMENTS_EDIT, module: "Tournaments", description: "Create & edit tournaments, editions, categories, rules, finances" },
  { slug: PERMISSIONS.TOURNAMENTS_VERIFY, module: "Tournaments", description: "Approve & verify tournament eligibility and sources" },
  { slug: PERMISSIONS.TOURNAMENTS_PUBLISH, module: "Tournaments", description: "Publish tournaments to public calendar" },
  { slug: PERMISSIONS.TOURNAMENTS_IMPORT, module: "Tournaments", description: "Import Excel (.xlsx) tournament workbooks" },
  { slug: PERMISSIONS.TOURNAMENTS_RESEARCH, module: "Tournaments", description: "Run tournament research fetch jobs" },

  { slug: PERMISSIONS.CAMPAIGNS_VIEW, module: "Advertising", description: "View advertising campaigns & schedules" },
  { slug: PERMISSIONS.CAMPAIGNS_EDIT, module: "Advertising", description: "Create & edit campaigns and creatives" },
  { slug: PERMISSIONS.CAMPAIGNS_PUBLISH, module: "Advertising", description: "Publish, pause & expire advertising campaigns" },
  { slug: PERMISSIONS.PLACEMENTS_MANAGE, module: "Advertising", description: "Manage website placement inventory & priorities" },

  { slug: PERMISSIONS.NOTICES_VIEW, module: "Notices", description: "View notices & announcements" },
  { slug: PERMISSIONS.NOTICES_EDIT, module: "Notices", description: "Create & edit notices" },
  { slug: PERMISSIONS.NOTICES_PUBLISH, module: "Notices", description: "Publish, schedule & expire notices" },

  { slug: PERMISSIONS.MEDIA_VIEW, module: "Media", description: "Browse shared media library" },
  { slug: PERMISSIONS.MEDIA_UPLOAD, module: "Media", description: "Upload images, videos, logos & documents" },
  { slug: PERMISSIONS.MEDIA_DELETE, module: "Media", description: "Delete unused media assets" },

  { slug: PERMISSIONS.WEBSITE_MANAGE, module: "Website", description: "Manage featured tournaments & homepage promo sections" },
  { slug: PERMISSIONS.APPROVALS_REVIEW, module: "Administration", description: "Approve or reject pending publishing requests" },

  { slug: PERMISSIONS.USERS_MANAGE, module: "Administration", description: "Create, edit & deactivate admin users" },
  { slug: PERMISSIONS.ROLES_MANAGE, module: "Administration", description: "Configure role permissions" },
  { slug: PERMISSIONS.AUDIT_VIEW, module: "Administration", description: "View full system audit logs" },
  { slug: PERMISSIONS.SETTINGS_MANAGE, module: "Administration", description: "Manage general CMS settings & API integrations" },
];

export const DEFAULT_ROLE_DEFINITIONS: Array<{
  slug: string;
  name: string;
  description: string;
  permissions: PermissionSlug[];
}> = [
  {
    slug: "super_admin",
    name: "Super Admin",
    description: "Full unrestricted system access across all modules, users, roles and settings.",
    permissions: Object.values(PERMISSIONS),
  },
  {
    slug: "sports_director",
    name: "Sports Director / Admin",
    description: "Manage & approve tournaments, publish advertisements & notices, view analytics, manage website promo content.",
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.TOURNAMENTS_VIEW,
      PERMISSIONS.TOURNAMENTS_EDIT,
      PERMISSIONS.TOURNAMENTS_VERIFY,
      PERMISSIONS.TOURNAMENTS_PUBLISH,
      PERMISSIONS.TOURNAMENTS_IMPORT,
      PERMISSIONS.TOURNAMENTS_RESEARCH,
      PERMISSIONS.CAMPAIGNS_VIEW,
      PERMISSIONS.CAMPAIGNS_EDIT,
      PERMISSIONS.CAMPAIGNS_PUBLISH,
      PERMISSIONS.PLACEMENTS_MANAGE,
      PERMISSIONS.NOTICES_VIEW,
      PERMISSIONS.NOTICES_EDIT,
      PERMISSIONS.NOTICES_PUBLISH,
      PERMISSIONS.MEDIA_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.MEDIA_DELETE,
      PERMISSIONS.WEBSITE_MANAGE,
      PERMISSIONS.APPROVALS_REVIEW,
      PERMISSIONS.AUDIT_VIEW,
    ],
  },
  {
    slug: "tournament_manager",
    name: "Tournament Manager",
    description: "Add/edit tournaments, editions, categories, rules, finances, verify sources & run research.",
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.TOURNAMENTS_VIEW,
      PERMISSIONS.TOURNAMENTS_EDIT,
      PERMISSIONS.TOURNAMENTS_VERIFY,
      PERMISSIONS.TOURNAMENTS_PUBLISH,
      PERMISSIONS.TOURNAMENTS_IMPORT,
      PERMISSIONS.TOURNAMENTS_RESEARCH,
      PERMISSIONS.MEDIA_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
    ],
  },
  {
    slug: "marketing_manager",
    name: "Marketing Manager",
    description: "Create & schedule advertisements, upload creatives, manage placements, create notices & view analytics.",
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.TOURNAMENTS_VIEW,
      PERMISSIONS.CAMPAIGNS_VIEW,
      PERMISSIONS.CAMPAIGNS_EDIT,
      PERMISSIONS.CAMPAIGNS_PUBLISH,
      PERMISSIONS.PLACEMENTS_MANAGE,
      PERMISSIONS.NOTICES_VIEW,
      PERMISSIONS.NOTICES_EDIT,
      PERMISSIONS.NOTICES_PUBLISH,
      PERMISSIONS.MEDIA_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
      PERMISSIONS.WEBSITE_MANAGE,
    ],
  },
  {
    slug: "content_editor",
    name: "Content Editor",
    description: "Create & edit draft tournaments, campaigns and notices, upload media, and submit for approval.",
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.TOURNAMENTS_VIEW,
      PERMISSIONS.TOURNAMENTS_EDIT,
      PERMISSIONS.CAMPAIGNS_VIEW,
      PERMISSIONS.CAMPAIGNS_EDIT,
      PERMISSIONS.NOTICES_VIEW,
      PERMISSIONS.NOTICES_EDIT,
      PERMISSIONS.MEDIA_VIEW,
      PERMISSIONS.MEDIA_UPLOAD,
    ],
  },
  {
    slug: "viewer",
    name: "Viewer",
    description: "Read-only access to dashboards, tournaments, campaigns, notices and analytics.",
    permissions: [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.TOURNAMENTS_VIEW,
      PERMISSIONS.CAMPAIGNS_VIEW,
      PERMISSIONS.NOTICES_VIEW,
      PERMISSIONS.MEDIA_VIEW,
    ],
  },
];

export function hasPermission(userPermissions: string[], required: PermissionSlug): boolean {
  return userPermissions.includes(required);
}
