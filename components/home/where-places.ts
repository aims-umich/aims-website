// Turns the stored connections into the places, links and list groups that the
// "Where We Come From" section shows, and holds the sphere math they share.

export type Vec3 = [number, number, number];

type Location = { lat: number; lng: number; country: string };

/** A row from getMapConnections(). `country` is a place label, such as "Ann Arbor, MI, USA". */
export type Connection = { id: string; start: Location; end: Location };

export type Place = {
  /** The stored label, which also identifies the place. */
  label: string;
  /** The label without its last part, and the last part: "Ann Arbor, MI" and "USA". */
  name: string;
  group: string;
  lat: number;
  lng: number;
  at: Vec3;
  /** Labels of the places it is connected to, sorted. */
  linked: string[];
};

export type Link = { from: Place; to: Place };

export type Atlas = {
  places: Place[];
  links: Link[];
  /** Places by the last part of their label, largest group first. */
  groups: { name: string; places: Place[] }[];
};

const RAD = Math.PI / 180;

/** Unit vector for a point on the globe: +y is north, +z is 0 degrees longitude. */
export const toVec3 = (lat: number, lng: number): Vec3 => [
  Math.cos(lat * RAD) * Math.sin(lng * RAD),
  Math.sin(lat * RAD),
  Math.cos(lat * RAD) * Math.cos(lng * RAD),
];

export const toLatLng = ([x, y, z]: Vec3) => ({
  lat: Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y, z)))) / RAD,
  lng: Math.atan2(x, z) / RAD,
});

export const angleBetween = (a: Vec3, b: Vec3) =>
  Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));

function splitLabel(label: string) {
  const cut = label.lastIndexOf(",");
  return cut < 0
    ? { name: label, group: label }
    : { name: label.slice(0, cut).trim(), group: label.slice(cut + 1).trim() };
}

export function buildAtlas(connections: Connection[]): Atlas {
  const places = new Map<string, Place>();
  const placeFor = ({ lat, lng, country }: Location) => {
    const label = country.trim();
    let place = places.get(label);
    if (!place) {
      place = { label, ...splitLabel(label), lat, lng, at: toVec3(lat, lng), linked: [] };
      places.set(label, place);
    }
    return place;
  };

  const links: Link[] = [];
  for (const { start, end } of connections) {
    if (!start || !end) continue;
    const from = placeFor(start);
    const to = placeFor(end);
    if (from === to || from.linked.includes(to.label)) continue;
    from.linked.push(to.label);
    to.linked.push(from.label);
    links.push({ from, to });
  }

  // In one language, because the server and the browser both sort and have to agree.
  const sorted = [...places.values()].sort((a, b) => a.label.localeCompare(b.label, "en"));
  const groups = new Map<string, Place[]>();
  for (const place of sorted) {
    place.linked.sort((a, b) => a.localeCompare(b, "en"));
    groups.set(place.group, [...(groups.get(place.group) ?? []), place]);
  }
  return {
    places: sorted,
    links,
    groups: [...groups]
      .map(([name, members]) => ({ name, places: members }))
      .sort((a, b) => b.places.length - a.places.length || a.name.localeCompare(b.name, "en")),
  };
}

/** Center and angular radius of a small circle on the globe that holds every point. */
export function enclose(points: Vec3[]): { center: Vec3; radius: number } {
  const unit = (v: Vec3): Vec3 => {
    const length = Math.hypot(...v) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  };
  let center = unit(
    points.reduce<Vec3>((sum, p) => [sum[0] + p[0], sum[1] + p[1], sum[2] + p[2]], [0, 0, 1e-6]),
  );
  const farthest = () =>
    points.reduce((far, p) => (angleBetween(center, p) > angleBetween(center, far) ? p : far));
  // Badoiu-Clarkson: keep stepping toward the farthest point, by less each time.
  for (let i = 1; i <= 60; i++) {
    const far = farthest();
    const step = 1 / (i + 1);
    center = unit([
      center[0] + (far[0] - center[0]) * step,
      center[1] + (far[1] - center[1]) * step,
      center[2] + (far[2] - center[2]) * step,
    ]);
  }
  return { center, radius: angleBetween(center, farthest()) };
}
