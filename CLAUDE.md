# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ZenParticles is a real-time interactive 3D particle system controlled by hand gestures via webcam. Users manipulate thousands of particles arranged in shapes (heart, flower, galaxy, DNA helix, etc.) using pinch/open-hand gestures detected by MediaPipe. It is deployed as a static GitHub Pages site.

## Commands

- `npm ci` -- Install dependencies (deterministic, from lockfile)
- `npm run dev` -- Start dev server on `http://localhost:3000`
- `npm run build` -- Production build (output in `./dist`)
- `npm run preview` -- Preview production build locally

There are no lint, test, or formatter scripts configured.

## Architecture

The app has a flat source structure at the repo root (no `src/` directory). It is entirely client-side with no backend.

### Layered UI (composed in `App.tsx`)

The app stacks three layers via CSS z-index:

1. **3D Scene Layer** (`components/ParticleScene.tsx`) -- Full-screen Three.js canvas via React Three Fiber. A `Particles` sub-component runs a `useFrame` animation loop (~60fps) that morphs particles between shapes, applies gesture-driven physics, adds idle breathing effects, and rotates the particle system.

2. **Computer Vision Layer** (`components/HandTracker.tsx`) -- Initializes MediaPipe `HandLandmarker`, captures webcam input, detects pinch distance (0--1), and reports it to the parent via a callback. Renders a small webcam preview overlay.

3. **UI Overlay Layer** (`components/Controls.tsx`) -- Collapsible control panel for shape, color, rotation speed, particle size, and camera feed toggle. Uses Tailwind CSS via CDN.

### State and Data Flow

- `App.tsx` holds all state via `useState` (`ParticleState`): shape, color, particle count, speed, size, camera visibility.
- Gesture data passes through a `useRef` (`gestureRef`) to avoid re-rendering the React tree at 60fps; the animation loop reads from the ref directly.

```
HandTracker --> gestureRef (ref, read by animation loop)
App (state) --> ParticleScene (props) --> Particles (useFrame loop)
            --> Controls (props, onChange callback)
```

### Key Files

| File | Purpose |
|------|---------|
| `index.html` | HTML entry; loads Tailwind CSS via CDN, mounts `#root` |
| `index.tsx` | JS entry; renders `<App />` into `#root` |
| `App.tsx` | Root component; composes all three layers |
| `components/ParticleScene.tsx` | Three.js/R3F particle renderer and animation loop |
| `components/HandTracker.tsx` | MediaPipe hand tracking and gesture detection |
| `components/Controls.tsx` | UI control panel |
| `utils/geometry.ts` | `generateParticles()` creates `Float32Array` positions for 9 shapes: HEART, FLOWER, SATURN, BUDDHA, FIREWORKS, SPHERE, DNA, GALAXY, KNOT |
| `types.ts` | TypeScript types: `ShapeType` enum, `ParticleState`, `HandGestures` |

### Tech Stack

- **TypeScript** (5.8) with ES2022 target, bundler module resolution, JSX react-jsx transform
- **React 19** + **React Three Fiber 9** + **@react-three/drei** (OrbitControls)
- **Three.js** 0.181 for 3D rendering
- **MediaPipe tasks-vision** for hand landmark detection (WASM loaded from CDN)
- **Vite 6** as build tool; path alias `@/*` maps to repo root
- **Tailwind CSS** via CDN in `index.html` (not installed locally)

### Build Config Notes

- `vite.config.ts`: base path is `/` for `https://3d.wangjiale.xyz/`; exposes `GEMINI_API_KEY` env var; dev server on port 3000. The root `CNAME` is copied into `dist/` by the deployment workflow; GitHub Pages also requires the custom domain to be set in the repository's Pages settings.
- `tsconfig.json`: `noEmit` is true (Vite handles output); path alias `@/*` to repo root.
- GitHub Actions workflow (`.github/workflows/deploy.yml`) builds with Node 20 and deploys to GitHub Pages.
