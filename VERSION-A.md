# DayByDay — Version A (development, unverified)
Original production branch: main. This branch changes only the hero and adds a local development toolchain. Do not deploy before user approval and successful tests.

## Local preview
Node.js 20+ (22 recommended).
```sh
npm install
npm run setup
npm run dev
```
Open the localhost URL printed by Vite. Switch Paper/Black in the header.
For a local production build: npm run build, then npm run preview.

## Asset
Innerscene Hex Weight – Dumbbell (CC0 1.0, commercial use allowed, no attribution required):
https://www.innerscene.com/tools/library/3d-parts/hex-weight-dumbbell-32966c1b
Source download: https://www.innerscene.com/api/library/hex-weight-dumbbell-32966c1b/download
Provider states 172 KB, about 5k triangles, embedded PBR materials and real-world scale. Download script verifies GLB signature, version and byte length. The setup script stores the binary at public/assets/hex-dumbbell.glb so Vite copies it to the build output. The binary has not been downloaded in this environment; source content and render quality are not verified. No paid assets.
Three.js (MIT) via npm; procedural room environment from Three.js.

## Implementation
Real glTF geometry, PBR material preservation, PMREM environment, directional lights, soft shadow map, two independently floating/rotating instances, mouse parallax, theme-specific lights, lazy import, DPR and frame-rate limits, intersection and visibility pausing, reduced-motion handling, and a typographic fallback. No procedural dumbbell mesh.

## Pending acceptance tests (not yet run)
- Confirm model download, texture/material presence, framing and shadows; refine after visual inspection.
- Capture desktop and mobile screenshots in both themes; compare layout and contrast.
- Exercise animation, mouse interaction, theme switching and reduced-motion, WebGL disabled, asset failure, tab visibility and off-screen pause.
- Verify habit addition, reading goals, Quick Add management, check-offs, timer, authentication UI and data persistence using a disposable local profile. Do not touch production data.
- Measure frame time, memory and network costs. Consider additional asset compression only after actual asset inspection.
- Verify no unexpected JS errors and build succeeds.
Version B must not begin until these tests pass and A is visually accepted.
