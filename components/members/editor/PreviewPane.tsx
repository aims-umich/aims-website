"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { ViewSwitch } from "@/components/ui/Choices";
import type { OwnProfile } from "@/lib/supabase/rules";
import { type DraftMessage, readPreviewMessage, type Section } from "./messages";

type Width = "desktop" | "phone";

/** The windows in which the page is shown. It is scaled down when there is less room. */
const DESKTOP = 1280;
const PHONE = { width: 390, height: 844 };
/** Space around the phone. */
const MARGIN = 24;

/** Below this the editor and the preview take turns, and the preview is as wide as the screen. */
const isOnePane = () => window.matchMedia("(max-width: 899.98px)").matches;

function frameFor(width: Width, box: { width: number; height: number }) {
  if (isOnePane()) return { ...box, scale: 1 };
  if (width === "phone") {
    const scale = Math.min(1, (box.height - 2 * MARGIN) / PHONE.height);
    return { ...PHONE, scale };
  }
  const scale = Math.min(1, box.width / DESKTOP);
  return { width: box.width / scale, height: box.height / scale, scale };
}

/**
 * The real page in an iframe, because its layout follows the width of its window. It gets
 * the draft in a message after every change, and says which part of it was pressed.
 */
export default function PreviewPane({
  src,
  profile,
  section,
  onEdit,
}: {
  src: string;
  profile: OwnProfile;
  section: Section | null;
  onEdit: (section: Section) => void;
}) {
  const [width, setWidth] = useState<Width>("desktop");
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  const latest = useRef({ profile, section, onEdit });
  const send = () => {
    const { profile, section } = latest.current;
    const message: DraftMessage = { type: "aims-draft", profile, section };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  };

  useEffect(() => {
    latest.current = { profile, section, onEdit };
    send();
  }, [profile, section, onEdit]);

  useEffect(() => {
    const listen = ({ origin, source, data }: MessageEvent) => {
      if (origin !== window.location.origin || source !== frame.current?.contentWindow) return;
      const message = readPreviewMessage(data);
      if (message?.type === "aims-ready") send();
      if (message?.type === "aims-edit") latest.current.onEdit(message.section);
    };
    window.addEventListener("message", listen);
    // It may have been ready before this listened.
    send();
    return () => window.removeEventListener("message", listen);
  }, []);

  useEffect(() => {
    if (!stage.current) return;
    const resize = new ResizeObserver(([{ contentRect }]) =>
      setBox({ width: contentRect.width, height: contentRect.height }),
    );
    resize.observe(stage.current);
    return () => resize.disconnect();
  }, []);

  const size = box && frameFor(width, box);
  return (
    <section className="editor-preview" aria-label="Preview">
      <div className="editor-preview-bar">
        <p>Your page as visitors will see it</p>
        <ViewSwitch
          label="Width of the preview"
          options={[
            { value: "desktop", label: "Desktop", icon: <Monitor size={17} strokeWidth={1.75} aria-hidden /> },
            { value: "phone", label: "Phone", icon: <Smartphone size={17} strokeWidth={1.75} aria-hidden /> },
          ]}
          value={width}
          onChange={setWidth}
        />
      </div>
      <div ref={stage} className="editor-stage" data-width={width}>
        <div
          style={
            size
              ? ({
                  width: size.width * size.scale,
                  height: size.height * size.scale,
                  "--scale": size.scale,
                } as CSSProperties)
              : undefined
          }
        >
          <iframe
            ref={frame}
            src={src}
            title="Preview of your page"
            style={size ? { width: size.width, height: size.height } : undefined}
          />
        </div>
      </div>
    </section>
  );
}
