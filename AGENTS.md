# AGENTS.md

## Cursor Cloud specific instructions

### Repository layout (important)
This repo's `main` branch is **empty**. Real code lives on separate feature branches:
- `cursor/stickman-video-reinvention-9b26` — **Stickman Video Generator** (Python CLI, in `stickman-video/`). This is the branch these instructions target.
- `stripe-integration` — AgataAI React/Express + Stripe SaaS (not set up here; needs external Stripe keys).

### Stickman Video Generator (`stickman-video/`)
A self-contained Python pipeline that renders animated stickman videos with Spanish narration. No web server, no database — one-shot CLI scripts.

- Entrypoints (run from `stickman-video/`):
  - `python3 generate_video.py` → `output/reinvention_profesional_stickman.mp4` (1280x720, ~160s)
  - `python3 generate_tiktok.py` → `output/reinvention_tiktok_30s.mp4` (1080x1920, 30s)
- Dependencies: see `stickman-video/requirements.txt` (Pillow, edge-tts, numpy). The update script installs these into the user site via `pip --user --break-system-packages`, so plain `python3` picks them up (no venv, no activation needed).
- There is no lint or test config; `python3 -m py_compile generate_video.py generate_tiktok.py` is a quick syntax check.

### Non-obvious caveats
- **Network required**: narration uses `edge-tts` (Microsoft Edge TTS) which calls Microsoft servers at runtime. Generation fails offline.
- **System deps (already present in this image, not installed by the update script)**: `ffmpeg` + `ffprobe` for encoding, and DejaVu fonts at `/usr/share/fonts/truetype/dejavu/` for on-screen text. If missing on a fresh image, install `ffmpeg` and `fonts-dejavu` via apt.
- **Intermediate/ignored outputs**: `frames/`, `frames_tiktok/`, `output/*.mp3`, and `output/*_silent.mp4` are git-ignored scratch files; the final `.mp4`s are committed. `generate_video.py` also copies its result to `/opt/cursor/artifacts/`.
- `generate_video.py` re-renders every frame (~3800 frames) so a full run takes ~1.5 min; `generate_tiktok.py` ~45s.
