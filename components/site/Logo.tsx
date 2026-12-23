import Image from "next/image";

// Reversed cuts of public/logo_static.svg for dark grounds, made from its own
// paths. The wordmark leaves out the tagline and the network drawing, which are
// too fine to read at header size.
const cuts = {
  wordmark: { src: "/brand/aims-wordmark-reversed.svg", width: 649, height: 186 },
  lockup: { src: "/brand/aims-lockup-reversed.svg", width: 676, height: 330 },
};

export default function Logo({
  cut,
  alt = "AIMS",
  className,
}: {
  cut: keyof typeof cuts;
  /** Pass "" when the link around it already has a name. */
  alt?: string;
  className?: string;
}) {
  return (
    <Image
      {...cuts[cut]}
      alt={alt}
      className={className}
      unoptimized
      loading={cut === "wordmark" ? "eager" : "lazy"}
    />
  );
}
