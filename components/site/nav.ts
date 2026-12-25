export type GroupId = "reactors" | "computing" | "controls" | "software";
export type AppId = "studio" | "dashboard";

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Culture", href: "/culture" },
  { label: "News", href: "/news" },
  { label: "Research", href: "/research" },
  { label: "Members", href: "/members" },
  { label: "Teaching", href: "/teaching" },
  { label: "Gallery", href: "/gallery" },
];

/** The groups in the lab's order, which every menu, tab row and filter keeps. */
export const researchLinks: { label: string; href: string; glyph?: GroupId }[] = [
  { label: "Directory", href: "/research" },
  { label: "Reactors", href: "/research/reactors", glyph: "reactors" },
  { label: "Computing", href: "/research/computing", glyph: "computing" },
  { label: "Controls", href: "/research/controls", glyph: "controls" },
  { label: "Software & Datasets", href: "/research/software-datasets", glyph: "software" },
];

/** Companion apps on their own domains. They open in a new tab. */
export const labApps: { id: AppId; label: string; detail: string; href: string }[] = [
  {
    id: "studio",
    label: "Studio",
    detail: "Image generator",
    href: "https://studio.aims-umich.com",
  },
  {
    id: "dashboard",
    label: "Dashboard",
    detail: "Sentiment analysis",
    href: "https://dashboard.aims-umich.com",
  },
];

export const contact = {
  email: "radaideh@umich.edu",
  github: "https://github.com/aims-umich",
  address: [
    "Mortimer E. Cooley, University of Michigan",
    "2355 Bonisteel Blvd",
    "Nuclear Engineering & Radiological Sciences",
    "Ann Arbor, MI 48109-2104, USA",
  ],
  affiliations: [
    {
      lead: "Research group in the",
      name: "Department of Nuclear Engineering & Radiological Sciences",
      href: "https://ners.engin.umich.edu/",
    },
    {
      lead: "Affiliated with the",
      name: "Department of Computer Science & Engineering",
      href: "https://cse.engin.umich.edu/",
    },
  ],
};

/** A link is current on its own page and on the pages below it. */
export const isCurrent = (href: string, pathname: string) =>
  pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

/** The editor of a member's page and the preview inside it: a window of their own. */
export const isTool = (pathname: string) => /^\/members\/[^/]+\/edit(\/|$)/.test(pathname);
