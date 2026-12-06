"use client";

import { useState } from "react";

const TONES = [
  "from-forest-soft to-paper-deep text-forest-deep",
  "from-clay-soft to-paper-deep text-clay",
  "from-gold-soft to-paper-deep text-gold",
  "from-paper-deep to-paper-card text-ink-soft",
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
      ? "h-16 w-16 text-xl",
      : size === "sm"
        ? "h-10 w-10 text-sm",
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
        "flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br font-display font-semibold tracking-[0.06em] ring-1 ring-line/80",
        tone,
      ].join(" ")}
    >
      {initials}
    </span>
  );
}
