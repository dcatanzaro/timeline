"use client";

import { useState, useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { getImageAsset } from "@/lib/images";

interface ImageLightboxProps {
  images: string[];
  currentIndex: number;
  title: string;
  onClose: () => void;
}

export default function ImageLightbox({ images, currentIndex, title, onClose }: ImageLightboxProps) {
  const [index, setIndex] = useState(currentIndex);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | undefined>(undefined);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  const previous = () => setIndex((value) => (value - 1 + images.length) % images.length);
  const next = () => setIndex((value) => (value + 1) % images.length);
  const buttonClass = "absolute z-10 flex items-center justify-center w-12 h-12 rounded-full bg-slate-800 text-white hover:bg-slate-700 transition-colors";

  // Only mounted after a user opens the gallery, never during server rendering.
  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 w-screen h-dvh max-w-none max-h-none bg-black/95 text-white border-0 p-0 backdrop:bg-black/80"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
        if (event.key === "ArrowRight") { event.preventDefault(); next(); }
      }}
      onTouchStart={(event) => {
        if (event.touches.length === 1) touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        else touch.current = undefined;
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = undefined;
        if (!start || !event.changedTouches.length) return;
        const end = event.changedTouches[0];
        const dx = start.x - end.clientX;
        const dy = start.y - end.clientY;
        if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
        if (dx > 0) next(); else previous();
      }}
      onTouchCancel={() => { touch.current = undefined; }}
    >
      <h2 id={titleId} className="sr-only">Galería: {title}</h2>
      <button ref={closeRef} type="button" aria-label="Cerrar galería" className={`${buttonClass} top-4 right-4`} onClick={onClose}>
        <span aria-hidden="true" className="text-3xl">×</span>
      </button>
      {images.length > 1 && (
        <>
          <button type="button" aria-label="Imagen anterior" className={`${buttonClass} left-4 top-1/2 -translate-y-1/2`} onClick={previous}>
            <span aria-hidden="true" className="text-3xl">‹</span>
          </button>
          <button type="button" aria-label="Imagen siguiente" className={`${buttonClass} right-4 top-1/2 -translate-y-1/2`} onClick={next}>
            <span aria-hidden="true" className="text-3xl">›</span>
          </button>
        </>
      )}
      <Image
        {...getImageAsset(images[index])}
        alt={`${title} — imagen ${index + 1}`}
        sizes="95vw"
        loading="eager"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-auto h-auto max-w-[95vw] max-h-[85dvh] object-contain"
      />
      <p aria-live="polite" aria-atomic="true" className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm">
        {index + 1} / {images.length}
      </p>
    </dialog>,
    document.body,
  );
}
