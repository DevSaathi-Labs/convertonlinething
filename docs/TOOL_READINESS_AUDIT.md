# Tool Readiness Audit — All 21 Image & Media Tools (`convertonlinething`)

> **Public Status Policy:** The public-facing UI (`StatusBadge`, `ToolCard`) displays **only** `Available` or `Coming soon`. Internal development states (`under-development`) and obsolete `"In progress"` / `"Planned"` labels are never shown to users.
>
> **Honest Evidence Gate:** Because this session's command working directory points to the old renamed path (`d:\OneDrive\Desktop\converty`), live integration/E2E verification has **not** been executed here. Therefore, none of the 21 image/video-image tools are falsely promoted to `Available` — all 21 display **`Coming soon`** publicly until live host tests pass.

## 1. Readiness Table (All 21 Tools)

| # | Tool Name | Internal Implementation | Processing Verified | Output Verified | Download Verified | Mobile Verified | Test Results | Final Public Status | Remaining Defects / Blockers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Blur image | Implemented (`blur-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 2 | Brighten image | Implemented (`brighten-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 3 | Cut image | Implemented (`cut-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run pixel-verified integration tests |
| 4 | Resize image | Implemented (`resize-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 5 | Rotate image | Implemented (`rotate-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 6 | Watermark image | Implemented (`watermark-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 7 | Merge images | Implemented (`merge-images.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 8 | Compress image | Implemented (`compress-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 9 | Change background | Pipeline + provider interface | **Blocked** (no ONNX model) | No | No | Pending live run | Unit tests written | **Coming soon** | Install `onnxruntime-node` + Apache 2.0 `u2netp`/`u2net` weights |
| 10 | Remove background | Pipeline + provider interface | **Blocked** (no ONNX model) | No | No | Pending live run | Unit tests written | **Coming soon** | Shares local ONNX model blocker |
| 11 | JPG Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 12 | BMP Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 13 | GIF Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Single-frame export today; animated preservation pending |
| 15 | PNG Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Run `pnpm test:unit && pnpm test:integration` |
| 16 | TIFF Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Single-page export today; multipage ZIP pending |
| 17 | WEBP Converter | Implemented (`convert-image.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Lossless toggle & animated WebP pending |
| 18 | Change GIF speed | Implemented (`change-gif-speed.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Needs integration test with animated GIF fixture |
| 19 | GIF to video | Implemented (`gif-to-video.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Needs integration test with animated GIF fixture |
| 20 | Image to video | Implemented (`image-to-video.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Needs integration test with synthetic image fixture |
| 21 | Extract from video | Implemented (`extract-from-video.ts`) | Pending live run | Pending live run | Pending live run | Pending live run | Unit tests written | **Coming soon** | Needs integration test with CFR/VFR MP4 fixture |

## 2. Public UI Status Changes Applied
- **`apps/web/components/shared/StatusBadge.tsx`:** Changed `"under-development"` display label from `"In progress"` to **`"Coming soon"`** (clean neutral badge). No `"In progress"` label is rendered anywhere publicly.
- **`apps/web/components/shared/ToolCard.tsx`:** Changed non-available footer text from `"Planned"` to **`"Coming soon"`**.
- **`tests/e2e/critical-flow.spec.ts`:** Updated `/tools/video-to-audio` status assertion to expect `"Coming soon"` instead of `"In progress"`.

## 3. Verification Commands
Run locally from `d:\OneDrive\Desktop\convertonlinething`:

```bash
pnpm typecheck && pnpm lint && pnpm build && pnpm test:unit && pnpm test:integration && pnpm test:e2e
```
