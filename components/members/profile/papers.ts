import type { DossierPaper } from "../dossier";

type Ranked = Pick<DossierPaper, "year" | "image_url" | "people">;

/**
 * The newest papers to show at the head of a profile, and all the others in the order they
 * came. Of one year, those with a figure come first, and those this member led before them.
 */
export function leadPapers<Paper extends Ranked>(papers: readonly Paper[], slug: string, most: number) {
  const weight = ({ image_url, people }: Paper) =>
    (image_url ? 2 : 0) + (people[0]?.slug === slug ? 1 : 0);
  const shown = [...papers]
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || weight(b) - weight(a))
    .slice(0, most);
  return { shown, others: papers.filter((paper) => !shown.includes(paper)) };
}
