# বোর্ডটা সুন্দর, নামটা কই? (PataGhor Signboard) — Remotion 2D Animated Film

**Genre:** গ্রামীণ সামাজিক গল্প / মানবিক ড্রামা (Rural Bengali Social Drama)  
**Resolution & Frame Rate:** `1920 × 1080` (16:9 Full HD) @ `30 fps`  
**Total Duration:** `14:17.26` (`857.26s` / `25,718 frames @ 30fps`)  
**Total Shots:** `40 Shots (SH01 – SH40)` synced to the master Bengali narration waveform  
**Engine:** 100% deterministic code-based React + SVG + Remotion (`4.0.547`)

## 20-Machine Distributed GitHub Actions Render Cluster

This public repository is configured with `.github/workflows/render.yml` using a **20-shard parallel matrix (`chunk: [0..19]`, `max-parallel: 20`, `--concurrency=4`)** on `ubuntu-latest` runners:

1. **`typecheck`**: Validates TypeScript across all 40 scenes, character rigs, and timeline data.
2. **`render (20 parallel machines)`**: Splits the `25,718` frames across 20 concurrent Linux runners (`~1,286 frames` per machine) using all 4 vCPUs and 16GB RAM per machine.
3. **`merge`**: Synthesizes the 857.26s procedural Foley & ambient soundscape (`scripts/gensfx.mjs` → `public/sfx_mix.wav`), concatenates all 20 H.264 shards (`CRF 17`), muxes `public/narration.wav` + `public/sfx_mix.wav` (`AAC 192kbps`), and publishes `pata-ghor-signboard.mp4` to **GitHub Actions Artifacts** and **GitHub Releases (`latest`)**.

## Local Development & Editing

```bash
npm install
npm start          # Launch Remotion Studio at http://localhost:3000
npm run sfx        # Generate public/sfx_mix.wav procedurally
npm run render     # Render full film locally to out/pata-ghor-signboard.mp4
```

## Story & Production Bibles (`docs/`)

- `docs/Script.md` — Original Bengali script (`বোর্ডটা সুন্দর, নামটা কই?`)
- `docs/Last_Hater_Signboard_Screenplay_Storyboard_Remotion.md` — 40-shot Screenplay, Storyboard & Remotion Handoff Plan
- `docs/Last_Hater_Signboard_Shot_List.csv` — Complete 40-shot breakdown (`SH01`–`SH40`)
- `docs/illusion_of_life_animation_bible.md` — 12 Principles, Character Acting, Gaze, IK & Error-Prevention Bible
- `docs/Bangla_Story_Worlds_ULTIMATE_Master_Bible_FINAL.md` — Regional Authenticity, Material Texture & Environment Bible
- `docs/PRODUCTION_DELIVERABLES_AND_QC.md` — Setting Card, World Cue Sheet, Density Plan & QC Report
