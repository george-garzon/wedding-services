"use client";

import Image from "next/image";

/** Decorative envelope layers are served locally so animation never waits on a CDN. */
export default function EnvelopeArtwork({
  src,
  className,
  width = 840,
  height = 600,
}: {
  src: string;
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <Image
      src={src}
      alt=""
      width={width}
      height={height}
      className={className}
      sizes="(max-width: 700px) 90vw, 640px"
      loading="eager"
      unoptimized
      draggable={false}
    />
  );
}
