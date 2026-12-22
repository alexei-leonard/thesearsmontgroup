import type { BuildProject, FieldNote } from "./types";

export const SEED_NOTES: FieldNote[] = [
  {
    id: "note-001",
    issueNumber: 1,
    slug: "global-calorie-paradox-and-biorefinery-math",
    title: "The Global Calorie Paradox & Biorefinery Math",
    summary:
      "Humanity grows ~18 quadrillion calories a year yet still sees hunger—and why turning landfilled U.S. food waste into RNG unlocks physical biorefineries.",
    category: "math",
    swatch: "orange",
    numeralScript: "hex_binary",
    status: "published",
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-21T15:00:00Z",
    bodyMd: `Humanity does not have a calorie production problem. It has a distribution, storage, and thermodynamic leakage problem.

Pull the FAO crop balance sheets and run the back-of-the-envelope arithmetic. Global primary agricultural output hovers near **18 quadrillion kilocalories per year**—roughly 6,000 kcal per living human per day before harvest loss, feed conversion, biofuel diversion, and cold-chain spoilage take their cut. Yet over 700 million people still face chronic undernourishment.

## The Friction Ledger

Most commentary stops at moral outrage. What gets missed is the **physical energy density** sitting inside the waste stream of developed economies.

In the United States alone, roughly **60+ million tons of food waste** reaches landfills each year. Left to decompose anaerobically in open cells, it vents fugitive methane—a greenhouse liability and an uncaptured BTU asset.

| Stream Metric | Conservative Estimate | Implied Yield |
| --- | --- | --- |
| U.S. Landfilled Food Waste | 60M short tons / yr | Feedstock baseline |
| Biogas Conversion Factor | ~3,500–4,200 scf / ton | Raw anaerobic digester output |
| Upgraded RNG Output | ~110–130 Bcf / yr | Pipeline-grade methane |
| Residential Equivalent | ~1.35M+ U.S. homes | Annual heating & baseline load |

> Waste is rarely a lack of chemistry. It is a control-loop problem disguised as logistics.

## Why Biorefineries Historically Stalled

Anaerobic digesters and distributed biorefineries have failed for decades on one unglamorous point: **heterogeneous feedstock**. Unlike an oil refinery receiving standardized crude assays, a municipal food-waste digester receives citrus peels on Tuesday, fryer grease on Wednesday, and wet cardboard on Friday.

Conventional PID controllers drift. Acidification crashes the microbial colony. Recovery takes three weeks of downtime and destroys the unit economics.

## The Quiet Unlock: Edge Process Control

The interesting application of modern inference models is not another chatbot—it is **real-time closed-loop process control** on dirty physical inputs:

- Inline optical + NIR spectroscopy classifying feedstock composition before the hopper opens
- Continuous VFA/alkalinity forecasting predicting digester souring 18 hours before pH drops
- Automated co-digestion blending ratios that keep methane concentration flat across seasonal swings

When you turn a fragile biological process into a boring, predictable industrial asset, project finance shows up. And when project finance shows up, you stop burying 1.35 million homes' worth of energy under clay caps.`,
  },
  {
    id: "note-002",
    issueNumber: 2,
    slug: "public-record-terminals-on-zero-vc",
    title: "Building Public-Record Terminals on Zero VC",
    summary:
      "How messy municipal, state, and federal filings become fast, institutional web tools without enterprise bloat or outside capital.",
    category: "systems",
    swatch: "smoke",
    numeralScript: "hex_binary",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14T18:00:00Z",
    bodyMd: `Most valuable commercial datasets in the United States are already public. They are just trapped inside 1998 ASP.NET portals, fragmented county FTP drops, and scanned PDF dockets that nobody wants to normalize.

That friction is the moat.

## The Architecture Pattern

Across **Searsmont Risk**, **WA HOA Docs**, **The Lobby Docket**, and **Ruby Harbor Exchange**, the same four-layer pattern keeps shipping with zero VC burn and negligible monthly infrastructure cost:

1. **Deterministic Ingestion:** Scheduled Python scrapers and delta syncs that pull state licensing boards (WA L&I), federal registries (FMCSA, FAA), capital improvement plans (STIP/ACIP), and lobbyist disclosures.
2. **Entity Resolution:** Linking a contractor license, an LLC filing, a USDOT fleet record, and a parcel boundary into a single durable entity key—the boring join logic where 90% of value actually lives.
3. **Server-Side Gating:** Strict Row-Level Security (RLS) and masked views at the database layer so public tiers stay useful and fast without ever leaking private records to the client.
4. **Print-Grade Interfaces:** Left-aligned tabular numbers, crisp hierarchy, zero SaaS clutter. If an underwriter or operator cannot scan a row in two seconds, the layout failed.

> You do not need a 40-person engineering org when the data itself does the heavy lifting.

## Why B2B Buyers Ignore Linktree

When you build multiple narrow vertical engines, distribution becomes messy. A single X bio cannot hold four domains, and generic link-in-bio pages look like influencer merch drops—they immediately undercut institutional trust.

The fix is a quiet, singular house: one archival index where every live engine sits next to the thinking that produced it.`,
  },
  {
    id: "note-003",
    issueNumber: 3,
    slug: "diagnostics-in-the-llm-era",
    title: "Diagnostics in the LLM Era",
    summary:
      "Using machine leverage to accelerate mechanical and systems troubleshooting—while deliberately writing longhand so clear prose never atrophies.",
    category: "diagnostics",
    swatch: "vermilion",
    numeralScript: "hex_binary",
    status: "published",
    publishedAt: "2026-12-06",
    updatedAt: "2026-12-06T11:30:00Z",
    bodyMd: `There is a strange split emerging in how builders work right now.

On one side, language models are extraordinary **diagnostic accelerators**. Whether you are tracing an intermittent parasitic draw on a vehicle harness, cross-examining a weird PostgREST RLS policy, or stress-testing macro debt cycles against historical credit spreads, a fast reasoning partner collapses three evenings of forum digging into twenty minutes of structured elimination.

On the other side, the moment you outsource your actual writing to a model, your thinking turns to oatmeal.

## The Rule of Separation

Writing is not the packaging step after thinking finishes. **Writing is the stress test.** If a thesis only holds together when padded with smooth, plausible-sounding transitions, the underlying logic is probably broken.

So the workflow here stays intentionally split:

- **Use machines for breadth:** Hypothesis generation, data extraction, code scaffolding, anomaly checks, and hostile red-teaming of napkin math.
- **Keep prose manual:** Draft in a bare plain-text typewriter window with zero autocomplete, zero formatting chrome, and zero AI polish—then paste directly onto archival paper.

## Why Rough Edges Matter

Clean industrial design is never sterile. Look at a mechanical rangefinder camera or a 1960s Braun radio: the precision comes from removing everything unnecessary, not from sanding off human judgment.

These Field Notes exist to keep that muscle sharp in public.`,
  },
];

export const SEED_BUILDS: BuildProject[] = [
  {
    id: "build-01",
    code: "TSG—B01",
    name: "Searsmont Risk",
    domain: "searsmontrisk.com",
    url: "https://searsmontrisk.com",
    tagline: "Entity-resolved commercial insurance underwriting & BOR trigger terminals.",
    description:
      "Vertical risk-intelligence terminals for middle-market commercial brokers—combining state contractor boards, fleet safety filings, aviation registries, and hospitality datasets into actionable Broker-of-Record timing signals.",
    kind: "b2b",
    status: "live",
    jpLabel: "保険 · RISK",
    swatch: "slate",
    specs: ["WA L&I / FMCSA / FAA", "BOR TRIGGERS", "B2B DESK ACCESS"],
    featured: true,
    sortOrder: 1,
  },
  {
    id: "build-02",
    code: "TSG—B02",
    name: "WA HOA Docs",
    domain: "wahoadocs.com",
    url: "https://wahoadocs.com",
    tagline: "Structured document & governance intelligence for Washington HOAs.",
    description:
      "Turns scattered Washington community association covenants, reserve disclosures, and statutory compliance records into searchable, structured workflows for owners, boards, and real estate operators.",
    kind: "b2b",
    status: "live",
    jpLabel: "管理 · HOA",
    swatch: "smoke",
    specs: ["WA RCWs / CC&Rs", "DOCUMENT PARSING", "COMPLIANCE"],
    featured: true,
    sortOrder: 2,
  },
  {
    id: "build-03",
    code: "TSG—B03",
    name: "The Lobby Docket",
    domain: "thelobbydocket.com",
    url: "https://thelobbydocket.com",
    tagline: "Free public ledger tracking lobbyist filings, spend, and legislative motion.",
    description:
      "Open-access civic intelligence tool surfacing who is paying whom to influence state legislation—rebuilt from raw public disclosure tables into a fast, legible public index.",
    kind: "public",
    status: "live",
    jpLabel: "公記録 · CIVIC",
    swatch: "orange",
    specs: ["PUBLIC DISCLOSURES", "OPEN ACCESS", "CIVIC LEDGER"],
    featured: true,
    sortOrder: 3,
  },
  {
    id: "build-04",
    code: "TSG—B04",
    name: "Ruby Harbor Exchange",
    domain: "rubyharborexchange.com",
    url: "https://rubyharborexchange.com",
    tagline: "Pre-construction land origination & public capital basis-arbitrage ledger.",
    description:
      "Tracks funded public capital registers (DOT STIP, Port, FAA ACIP, PUD/SRF, bond issuances) with right-of-way and preliminary engineering spend before construction breaks ground, sieved by FEMA Zone X and tax-deferred status.",
    kind: "private",
    status: "live",
    jpLabel: "土地 · LAND",
    swatch: "vermilion",
    specs: ["DOT STIP / FAA ACIP", "FEMA ZONE X SIEVE", "DEAL TAPES"],
    featured: true,
    sortOrder: 4,
  },
];
