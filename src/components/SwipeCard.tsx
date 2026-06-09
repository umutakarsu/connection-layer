"use client";

import { useRef, useState } from "react";

export type CardData = {
  id: number;
  userId?: string;
  avatarUrl?: string;
  type: "Startup" | "Co-founder" | "Researcher" | "Student";
  name: string;
  tagline: string;
  location: string;
  tags: string[];
  lookingFor: string;
  meta: { label: string; value: string }[];
  contact?: { email?: string; linkedin?: string };
};

interface SwipeCardProps {
  card: CardData;
  onPass: () => void;
  onConnect: () => void;
  onCardClick?: () => void;
}

export default function SwipeCard({ card, onPass, onConnect, onCardClick }: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [didDrag, setDidDrag] = useState(false);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);

  const rotation = dragX * 0.04;
  const passOpacity = Math.min(Math.max(-dragX / 100, 0), 1);
  const connectOpacity = Math.min(Math.max(dragX / 100, 0), 1);
  const THRESHOLD = 90;

  function onPointerDown(e: React.PointerEvent) {
    if (exiting) return;
    cardRef.current?.setPointerCapture(e.pointerId);
    setDragging(true);
    setStartX(e.clientX);
    setDidDrag(false);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging || exiting) return;
    const dx = e.clientX - startX;
    setDragX(dx);
    if (Math.abs(dx) > 8) setDidDrag(true);
  }

  function onPointerUp() {
    if (!dragging || exiting) return;
    setDragging(false);
    if (!didDrag) {
      setDragX(0);
      onCardClick?.();
      return;
    }
    if (dragX < -THRESHOLD) {
      setExiting("left");
      setDragX(-400);
      setTimeout(() => onPass(), 250);
    } else if (dragX > THRESHOLD) {
      setExiting("right");
      setDragX(400);
      setTimeout(() => onConnect(), 250);
    } else {
      setDragX(0);
    }
    setDidDrag(false);
  }

  const initials = card.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative w-full h-full select-none overflow-hidden" style={{ touchAction: "pan-y" }}>
      {/* Stack depth cards behind */}
      <div className="absolute top-2 left-3 right-3 bottom-1 bg-white/[0.02] border border-white/[0.05] rounded-[28px]" />
      <div className="absolute top-1 left-1.5 right-1.5 bottom-0.5 bg-white/[0.04] border border-white/[0.07] rounded-[28px]" />

      {/* Main card */}
      <div
        ref={cardRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative rounded-[28px] overflow-hidden cursor-grab active:cursor-grabbing"
        style={{
          height: "100%",
          transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
          transformOrigin: "center 80%",
          transition: dragging ? "none" : "transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
          opacity: exiting ? 0.6 : 1,
          willChange: "transform",
        }}
      >
        {/* Photo / fallback */}
        {card.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.avatarUrl}
            alt={card.name}
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
            <div className="w-28 h-28 rounded-full bg-white/[0.08] border border-white/15 flex items-center justify-center text-5xl font-bold text-white/30 tracking-tight">
              {initials}
            </div>
          </div>
        )}

        {/* Gradient overlays for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent h-24" />

        {/* NOPE stamp (swipe left) */}
        <div
          className="absolute top-16 right-6 z-20 pointer-events-none"
          style={{
            opacity: passOpacity,
            transform: `rotate(12deg) scale(${0.8 + passOpacity * 0.2})`,
          }}
        >
          <div className="border-[3px] border-red-500 rounded-lg px-4 py-1.5">
            <span className="text-red-500 text-3xl font-black tracking-wider">NOPE</span>
          </div>
        </div>

        {/* LIKE stamp (swipe right) */}
        <div
          className="absolute top-16 left-6 z-20 pointer-events-none"
          style={{
            opacity: connectOpacity,
            transform: `rotate(-12deg) scale(${0.8 + connectOpacity * 0.2})`,
          }}
        >
          <div className="border-[3px] border-emerald-400 rounded-lg px-4 py-1.5">
            <span className="text-emerald-400 text-3xl font-black tracking-wider">LIKE</span>
          </div>
        </div>

        {/* Type badge top-left */}
        <div className="absolute top-4 left-4 z-10">
          <span className="text-[10px] tracking-[0.2em] uppercase text-white/90 bg-black/50 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5">
            {card.type}
          </span>
        </div>

        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 px-5 pb-5 z-10">
          {/* Name + location */}
          <div className="flex items-end gap-2 mb-1">
            <h2 className="text-[28px] font-bold tracking-tight leading-none text-white">
              {card.name}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 mb-3">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white/50">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span className="text-sm text-white/50">{card.location}</span>
          </div>

          {/* Tagline */}
          <p className="text-[15px] text-white/80 leading-relaxed mb-4 line-clamp-2">
            {card.tagline}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {card.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="text-[11px] text-white/90 bg-white/[0.12] backdrop-blur-sm rounded-full px-3 py-1"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Hinge-style prompt card */}
          <div className="bg-white/[0.08] backdrop-blur-md border border-white/[0.12] rounded-2xl px-4 py-3">
            <p className="text-[10px] tracking-[0.15em] uppercase text-white/40 mb-1">
              Looking for
            </p>
            <p className="text-[14px] font-medium text-white/90 leading-snug">
              {card.lookingFor}
            </p>
          </div>

          {/* Meta pills */}
          {card.meta.length > 0 && (
            <div className="flex gap-3 mt-3">
              {card.meta.slice(0, 3).map(({ label, value }) => (
                <div key={label} className="flex flex-col">
                  <span className="text-[9px] tracking-[0.15em] uppercase text-white/30">{label}</span>
                  <span className="text-[13px] font-medium text-white/80">{value}</span>
                </div>
              ))}
            </div>
          )}

          <p className="text-center text-[9px] tracking-[0.12em] uppercase text-white/20 mt-3">
            tap for full profile
          </p>
        </div>
      </div>
    </div>
  );
}
