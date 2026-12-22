"use client";

import React from "react";
import type { NumeralScript } from "@/lib/types";

interface ExoticNumeralProps {
  issueNumber: number;
  script?: NumeralScript;
  variant: "horizon" | "horizon-compact" | "ledger" | "chip";
  color?: string;
}

export function formatHexIssue(issueNumber: number): string {
  const clamped = Math.max(0, Math.min(255, issueNumber));
  return `0x${clamped.toString(16).toUpperCase().padStart(2, "0")}`;
}

/**
 * Pure Base-16 (Hexadecimal) 8-bit telemetry dot matrix:
 * Top row = high nibble (16^1), Bottom row = low nibble (16^0).
 * Encodes 0x00 .. 0xFF (0..255) with razor-sharp SVG geometry and zero font quirks.
 */
export function ExoticNumeral({
  issueNumber,
  variant,
  color = "currentColor",
}: ExoticNumeralProps) {
  const clamped = Math.max(0, Math.min(255, issueNumber));
  const hi = (clamped >> 4) & 0xf;
  const lo = clamped & 0xf;
  const hexLabel = formatHexIssue(clamped);

  const r =
    variant === "horizon"
      ? 12
      : variant === "horizon-compact"
      ? 9
      : variant === "ledger"
      ? 3.4
      : 2;
  const step =
    variant === "horizon"
      ? 38
      : variant === "horizon-compact"
      ? 29
      : variant === "ledger"
      ? 10.5
      : 6.2;

  const strokeW =
    variant === "chip" ? 0.9 : variant === "ledger" ? 1.15 : 1.75;
  const pad = Math.ceil(strokeW);
  const width = step * 3 + r * 2 + pad * 2;
  const height = step + r * 2 + pad * 2;

  const rows = [hi, lo];

  return (
    <div className="inline-flex flex-col items-end gap-1.5">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
        className="block shrink-0"
      >
        {rows.map((nibble, rowIdx) =>
          [3, 2, 1, 0].map((bit, colIdx) => {
            const active = ((nibble >> bit) & 1) === 1;
            const cx = pad + r + colIdx * step;
            const cy = pad + r + rowIdx * step;
            return (
              <circle
                key={`${rowIdx}-${colIdx}`}
                cx={cx}
                cy={cy}
                r={r}
                fill={active ? color : "none"}
                fillOpacity={active ? 0.96 : 0}
                stroke={color}
                strokeOpacity={active ? 0.96 : 0.28}
                strokeWidth={strokeW}
              />
            );
          })
        )}
      </svg>
      {(variant === "horizon" || variant === "horizon-compact") && (
        <span
          className="font-mono text-[10px] tracking-[0.2em] uppercase tabular"
          style={{ color, opacity: 0.78 }}
        >
          HEX {hexLabel} // BASE-16
        </span>
      )}
    </div>
  );
}
