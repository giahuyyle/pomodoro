# Pomodoro Studio

A production-ready Pomodoro timer built with React, Vite, and TailwindCSS. Includes themes, ambient audio, alarms, and local session history.

## Setup

```bash
npm install
npm run dev
```

## Features

- Pomodoro mode with configurable work/short/long break lengths and long-break cadence.
- Simple countdown mode.
- Accurate timer using timestamps (resilient to inactive tabs).
- Progress ring with remaining time, session labels, and accessible controls.
- Theme system: Modern, Classic, Ghibli-inspired, Matcha.
- Alarm sounds with volume and test button.
- Ambient soundtrack player (rain, white noise, lo-fi) with volume and auto-start.
- History panel with filters, analytics summary, and clear history confirmation.
- Optional desktop notifications when a session completes.

## Persistence

All settings and history are stored in `localStorage`:

- `pomodoro.settings`
- `pomodoro.history`

History is capped at the most recent 200 entries.

## Audio Assets

Ambient audio files live in `public/audio/`:

- `lofi.mp3`
- `rain.mp3`
- `white_noise.mp3`

Alarm sounds are generated using the Web Audio API.

## Scripts

- `npm run dev` - Start the dev server
- `npm run build` - Type-check and build for production
- `npm run preview` - Preview the production build

## Known Limitations

- Alarm playback requires a user gesture to unlock audio in some browsers.
- Ambient audio uses bundled MP3s; if a file is missing, playback will fail silently.

