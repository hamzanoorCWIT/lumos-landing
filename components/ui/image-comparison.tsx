"use client";

import Image from "next/image";
import { useState, type PointerEvent } from "react";
import { useSiteData } from "@/components/cms-provider";
import type { ImageAsset } from "@/lib/media";

type ComparisonAsset = { before: ImageAsset | null; after: ImageAsset | null };

export function ImageComparison({ asset, title }: {
  asset?: ImageAsset | ComparisonAsset | null;
  title: string;
}) {
  const { copy: uiCopy } = useSiteData();
  const [position, setPosition] = useState(50);

  function move(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPosition(Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100)));
  }

  function layer(side: "before" | "after") {
    const photo = asset && ("before" in asset ? asset[side] : asset);
    // The tag sits inside its own clipped layer, so it hides with its side as the handle moves.
    return photo ? (
      <>
        <Image
          src={photo.src}
          alt={`${title}: ${side}`}
          fill
          sizes="(max-width: 600px) 50vw, 33vw"
          draggable={false}
          className={asset && "before" in asset ? "comparison-photo" : `comparison-photo comparison-stacked-${side}`}
        />
        <span className={`comparison-tag comparison-tag-${side}`} aria-hidden="true">
          {side === "before" ? uiCopy.global_labels.before : uiCopy.global_labels.after}
        </span>
      </>
    ) : <span className="comparison-empty">{side === "before" ? uiCopy.global_labels.before : uiCopy.global_labels.after}</span>;
  }

  return (
    <div
      className="placeholder image-comparison"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.querySelector("input")?.focus({ preventScroll: true });
        move(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
      }}
    >
      <div className="comparison-layer comparison-after">{layer("after")}</div>
      <div className="comparison-layer comparison-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>{layer("before")}</div>
      <div className="comparison-divider" style={{ left: `${position}%` }} aria-hidden="true">
        <span className="comparison-handle"><i /><i /></span>
      </div>
      <input
        className="comparison-input"
        type="range"
        min="0"
        max="100"
        value={position}
        aria-label={`${title}: before and after comparison`}
        aria-valuetext={`${Math.round(position)}% before, ${Math.round(100 - position)}% after`}
        onChange={(event) => setPosition(Number(event.target.value))}
      />
    </div>
  );
}
