import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design previews",
  robots: { index: false, follow: false },
};

const previews = [
  {
    href: "/design/core-map",
    name: "Reactor core map",
    summary:
      "Bright white ground and a fine blue lattice, like the core maps engineers read, with an interactive 3D reactor core.",
  },
  {
    href: "/design/atomic-poster",
    name: "Atomic-age poster",
    summary:
      "A mid-century science poster brought to life: large type and whole panels of maize and blue.",
  },
  {
    href: "/design/navy-cinematic",
    name: "Deep navy cinematic",
    summary:
      "The deep-tech startup look in Michigan colors: dark navy ground, maize accents, animated diagrams.",
  },
];

// Temporary index of the home page design directions. Removed once one is chosen.
export default function DesignPreviews() {
  return (
    <main className="min-h-screen bg-white px-6 py-24 text-blue-michigan">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight">Home page design previews</h1>
        <p className="mt-4 max-w-2xl text-lg text-blue-michigan/80">
          Three directions for the same content. Each preview covers the header, hero, About the
          Lab, affiliations, and Research Focus.
        </p>
        <ul className="mt-12 divide-y divide-blue-michigan/15 border-y border-blue-michigan/15">
          {previews.map((preview) => (
            <li key={preview.href}>
              <Link
                href={preview.href}
                className="group flex flex-col gap-1 py-6 outline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-michigan"
              >
                <span className="text-2xl font-semibold underline-offset-4 group-hover:underline">
                  {preview.name}
                </span>
                <span className="text-blue-michigan/80">{preview.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link href="/" className="underline underline-offset-4">
            Current home page
          </Link>
        </p>
      </div>
    </main>
  );
}
