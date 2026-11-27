# বোর্ডটা সুন্দর, নামটা কই? (The Signboard Story — PataGhor)
## Complete Remotion Production Deliverables, Audio Sync & Quality Control Report

---

## A. Setting Card & Locality Lock (Bible §3 & §19)

| Setting Field | Locked Decision | Source / Confidence |
|---|---|---|
| **Country** | Bangladesh (`বাংলাদেশ`) | Script-supported (High) |
| **District / Exact Locality** | Broadly Bengali rural bazaar (`অনির্দিষ্ট গ্রামীণ হাটবাজার`); no district invented | Script-supported; uncertainty recorded per Bible §3.1 |
| **Local Environment** | Rural market lane (`হাটবাজার`), sign-painting workshop, roadside bookshop, homestead courtyard (`উঠান`) | Explicit in script |
| **Time Period** | Contemporary (mobile design, computer layout, printed flex banners coexist with hand-painted signboards) | Explicit in script |
| **Season & Weather** | Dry/neutral season; light dawn haze in Scene 01 (`ফজরের আজান শেষ হইছে... হালকা কুয়াশা`) | Explicit in script |
| **Output Specification** | `1920 × 1080` (16:9 Full HD), `30 fps`, deterministic SVG/React Remotion pipeline | Locked |
| **Master Audio Duration** | `857.26 seconds` (`14:17.26`, `25,718 frames @ 30fps`) | Measured from `narration.wav` (`24,000 Hz` mono 16-bit PCM) |

---

## B. World Cue Sheet & Deliberately Excluded Elements (Bible §29 & §32)

| World Cue | Status | Production Use |
|---|---|---|
| Rural bazaar lane, compacted earth road with brick patches, sign-painting workshop, bookshop frontage | **REQUIRED** | Main story staging across SH01–SH40 |
| Wooden signboards (Board V1 cramped spacing vs Board V2/V2.1 clear spacing), old paint-stained brush, enamel paint pots | **REQUIRED** | Hero props driving the central dramatic conflict |
| Nabil's folded computer layout paper, spacing grid, ruler, smartphone | **REQUIRED** | Visualizes handmade vs measured design synthesis |
| Children's books, woven reading mat (`শীতলপাটি`), schoolchildren reading | **REQUIRED** | Establishes Tania's `পাতাঘর` (`বই ও পাঠচক্র`) purpose |
| Bangladeshi cycle-rickshaw arrival (`SH33`), tea stall with steaming kettle & glass (`SH01`, `SH07`, `SH23`) | **REQUIRED** | Explicit script beats |
| Morning bird calls, soft market murmur, brush-on-wood, footsteps, night crickets | **STRONGLY IMPLIED** | Synchronized procedural Foley & ambience in `scripts/gensfx.mjs` |
| Ponds, boats, cattle herds, paddy harvesting, mustard fields, storms, festival crowds, district-specific emblems | **EXCLUDE** | Omitted deliberately—unsupported by script and would distract from the craft/typography drama |

---

## C. Per-Shot Environment Density Plan (0–5 Scale, Bible §33)

- **SH01 (`Density 3`):** Dawn bazaar lane wake-up; tea-stall vendor wiping bench in background, light morning haze, focus pulls to Jalal and `পাতাঘর` Board V1.
- **SH02, SH04, SH05, SH13, SH16, SH19, SH25, SH31, SH32, SH37, SH38 (`Density 1`):** Macro / close-up / POV inserts on signboard typography, spacing guides, brush handoff, and dual signatures—background softly defocused so typography and hand mechanics read with 100% clarity.
- **SH06–SH15, SH24–SH29 (`Density 2`):** Jalal's sign-painting workshop interior/exterior hybrid; fixed worktable, hanging brushes, paint tins, doorway looking out to bazaar lane.
- **SH17–SH21, SH30, SH33–SH34, SH39–SH40 (`Density 3`):** Active daytime/afternoon bazaar lane in front of Tania's bookshop; schoolchildren, rickshaw arrival, reading test across the road.
- **SH22–SH23 (`Density 1`):** Quiet intimate night courtyard (`উঠান`); negative space, single warm window light, Jalal alone on low bench with his old brush.
- **SH35 (`Density 3`):** Bookshop opening day interior; children on floor mat turning pages, Tania at counter, Nabil photographing, Jalal watching warmly.

---

## D. Master Audio Alignment & 40-Shot Frame Map (`30 fps`)

All 40 shots (`SH01`–`SH40`) are aligned via silence detection and dynamic programming (`src/data/timeline.ts`) to the `857.26s` (`25,718 frames @ 30fps`) narration waveform, with cuts placed inside natural breath pauses and 10-frame (`0.33s`) cross-dissolves.

---

## E. Quality-Control Verification Gates (Bible §14, §28 & Illusion of Life §25)

- [x] **No Generative-AI Images:** 100% deterministic code-based React + SVG characters, environments, props, lighting, and textures.
- [x] **Legible Bengali Vector Typography:** Board V1 (`পাতাঘর` with cramped kerning & crowding leaf vines), Board V2 (`পাতাঘর` with clear kerning + `বই ও পাঠচক্র`), signatures (`অক্ষর: জলাল`, `নকশা: নাবিল`), and Jalal's shop sign (`জলাল আর্ট — হাতে আঁকা ও ডিজাইনের কাজ`) use crisp Bengali vector glyphs.
- [x] **Restrained Lip-Sync Rule:** Narrator voice-over (`sp === '-'`) does not flap character mouths; only quoted dialogue speakers (`J`, `N`, `T`, `P`, `K1`, `K2`, `W`) animate syllable-timed visemes synced to the waveform envelope.
- [x] **Physical Contact & Grounded Locomotion:** 2-bone IK arms and legs, grounded foot contact during walks, worktable occlusion clipping pass (`WorkshopWorktable`), and 4-phase brush handoff (`SH37`).
- [x] **20-Machine Distributed GitHub Actions Render Pipeline:** Configured for public repository concurrency (`matrix.chunk: [0..19]`, `max-parallel: 20`, `--concurrency=4`) with automated FFmpeg concatenation + narration/SFX muxing and GitHub Release publishing.
