# convertonlinething

**Your media. Transformed.**  
Convert, customize and get your audio, video, and standalone images ready to share. A fifth independent product by **DevSaathi Labs**.

## Architecture

- `apps/web` — Next.js App Router frontend (deployable to Vercel)
- `apps/processor` — Fastify streaming media-processing API (persistent Node/Docker service)
- `packages/media-engine` — Native FFmpeg, FFprobe, ImageMagick 7, and `music-metadata` pipelines
- `packages/shared` — Central brand configuration, Zod schemas, file validation, and shared types
- `packages/tool-catalog` — Data-driven registry of available and upcoming tools
- `tests/` — Vitest unit/integration tests and Playwright E2E tests

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/TOOL_ROADMAP.md](docs/TOOL_ROADMAP.md).

## System Requirements

- Node.js >= 20
- pnpm >= 9
- **FFmpeg** & **FFprobe** on `PATH` (or configured via `FFMPEG_PATH` / `FFPROBE_PATH`)
- **ImageMagick 7** (`magick`) on `PATH` (or configured via `MAGICK_PATH`)

### Installing native binaries

- **Windows:** `winget install Gyan.FFmpeg` and `winget install ImageMagick.Q16-HDRI`
- **macOS:** `brew install ffmpeg imagemagick`
- **Linux (Ubuntu/Debian):** `sudo apt install ffmpeg imagemagick` (or use Docker Compose)

## Local Development

```bash
cp .env.example .env
pnpm install

# Run processor via Docker (includes FFmpeg + ImageMagick 7)
docker compose -f infra/docker-compose.yml up --build processor

# Or run both locally
pnpm dev:processor
pnpm dev:web
```

## Testing

```bash
pnpm typecheck
pnpm lint
pnpm test:unit
pnpm test:integration
pnpm test:e2e
```
