"use client";

import { Book, Check, Copy, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa6";
import { GroupGlyph } from "@/components/site/Glyphs";
import { More, Tags } from "@/components/ui/parts";
import { ButtonLink } from "@/components/ui/primitives";
import Art from "./Art";
import { cloneUrl, type Tool } from "./resources";

/** Tools to install: what each one is, the command that fetches it, and its links. */
export default function ToolList({ tools }: { tools: Tool[] }) {
  return (
    <ul className="software-tools">
      {tools.map((tool) => {
        const clone = cloneUrl(tool.githubUrl);
        return (
          <li key={tool.id}>
            <Art
              id={tool.id}
              src={tool.screenshotUrl}
              alt={`${tool.title} logo`}
              sizes="(min-width: 900px) 48vw, 100vw"
            />
            <p className="software-tool-facts">
              <GroupGlyph id={tool.category} width={18} height={18} />
              <span>{tool.category}</span>
              <span>{tool.year}</span>
            </p>
            <h3 className="ui-subheading">{tool.title}</h3>
            <div className="software-tool-text">
              <p>{tool.description}</p>
              <Tags items={tool.technologies} label="Technologies" />
            </div>
            <div className="software-tool-get">
              {clone && <CloneCommand url={clone} />}
              <div className="software-links">
                <ButtonLink small href={tool.githubUrl} about={tool.title}>
                  <FaGithub size={17} aria-hidden />
                  GitHub
                </ButtonLink>
                {tool.paperUrl && (
                  <ButtonLink small href={tool.paperUrl} about={tool.title}>
                    <FileText size={17} strokeWidth={1.75} aria-hidden />
                    Paper
                  </ButtonLink>
                )}
                {tool.documentationUrl && (
                  <ButtonLink small href={tool.documentationUrl} about={tool.title}>
                    <Book size={17} strokeWidth={1.75} aria-hidden />
                    Docs
                  </ButtonLink>
                )}
              </div>
              <More label="Learn More" about={`about ${tool.title}`}>
                {tool.longDescription}
              </More>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function CloneCommand({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const command = `git clone ${url}`;

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="software-clone">
      <code>
        <span>git clone</span> {url}
      </code>
      <button
        type="button"
        aria-label={`Copy "${command}"`}
        onClick={() => {
          // Refused without permission; the command can still be selected by hand.
          navigator.clipboard?.writeText(command).then(
            () => setCopied(true),
            () => {},
          );
        }}
      >
        {copied ? (
          <Check size={17} strokeWidth={2} aria-hidden />
        ) : (
          <Copy size={17} strokeWidth={1.75} aria-hidden />
        )}
        <span role="status">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
