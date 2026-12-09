'use client';

import { useState } from 'react';

interface ProductGalleryProps {
  images: { url: string; alt: string }[];
  title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);

  if (images.length === 0) {
    return (
      <div className="aspect-[3/4] bg-stone-light">
        <div className="flex h-full w-full items-center justify-center">
          <span className="font-display text-lg text-ink/30">HARFIRIKA</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Main image */}
      <div
        className="relative aspect-[3/4] overflow-hidden bg-stone-light cursor-zoom-in"
        onClick={() => setZoom(true)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active].url}
          alt={images[active].alt}
          className="h-full w-full object-cover transition-transform duration-700"
          loading="eager"
        />
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative h-20 w-16 overflow-hidden border-2 transition-colors ${
                active === i ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
              aria-label={`View image ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {/* Zoom modal */}
      {zoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4"
          onClick={() => setZoom(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} enlarged view`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[active].url}
            alt={images[active].alt}
            className="max-h-full max-w-full object-contain"
          />
          <button
            className="absolute right-5 top-5 text-bone/70 hover:text-bone"
            aria-label="Close zoom"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
