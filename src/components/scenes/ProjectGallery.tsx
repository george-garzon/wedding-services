"use client";
import { useRef, useState, useEffect, ViewTransition } from "react";
import { ArrowLeft, ArrowRight, X } from "@/components/ui/ReferenceIcons";
export default function ProjectGallery({
  images,
  title,
  slug,
}: {
  images: string[];
  title: string;
  slug: string;
}) {
  const [active, setActive] = useState(0);
  useEffect(
    () => () => {
      document.body.style.overflow = "";
    },
    [],
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  function close() {
    dialog.current?.close();
    document.body.style.overflow = "";
    opener.current?.focus();
  }
  return (
    <>
      <div className="project-gallery">
        {images.map((image, i) => (
          <ViewTransition
            key={i}
            name={i === 0 ? `wedding-${slug}` : `detail-${slug}-${i}`}
            share="wedding-morph"
            default="none"
          >
            <button
              onClick={(e) => {
                opener.current = e.currentTarget;
                setActive(i);
                dialog.current?.showModal();
                document.body.style.overflow = "hidden";
              }}
              aria-label={`View ${title} image ${i + 1} full screen`}
            >
              <img
                src={`/images/${image}.webp`}
                alt={`${title}: ${image === "estate" ? "sunlit ceremony setting" : image === "garden" ? "garden ceremony" : image === "details" ? "bridal details" : "wedding portrait"}`}
                loading={i === 0 ? "eager" : "lazy"}
                width="1800"
                height="1200"
              />
            </button>
          </ViewTransition>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="gallery-dialog"
        data-cursor-tone="light"
        aria-label={title + " full-screen gallery"}
        onCancel={close}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setActive((a) => (a + 1) % images.length);
          if (e.key === "ArrowLeft")
            setActive((a) => (a - 1 + images.length) % images.length);
        }}
      >
        <button aria-label="Close gallery" onClick={close}>
          <X />
        </button>
        <img
          src={`/images/${images[active]}.webp`}
          alt={`${title}, photograph ${active + 1}`}
        />
        <div className="gallery-controls">
          <button
            aria-label="Previous image"
            onClick={() =>
              setActive((a) => (a - 1 + images.length) % images.length)
            }
          >
            <ArrowLeft />
          </button>
          <span aria-live="polite">
            {active + 1} / {images.length}
          </span>
          <button
            aria-label="Next image"
            onClick={() => setActive((a) => (a + 1) % images.length)}
          >
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
