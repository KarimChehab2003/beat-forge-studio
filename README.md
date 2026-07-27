# Beat Forge Studio

Beat Forge Studio is a modern web-based drum sequencer built with Next.js, Zustand for state management, and React. Easily craft, tweak, and experiment with drum patterns using a fast, user-friendly interface. Supports presets, step-sequencing for multiple percussive tracks, and intuitive track controls (mute, solo, volume, etc.).

## Features

- **Drum Step Sequencer**: Program beats for Kick, Snare, Hi-Hat, Ride (and add custom tracks).
- **Preset Patterns**: Instantly load classic patterns like Disco, House, Trap, Reggaeton, Funk, and more.
- **Real-Time Controls**: Change BPM, step, mute/solo tracks, set per-track volume.
- **Add or Remove Tracks**: Flexibly expand your drum kit.
- **State Management**: Zustand powers efficient, scalable state across sequencer operations.
- **Performance**: Built with Next.js for SSR, fast hot reloads, and smooth development experience.

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
# or
yarn && yarn dev
# or
pnpm install && pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to access Beat Forge Studio.

## Usage

- **Edit Patterns**: Click steps to activate/deactivate notes for each track.
- **Change Presets**: Select a preset to instantly demo classic rhythms.
- **Adjust Controls**: Tweak BPM, volume, mute, or solo tracks on the fly.
- **Add Tracks**: Use sequencer UI to add more tracks for creative experimentation.

## Project Structure

- **features/sequencer/**: Core sequencer logic, Zustand store, pattern definitions, and UI components.
- **app/**: Next.js app directory—main entry and layout.

## Tech Stack

- **[Next.js](https://nextjs.org/)** (v14+)
- **[React](https://react.dev/)**
- **[Zustand](https://zustand-demo.pmnd.rs/)**

---
