"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProjectImage } from "@/types/project";

const KIND_LABEL: Record<ProjectImage["kind"], string> = {
  photo: "Photo",
  schematic: "Schematic",
  diagram: "Diagram",
  flowchart: "Flowchart",
  simulation: "Simulation",
  screenshot: "Screenshot",
};

/**
 * Thumbnails that open in a modal viewer. The viewer is a native <dialog>, so
 * focus is trapped, Escape closes it and focus returns to the thumbnail; the
 * arrow keys step through the images.
 */
export function Gallery({ images, title }: { images: ProjectImage[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const count = images.length;

  function open(i: number, opener: HTMLElement) {
    openerRef.current = opener;
    setIndex(i);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (index !== null && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }
  }, [index]);

  useEffect(
    () => () => {
      document.body.style.overflow = "";
    },
    [],
  );

  function close() {
    dialogRef.current?.close();
  }

  function onClosed() {
    document.body.style.overflow = "";
    setIndex(null);
    openerRef.current?.focus();
  }

  function step(delta: number) {
    setIndex((i) => (i === null ? i : (i + delta + count) % count));
  }

  const current = index === null ? null : images[index];

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2">
        {images.map((img, i) => (
          <li key={img.src}>
            <figure className="card h-full overflow-hidden">
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                className="group relative block w-full cursor-zoom-in overflow-hidden bg-paper-2"
                aria-label={`Enlarge image ${i + 1} of ${count}: ${img.caption ?? img.alt}`}
                aria-haspopup="dialog"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                />
                <span className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1 text-[0.75rem] font-medium shadow-sm">
                  <Maximize2 size={12} aria-hidden="true" /> Enlarge
                </span>
              </button>
              <figcaption className="px-4 py-3 text-[0.92rem]">
                <span className="label mr-2 text-link">{KIND_LABEL[img.kind]}</span>
                {img.caption}
                {img.credit ? <span className="block text-ink-3">Source: {img.credit}</span> : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${title} images`}
        onClose={onClosed}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          }
        }}
        className="m-auto h-[min(92dvh,60rem)] w-[min(96vw,80rem)] max-w-none overflow-hidden rounded-2xl bg-paper p-0 text-ink backdrop:bg-ink/70"
      >
        {current ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-line-soft px-4 py-3">
              <p className="label">
                <span className="text-link">{KIND_LABEL[current.kind]}</span> · {(index ?? 0) + 1} of {count}
              </p>
              <button type="button" onClick={close} className="grid size-10 place-items-center rounded-lg hover:bg-paper-2" aria-label="Close image viewer">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="relative min-h-0 flex-1 overflow-auto bg-paper-2 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- full-size original, deliberately not resized */}
              <img
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                className="mx-auto h-full max-h-full w-auto max-w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-line-soft px-4 py-3">
              <p className="min-w-0 text-[0.92rem]">
                {current.caption}
                {current.credit ? <span className="text-ink-3"> · Source: {current.credit}</span> : null}
              </p>
              {count > 1 ? (
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => step(-1)} className="btn btn-ghost !min-h-10 !px-3" aria-label="Previous image">
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => step(1)} className="btn btn-ghost !min-h-10 !px-3" aria-label="Next image">
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
