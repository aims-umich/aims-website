import { Book, Download, FileText } from "lucide-react";
import type { CSSProperties } from "react";
import { More } from "@/components/ui/parts";
import { ButtonLink, GlyphLink } from "@/components/ui/primitives";
import Art from "./Art";
import { type Dataset, filesOf, sizeAt } from "./resources";

/**
 * Datasets as rows of a table, to compare before downloading. The size is also
 * marked on a scale, since the smallest is a few KB and the largest over a GB. The
 * column names are drawn once on wide screens; every row holds its own as well.
 */
export default function DatasetTable({
  datasets,
  labelledBy,
  level = 3,
}: {
  datasets: Dataset[];
  labelledBy: string;
  level?: 3 | 4;
}) {
  const Heading = `h${level}` as const;
  return (
    <div className="software-datasets">
      <div className="software-columns" aria-hidden>
        <span>Dataset</span>
        <div>
          {/* Over the two ticks of the scale. */}
          <span className="software-scale">
            <span>Size</span>
            <span>1 MB</span>
            <span>1 GB</span>
          </span>
          <span>Category, year</span>
        </div>
        <span>Files</span>
      </div>
      <ul aria-labelledby={labelledBy}>
        {datasets.map((item) => {
          const at = sizeAt(item.size);
          return (
            <li key={item.id}>
              <div className="software-dataset-art">
                <Art
                  id={item.id}
                  src={item.imageUrl}
                  alt=""
                  sizes="(min-width: 720px) 220px, 40vw"
                />
              </div>
              <Heading className="ui-row-title">{item.title}</Heading>
              <div className="software-dataset-text">
                <p>{item.description}</p>
                {"disclosure" in item && item.disclosure && (
                  <p>
                    <strong>Disclosure: </strong>
                    {item.disclosure}{" "}
                    {item.disclosureUrl && (
                      <a href={item.disclosureUrl} target="_blank" rel="noopener noreferrer">
                        {item.disclosureUrl}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    )}
                  </p>
                )}
                <More label="Learn More" about={`about ${item.title}`}>
                  {item.longDescription}
                </More>
              </div>
              <dl>
                <div>
                  <dt>Size</dt>
                  <dd>
                    {item.size}
                    {at !== null && (
                      <span
                        className="software-size"
                        style={{ "--at": at } as CSSProperties}
                        aria-hidden
                      />
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Category</dt>
                  <dd>{item.category}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{item.year}</dd>
                </div>
              </dl>
              <div className="software-files">
                <div className="software-downloads">
                  {filesOf(item).map(({ label, href }) => (
                    <ButtonLink key={label} small href={href} about={item.title}>
                      <Download size={17} strokeWidth={1.75} aria-hidden />
                      {label}
                    </ButtonLink>
                  ))}
                </div>
                <div className="software-reading">
                  {item.paperUrl && (
                    <GlyphLink
                      href={item.paperUrl}
                      icon={<FileText size={17} strokeWidth={1.75} aria-hidden />}
                      about={item.title}
                    >
                      Paper
                    </GlyphLink>
                  )}
                  {item.documentationUrl && (
                    <GlyphLink
                      href={item.documentationUrl}
                      icon={<Book size={17} strokeWidth={1.75} aria-hidden />}
                      about={item.title}
                    >
                      Docs
                    </GlyphLink>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
