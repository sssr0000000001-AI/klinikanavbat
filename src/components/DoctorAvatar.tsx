"use client";

import { useState } from "react";

const TONES = [
  "bg-forest-soft text-forest-deep",
  "bg-clay-soft text-clay",
  "bg-gold-soft text-gold",
  "bg-paper-deep text-ink-soft",
];

export function DoctorAvatar({
  doctor,
  size = "md",
}: {
  doctor: { id: string; name: string; photo?: string | null };
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  const initials = doctor.name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const tone = TONES[
    [...doctor.id].reduce((acc, char) => acc + char.charCodeAt(0), 0) % TONES.length
  ];

  const dimensions =
    size === "lg"
      ? "h-16 w-16 text-xl"
      : size === "sm"
        ? "h-10 w-10 text-sm"
        : "h-14 w-14 text-base";

  if (doctor.photo && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={doctor.photo}
        alt={doctor.name}
        onError={() => setFailed(true)}
        className={[dimensions, "shrink-0 rounded-2xl object-cover ring-1 ring-line"].join(" ")}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={[
        dimensions,
        tone,
        "flex shrink-0 items-center justify-center rounded-2xl font-display font-semibold ring-1 ring-line",
      ].join(" ")}
    >
      {initials}
    </span>
  );
}
