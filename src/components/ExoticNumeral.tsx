"use client";

import React from "react";
import { formatExoticNumeral, NUMERAL_SCRIPTS } from "@/lib/swatches";
import type { NumeralScript } from "@/lib/types";

/**
 * Standard 2x2 Braille digit patterns [topLeft, topRight, bottomLeft, bottomRight]
 * matching the classic geometric punch-dot numeral strip (0..9).
 */
const BRAILLE_2X2: Record<number, [number, number, number, number]> = {
  0: [0, 1, 1, 1],
  1: [1, 0, 0, 0],
  2: [1, 0, 1, 0],
  3: [1, 1, 0, 0],
  4: [1, 1, 0, 1],
  5: [1, 0, 0, 1],
  6: [1, 1, 1, 0],
  7: [1, 1, 1, 1],
  8: [1, 0, 1, 1],
  9: [0, 1, 1, 0],
};

interface ExoticNumeralProps {
  issueNumber: number;
  script: NumeralScript;
  variant: "horizon" | "horizon-compact" | "ledger" | "chip";
  color?: string;
}

type BrailleShape = "square" | "triangle" | "hexagon";

function hexPoints(cx: number, cy: number, r: number): string {
  // Pointy-top regular hexagon
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 90);
    pts.push(
      `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
    );
  }
  return pts.join(" ");
}

function trianglePoints(x: number, y: number, s: number): string {
  const h = s * 0.9;
  const yOffset = (s - h) / 2;
  return `${(x + s / 2).toFixed(2)},${(y + yOffset).toFixed(2)} ${(x + s).toFixed(2)},${(y + yOffset + h).toFixed(2)} ${x.toFixed(2)},${(y + yOffset + h).toFixed(2)}`;
}

function BrailleDotsSvg({
  issueNumber,
  variant,
  color,
  shape = "square",
}: {
  issueNumber: number;
  variant: ExoticNumeralProps["variant"];
  color: string;
  shape?: BrailleShape;
}) {
  const digits = String(Math.max(0, issueNumber))
    .padStart(2, "0")
    .split("")
    .map((d) => Number(d));

  const cellSize =
    variant === "horizon"
      ? 28
      : variant === "horizon-compact"
      ? 21
      : variant === "ledger"
      ? 8
      : 4.6;
  const innerGap =
    variant === "horizon"
      ? 14
      : variant === "horizon-compact"
      ? 10
      : variant === "ledger"
      ? 4
      : 2.4;
  const digitGap =
    variant === "horizon"
      ? 34
      : variant === "horizon-compact"
      ? 24
      : variant === "ledger"
      ? 10
      : 6;

  const digitWidth = cellSize * 2 + innerGap;
  const totalWidth =
    digits.length * digitWidth + (digits.length - 1) * digitGap;
  const totalHeight = cellSize * 2 + innerGap;
  const strokeW =
    variant === "chip" ? 0.7 : variant === "ledger" ? 0.9 : 1.5;

  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      fill="none"
      aria-hidden="true"
      className="block shrink-0"
    >
      {digits.map((digit, dIdx) => {
        const pattern = BRAILLE_2X2[digit] ?? BRAILLE_2X2[0];
        const xOffset = dIdx * (digitWidth + digitGap);
        const coords = [
          [0, 0],
          [cellSize + innerGap, 0],
          [0, cellSize + innerGap],
          [cellSize + innerGap, cellSize + innerGap],
        ];
        return (
          <g key={`${dIdx}-${digit}`} transform={`translate(${xOffset}, 0)`}>
            {coords.map(([cx, cy], pIdx) => {
              const active = pattern[pIdx] === 1;
              if (shape === "triangle") {
                return (
                  <polygon
                    key={pIdx}
                    points={trianglePoints(cx, cy, cellSize)}
                    fill={color}
                    fillOpacity={active ? 0.96 : 0.08}
                    stroke={color}
                    strokeOpacity={active ? 0.96 : 0.34}
                    strokeWidth={strokeW}
                    strokeLinejoin="miter"
                  />
                );
              }
              if (shape === "hexagon") {
                return (
                  <polygon
                    key={pIdx}
                    points={hexPoints(
                      cx + cellSize / 2,
                      cy + cellSize / 2,
                      cellSize * 0.52
                    )}
                    fill={color}
                    fillOpacity={active ? 0.96 : 0.08}
                    stroke={color}
                    strokeOpacity={active ? 0.96 : 0.34}
                    strokeWidth={strokeW}
                    strokeLinejoin="miter"
                  />
                );
              }
              return (
                <rect
                  key={pIdx}
                  x={cx}
                  y={cy}
                  width={cellSize}
                  height={cellSize}
                  rx={variant === "chip" ? 0.5 : 1}
                  fill={color}
                  fillOpacity={active ? 0.96 : 0.16}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Base-16 (Hexadecimal) 8-bit spacecraft telemetry dot grid:
 * Top row = high nibble (16^1), Bottom row = low nibble (16^0).
 * Encodes 0x00 .. 0xFF (0..255) in pure binary telemetry pips.
 */
function HexBinarySvg({
  issueNumber,
  variant,
  color,
}: {
  issueNumber: number;
  variant: ExoticNumeralProps["variant"];
  color: string;
}) {
  const clamped = Math.max(0, Math.min(255, issueNumber));
  const hi = (clamped >> 4) & 0xf;
  const lo = clamped & 0xf;
  const hexLabel = `0x${clamped.toString(16).toUpperCase().padStart(2, "0")}`;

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

  const width = step * 3 + r * 2;
  const height = step + r * 2;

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
            const cx = r + colIdx * step;
            const cy = r + rowIdx * step;
            return (
              <g key={`${rowIdx}-${colIdx}`}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={active ? color : "none"}
                  fillOpacity={active ? 0.96 : 0}
                  stroke={color}
                  strokeOpacity={active ? 0.96 : 0.28}
                  strokeWidth={variant === "chip" ? 0.9 : variant === "ledger" ? 1.1 : 1.75}
                />
              </g>
            );
          })
        )}
      </svg>
      {(variant === "horizon" || variant === "horizon-compact") && (
        <span
          className="font-mono text-[10px] tracking-[0.2em] uppercase tabular"
          style={{ color, opacity: 0.72 }}
        >
          HEX {hexLabel} // BASE-16
        </span>
      )}
    </div>
  );
}

/**
 * Base-12 (Duodecimal) Orbital Dot Matrix:
 * Two 4x3 (12-pip) constellation blocks: left = twelves (12^1), right = units (12^0).
 * Encodes 0..143 cleanly with retro space-navigation mystery.
 */
function Base12OrbitalSvg({
  issueNumber,
  variant,
  color,
}: {
  issueNumber: number;
  variant: ExoticNumeralProps["variant"];
  color: string;
}) {
  const clamped = Math.max(0, Math.min(143, issueNumber));
  const twelves = Math.floor(clamped / 12);
  const ones = clamped % 12;
  const duoDigits = "0123456789XE";
  const duoCode = `${duoDigits[twelves]}${duoDigits[ones]}`;

  const r =
    variant === "horizon"
      ? 7.5
      : variant === "horizon-compact"
      ? 5.8
      : variant === "ledger"
      ? 2.2
      : 1.3;
  const step =
    variant === "horizon"
      ? 24
      : variant === "horizon-compact"
      ? 18.5
      : variant === "ledger"
      ? 6.6
      : 3.9;
  const blockGap =
    variant === "horizon"
      ? 26
      : variant === "horizon-compact"
      ? 20
      : variant === "ledger"
      ? 7.5
      : 4.5;

  const blockW = step * 3 + r * 2;
  const height = step * 2 + r * 2;
  const totalW = blockW * 2 + blockGap;

  const blocks = [twelves, ones];

  return (
    <div className="inline-flex flex-col items-end gap-1.5">
      <svg
        width={totalW}
        height={height}
        viewBox={`0 0 ${totalW} ${height}`}
        fill="none"
        aria-hidden="true"
        className="block shrink-0"
      >
        {blocks.map((count, bIdx) => {
          const xOffset = bIdx * (blockW + blockGap);
          return (
            <g key={bIdx} transform={`translate(${xOffset}, 0)`}>
              {Array.from({ length: 12 }).map((_, idx) => {
                const row = Math.floor(idx / 4);
                const col = idx % 4;
                const active = idx < count;
                return (
                  <circle
                    key={idx}
                    cx={r + col * step}
                    cy={r + row * step}
                    r={r}
                    fill={color}
                    fillOpacity={active ? 0.96 : 0.16}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
      {(variant === "horizon" || variant === "horizon-compact") && (
        <span
          className="font-mono text-[10px] tracking-[0.2em] uppercase tabular"
          style={{ color, opacity: 0.72 }}
        >
          DUO {duoCode} // BASE-12
        </span>
      )}
    </div>
  );
}

export function ExoticNumeral({
  issueNumber,
  script,
  variant,
  color = "currentColor",
}: ExoticNumeralProps) {
  const spec = NUMERAL_SCRIPTS[script] ?? NUMERAL_SCRIPTS.braille_dots;

  if (script === "braille_tri") {
    return (
      <BrailleDotsSvg
        issueNumber={issueNumber}
        variant={variant}
        color={color}
        shape="triangle"
      />
    );
  }

  if (script === "braille_hex") {
    return (
      <BrailleDotsSvg
        issueNumber={issueNumber}
        variant={variant}
        color={color}
        shape="hexagon"
      />
    );
  }

  if (script === "braille_dots") {
    return (
      <BrailleDotsSvg
        issueNumber={issueNumber}
        variant={variant}
        color={color}
        shape="square"
      />
    );
  }

  if (script === "hex_binary") {
    return (
      <HexBinarySvg issueNumber={issueNumber} variant={variant} color={color} />
    );
  }

  if (script === "base12_dots") {
    return (
      <Base12OrbitalSvg
        issueNumber={issueNumber}
        variant={variant}
        color={color}
      />
    );
  }

  const text = formatExoticNumeral(issueNumber, script, 2);

  if (variant === "horizon" || variant === "horizon-compact") {
    return (
      <span
        dir="ltr"
        className={
          variant === "horizon-compact"
            ? "text-[5.25rem] sm:text-[7rem] leading-[0.85] block"
            : "text-[6.25rem] sm:text-[9.5rem] md:text-[11.25rem] leading-[0.85] block"
        }
        style={{
          color,
          opacity: 0.96,
          fontFamily: spec.fontVar,
          fontWeight: spec.displayWeight,
        }}
      >
        {script === "latin" ? `.${text}` : text}
      </span>
    );
  }

  if (variant === "ledger") {
    return (
      <span
        dir="ltr"
        className="text-[1.9rem] sm:text-[2.15rem] leading-none"
        style={{
          color,
          fontFamily: spec.fontVar,
          fontWeight: spec.listWeight,
        }}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      className="text-sm leading-none"
      style={{
        color,
        fontFamily: spec.fontVar,
        fontWeight: spec.listWeight,
      }}
    >
      {text}
    </span>
  );
}
