# convertonlinething — Tool Roadmap

Only tools with verified, real server-side processing are marked `available`. All other entries in `@convertonlinething/tool-catalog` display an honest `coming-soon` or `under-development` status.

## Product Boundary (DevSaathi Labs Ecosystem)

- **ParisarLekhan** (`https://www.devsaathilabs.com/tools`) owns **PDF and document-focused workflows** (Merge/Split/Organize/Rotate/Compress/Resize/Crop/Edit/Watermark/Protect PDF, Extract/Remove Pages, Add Page Numbers, JPG/Word/PPTX/Excel/HTML/Scan to PDF, PDF to JPG/PNG/Word/PPTX/Excel).
- **`convertonlinething`** owns **audio, video, and standalone image transformation** (no PDF or office document conversion duplicates).

## Phase 1 — Initial Release (Available)

- **Add Image to MP3** (`/tools/add-image-to-mp3`)
  - Mode A: Embed cover art into MP3 (`ID3v2.3` `APIC` front cover + `ID3v1` text tags, audio stream copy).
  - Mode B: Render MP4 music video (`16:9`, `9:16`, `1:1`, image positioning, duration presets, background fill, zoom/pan/rotate/blur/pixelate/fade effects).

## Phase 2 — Planned Audio & Video Core

- **Video to Audio (Extract audio from video)** (`/tools/video-to-audio`) — status: `under-development` (implemented end-to-end; promote to `available` after live FFmpeg integration tests pass — see [VIDEO_TO_AUDIO.md](VIDEO_TO_AUDIO.md))
- Audio format converters: MP3, AIFF, ALAC, AMR, FLAC, M4A, M4R, OGG, OPUS, WAV, WMA
- Video format converters: MP4, 3GP, AVI, FLV, MKV, MOV, WEBM, WMV
- Audio tools: compress, cut/split, merge, mix, increase volume, change speed, remove noise, remove silence, remove audio from video, add transition, audio to video, repair M4A
- Video tools: compress, cut/split, merge, resize, rotate, stabilize, add audio, add background, add image, add text, add transition, add watermark, blur, brighten, change speed, increase volume, split screen, sync audio/video, repair MP4

## Phase 3 — Standalone Images & Non-Overlapping Ebooks

- Standalone image converters (no PDF): JPG, BMP, DNG, GIF, PNG, TIFF, WEBP
- Standalone image tools: blur, brighten, change GIF speed, change background, remove background, compress, cut/crop, extract from video, GIF to video, image to video, merge, resize, rotate, watermark
- Ebook converters (no PDF/DOCX): EPUB, AZW, AZW3, MOBI, RTF
- Ebook tools: change EPUB cover, compress EPUB, AZW3 conversion, CBZ/CBR conversion (no PDF), merge EPUB

## Phase 4 — Unit Converters

- Area, length, speed, temperature, time, time zone, volume, weight
- **Currency converter** — planned live reference rates via **Frankfurter API v2** (`https://api.frankfurter.dev/v2/`). Rates must never be hardcoded and must display the provider's rate date clearly labeled as reference rates, not real-time trading prices.
