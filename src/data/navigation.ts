// Navigation structure for the header mega menu and mobile drawer.
// Services are grouped by what a visitor wants to do, so no single list grows too long.
import { playerProgrammes } from "./programmes";

export type NavLink = { label: string; href: string; note?: string };
export type NavGroup = { title: string; links: NavLink[] };

// Age-based player pathways (parents' most common entry point).
export const pathwayLinks: NavLink[] = playerProgrammes.map((p) => ({
  label: p.name,
  href: `/programs/${p.id}`,
  note: p.ageBadge.replace(/^Ages:\s*/i, ""),
}));

// Services grouped into four short, scannable columns.
export const serviceGroups: NavGroup[] = [
  {
    title: "Train & Learn",
    links: [
      { label: "Academy", href: "/services/academy", note: "Year-round training" },
      { label: "Training Camps", href: "/camps", note: "Holiday intensives" },
      { label: "School Programmes", href: "/services/school-programs", note: "ECA & after-school" },
    ],
  },
  {
    title: "Compete & Travel",
    links: [
      { label: "Tournaments & Leagues", href: "/tournaments", note: "Match experience" },
      { label: "International Tours", href: "/services/international", note: "Dana Cup & beyond" },
      { label: "Talent Scout", href: "/services/talent-scout", note: "Identification days" },
    ],
  },
  {
    title: "Wellbeing",
    links: [
      { label: "Sports for Mental Health", href: "/mental-health", note: "B.U.S.T. model" },
      { label: "Child Safeguarding", href: "/safeguarding", note: "Our standards" },
    ],
  },
  {
    title: "Build & Partner",
    links: [
      { label: "Aurium Arena", href: "/aurium-arena", note: "Sports infrastructure" },
      { label: "Apparel & Kits", href: "/services/apparel", note: "Team kits" },
      { label: "Partners", href: "/partners", note: "Schools & sponsors" },
      { label: "Become a Trainer", href: "/become-a-trainer", note: "Join our coaches" },
    ],
  },
];

// Top-level links shown beside the mega menu trigger.
export const primaryLinks: NavLink[] = [
  { label: "Camps", href: "/camps" },
  { label: "Tournaments", href: "/tournaments" },
  { label: "Mental Health", href: "/mental-health" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
