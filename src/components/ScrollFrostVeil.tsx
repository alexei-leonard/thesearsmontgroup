"use client";

import { useEffect, useState } from "react";

/**
 * Grundtvig's Church x Pantone 14-4505 TCX Smoke frosted-glass scroll veil.
 * Taller, heavier architectural smoked-sage glass anchored to the bottom of the
 * viewport so upcoming plates sit obscured behind grained green-tinted glass
 * until they rise into crisp archival focus.
 */
export function ScrollFrostVeil() {
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;
      const docH = document.documentElement.scrollHeight;
      setAtBottom(scrollY + viewportH >= docH - 140);
    };

    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 h-48 sm:h-60 transition-opacity duration-500 ease-out ${
        atBottom ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Layer 1: Optical lead-in frost */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(5px) saturate(92%)",
          WebkitBackdropFilter: "blur(5px) saturate(92%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.65) 26%, black 52%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.65) 26%, black 52%)",
        }}
      />

      {/* Layer 2: Mid-depth obscured glass */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(14px) saturate(86%)",
          WebkitBackdropFilter: "blur(14px) saturate(86%)",
          maskImage:
            "linear-gradient(to bottom, transparent 16%, rgba(0,0,0,0.88) 54%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 16%, rgba(0,0,0,0.88) 54%, black 100%)",
        }}
      />

      {/* Layer 3: Heavy Grundtvig censored glass base */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: "blur(28px) saturate(80%)",
          WebkitBackdropFilter: "blur(28px) saturate(80%)",
          maskImage:
            "linear-gradient(to bottom, transparent 36%, black 82%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 36%, black 82%, black 100%)",
        }}
      />

      {/* Pantone 14-4505 TCX Smoke green architectural glass tint */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(92,115,101,0) 0%, rgba(110,132,119,0.16) 28%, rgba(92,115,101,0.38) 62%, rgba(71,92,80,0.62) 100%)",
        }}
      />

      {/* Frosted pale mineral sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(242,239,233,0) 0%, rgba(235,238,232,0.18) 45%, rgba(226,232,224,0.12) 100%)",
        }}
      />

      {/* Sandblasted architectural glass grain */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")",
          backgroundSize: "150px 150px",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 32%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 32%, black 100%)",
        }}
      />
    </div>
  );
}
