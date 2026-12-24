import {
  type DatasetItem,
  datasetItems,
  type pyMAISEDatasetItem,
  pyMAISEItems,
  type SoftwareItem,
  softwareItems,
} from "@/data/software-datasets";

export type Tool = SoftwareItem;
/** The two dataset lists share one shape; the PyMAISE ones may come as two files. */
export type Dataset = DatasetItem | pyMAISEDatasetItem;

export type Kind = "all" | "software" | "datasets";
export type Category = "all" | SoftwareItem["category"];
export type Filters = { kind: Kind; category: Category; query: string };

export function select({ kind, category, query }: Filters) {
  const wanted = query.trim().toLowerCase();
  const fits = (item: Tool | Dataset) =>
    (category === "all" || item.category === category) &&
    [item.title, item.description, ...("technologies" in item ? item.technologies : [])].some(
      (text) => text.toLowerCase().includes(wanted),
    );
  const datasets = (list: Dataset[]) => (kind === "software" ? [] : list.filter(fits));
  return {
    tools: kind === "datasets" ? [] : softwareItems.filter(fits),
    datasets: datasets(datasetItems),
    pymaise: datasets(pyMAISEItems),
  };
}

/** The files of a dataset, each with the words for its button. */
export function filesOf(item: Dataset) {
  const files = [{ label: "Download", href: item.downloadUrl }];
  if ("inputDownloadUrl" in item) files.push({ label: "Download Input", href: item.inputDownloadUrl });
  if ("outputDownloadUrl" in item)
    files.push({ label: "Download Output", href: item.outputDownloadUrl });
  return files.filter((file): file is { label: string; href: string } => Boolean(file.href));
}

const UNITS = ["KB", "MB", "GB", "TB"];

/** Where a size such as "1.28 GB" falls between 1 KB (0) and 10 GB (1), by powers of ten. */
export function sizeAt(size: string) {
  const [, amount, unit] = size.match(/^([\d.]+)\s*([KMGT]B)$/i) ?? [];
  if (!amount) return null;
  const power = Math.log10(Number(amount)) + 3 * UNITS.indexOf(unit.toUpperCase());
  return Math.min(1, Math.max(0, power / 7));
}

/** The address to clone, or null when the link is not to one repository. */
export const cloneUrl = (href: string) =>
  /^https:\/\/github\.com\/[^/]+\/[^/]+$/.test(href) ? `${href}.git` : null;
