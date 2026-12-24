"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import AdminModal from "@/components/admin/AdminModal";
import AdminWrapper from "@/components/admin/AdminWrapper";
import MapConnectionForm from "@/components/admin/forms/MapConnectionForm";
import { addMapConnection, getMapConnections } from "@/lib/supabase/actions/media";
import { Section } from "@/components/ui/primitives";
import WherePoster from "./WherePoster";
import { buildAtlas, type Connection, type Place } from "./where-places";
import "./where.css";

const WhereGlobe = dynamic(() => import("./WhereGlobe"), { ssr: false });

/** Longer groups start at this many places, so every part of the world shows at once. */
const PREVIEW = 6;

export default function WhereWeComeFrom() {
  // null until the first answer arrives.
  const [connections, setConnections] = useState<Connection[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [near, setNear] = useState(false);
  const [flat, setFlat] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const orb = useRef<SVGSVGElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  const fetchConnections = useCallback(async () => {
    const data = await getMapConnections();
    setConnections(data as unknown as Connection[]);
  }, []);

  useEffect(() => {
    let live = true;
    getMapConnections().then(
      (data) => live && setConnections(data as unknown as Connection[]),
      () => live && setConnections([]),
    );
    return () => {
      live = false;
    };
  }, []);

  // The globe is a heavy download, so it starts when the section is a screen away.
  useEffect(() => {
    if (!stage.current) return;
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    approach.observe(stage.current);
    return () => approach.disconnect();
  }, []);

  const handleAdd = () => {
    setFormData({
      start: { lat: 0, lng: 0, country: "" },
      end: { lat: 42.2808, lng: -83.743, country: "Ann Arbor, MI, USA" }, // Default end to Ann Arbor
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await addMapConnection(formData.start, formData.end);
      await fetchConnections();
      setIsModalOpen(false);
    } catch {
      alert("Error saving map connection");
    } finally {
      setIsSaving(false);
    }
  };

  const atlas = useMemo(() => buildAtlas(connections ?? []), [connections]);
  const chosen = atlas.places.find((place) => place.label === selected);
  const count = atlas.places.length;
  const folds = atlas.groups.some((group) => group.places.length > PREVIEW);
  /** A folded group still lists the choice and whatever it is connected to. */
  const isListed = (place: Place, i: number) =>
    full ||
    i < PREVIEW ||
    place.label === selected ||
    Boolean(chosen?.linked.includes(place.label));
  const onUnavailable = useCallback(() => setFlat(true), []);

  const readout = (
    <div className="where-readout">
      <div aria-live="polite">
        {chosen ? (
          <>
            <p className="where-chosen">{chosen.label}</p>
            <p className="ui-caption">Connected to {chosen.linked.join("; ")}</p>
          </>
        ) : (
          <p className="ui-caption">
            {flat
              ? "Choose a place to see its connections."
              : "Choose a place to see its connections, or drag to turn the globe."}
          </p>
        )}
      </div>
      {chosen && (
        <button
          type="button"
          className="where-clear"
          aria-label="Clear the chosen place"
          onClick={() => setSelected(null)}
        >
          <X size={20} strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </div>
  );

  return (
    <Section
      labelledBy="where-title"
      ground="deep"
      className="where"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected && !isModalOpen) setSelected(null);
      }}
    >
      <div className="ui-wrap where-layout" data-flat={flat || undefined}>
        <div className="where-head">
          <AdminWrapper onEdit={handleAdd} label="Add" variant="add" position="header">
            <h2 id="where-title" className="ui-heading">
              Where We Come From
            </h2>
          </AdminWrapper>
        </div>

        <div ref={stage} className="where-stage">
          {!flat && (
            <>
              <div ref={view} className="where-view">
                <WherePoster ref={orb} />
              </div>
              {near && (
                <WhereGlobe
                  atlas={atlas}
                  selected={selected}
                  hovered={hovered}
                  orb={orb}
                  view={view}
                  onSelect={setSelected}
                  onHover={setHovered}
                  onUnavailable={onUnavailable}
                />
              )}
            </>
          )}
          {count > 0 && readout}
        </div>

        <div className="where-list" aria-busy={connections === null}>
          <h3 className="ui-subheading">All Member Locations</h3>

          {connections === null ? (
            <div className="where-loading" role="status">
              <span className="sr-only">Loading locations</span>
            </div>
          ) : count === 0 ? (
            <p className="ui-body where-empty">No locations to show right now.</p>
          ) : (
            <>
              <ul id="where-places" className="where-groups">
                {atlas.groups.map((group, g) => (
                  <li key={group.name} data-wide={group.places.length > 2 || undefined}>
                    <span id={`where-group-${g}`} className="where-group">
                      {group.name}
                    </span>
                    <ul aria-labelledby={`where-group-${g}`}>
                      {group.places.filter(isListed).map((place) => (
                        <li key={place.label}>
                          <button
                            type="button"
                            aria-label={place.label}
                            aria-pressed={place.label === selected}
                            data-linked={chosen?.linked.includes(place.label) || undefined}
                            onClick={() =>
                              setSelected(place.label === selected ? null : place.label)
                            }
                            onPointerEnter={(event) =>
                              event.pointerType === "mouse" && setHovered(place.label)
                            }
                            onPointerLeave={() => setHovered(null)}
                            onFocus={(event) =>
                              event.target.matches(":focus-visible") && setHovered(place.label)
                            }
                            onBlur={() => setHovered(null)}
                          >
                            {place.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <div className="where-foot">
                {folds && (
                  <button
                    type="button"
                    className="ui-button where-toggle"
                    aria-expanded={full}
                    aria-controls="where-places"
                    onClick={() => setFull(!full)}
                  >
                    View Full List ({count} Locations)
                    <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
                  </button>
                )}
                <p className="ui-caption">
                  {count} unique {count === 1 ? "location" : "locations"}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Map Connection"
        onSave={handleSave}
        isSaving={isSaving}
      >
        <MapConnectionForm initialData={formData} onChange={setFormData} />
      </AdminModal>
    </Section>
  );
}
