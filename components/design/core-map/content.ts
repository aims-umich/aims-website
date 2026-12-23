/** Locked copy and links for the preview. Text here is verbatim from the current site. */

export const RESEARCH_MENU = [
  { label: "Directory", href: "/research" },
  { label: "Reactors", href: "/research/reactors" },
  { label: "Controls", href: "/research/controls" },
  { label: "Computing", href: "/research/computing" },
  { label: "Software & Datasets", href: "/research/software-datasets" },
];

export const NAV_BEFORE = [
  { label: "Home", href: "/" },
  { label: "Culture", href: "/culture" },
  { label: "News", href: "/news" },
];

export const NAV_AFTER = [
  { label: "Members", href: "/members" },
  { label: "Teaching", href: "/teaching" },
  { label: "Gallery", href: "/gallery" },
];

export const TOOLS = [
  {
    id: "studio" as const,
    label: "Studio",
    name: "NuclearDiffusion Studio",
    href: "https://studio.aims-umich.com",
  },
  {
    id: "dashboard" as const,
    label: "Dashboard",
    name: "Nuclear Sentiment Analysis",
    href: "https://dashboard.aims-umich.com",
  },
];

export const DEPARTMENTS = [
  {
    href: "https://ners.engin.umich.edu/",
    src: "/homepage/departments/ners-icon.png",
    width: 2576,
    height: 425,
    alt: "Nuclear Engineering & Radiological Sciences",
  },
  {
    href: "https://cse.engin.umich.edu/",
    src: "/homepage/departments/cse-icon.png",
    width: 1640,
    height: 326,
    alt: "Computer Science & Engineering",
  },
];

export const GROUPS = [
  {
    id: "reactors" as const,
    title: "Reactors",
    line: "We design nuclear reactors!",
    image: "/research-focus/Reactors-Home.png",
    alt: "Fuel-lattice figure: a round core of square fuel assemblies",
    href: "/research/reactors",
  },
  {
    id: "computing" as const,
    title: "Computing",
    line: "We design algorithms!",
    image: "/research-focus/Computing-Homepage.jpg",
    alt: "Illustration of a glowing blue phoenix",
    href: "/research/computing",
  },
  {
    id: "controls" as const,
    title: "Controls",
    line: "We control!",
    image: "/research-focus/Controls-Homepage.jpg",
    alt: "Diagram of an agent acting on an environment and receiving state and reward",
    href: "/research/controls",
  },
  {
    id: "software" as const,
    title: "Software and Datasets",
    line: "We code!",
    image: "/research-focus/Software-Homepage.jpg",
    alt: "Illustration of a glowing network of points and lines",
    href: "/research/software-datasets",
  },
];
export type GroupId = (typeof GROUPS)[number]["id"];
