# Development Guide — `convertonlinething`

## Prerequisites
- Node.js >= 20, pnpm >= 9
- FFmpeg & FFprobe
- ImageMagick 7 (`magick`)

### Installing native binaries
- **Windows:** `winget install Gyan.FFmpeg` and `winget install ImageMagick.Q16-HDRI`
- **macOS:** `brew install ffmpeg imagemagick`
- **Linux:** `sudo apt install ffmpeg imagemagick` (or use Docker Compose)

## Commands
```bash
cp .env.example .env
pnpm install

# Processor (local or Docker)
pnpm dev:processor
# docker compose -f infra/docker-compose.yml up --build processor

# Frontend
pnpm dev:web

# Verification
pnpm typecheck
pnpm build
pnpm test:unit
pnpm test:integration
pnpm test:e2e
```
