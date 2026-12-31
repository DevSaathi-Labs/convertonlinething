export type ToolCategory = "audio" | "video" | "image";

export type ToolStatus = "available" | "coming-soon" | "under-development";

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  group: "converter" | "tool";
  description: string;
  inputFormats: string[];
  outputFormats: string[];
  supportedOperations?: string[];
  supportedOptions: string[];
  status: ToolStatus;
  route: string;
  keywords: string[];
}

export const CATEGORY_META: Record<
  ToolCategory,
  { label: string; description: string; anchor: string }
> = {
  audio: {
    label: "Audio",
    description: "Cover art embedding, music videos, audio extraction and format conversion.",
    anchor: "audio",
  },
  video: {
    label: "Video",
    description: "Format converters and editing workflows for MP4, MKV, MOV, WebM and more.",
    anchor: "video",
  },
  image: {
    label: "Images",
    description: "Convert, resize, rotate, compress and transform standalone image files.",
    anchor: "image",
  },
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeConverter(
  category: ToolCategory,
  format: string,
  allFormats: string[],
): ToolDefinition {
  const lower = format.toLowerCase();
  const id = `${category}-convert-${slugify(format)}`;
  return {
    id,
    name: `${format} Converter`,
    category,
    group: "converter",
    description: `Convert ${category} files to and from ${format} format.`,
    inputFormats: allFormats.filter((f) => f !== format),
    outputFormats: [format],
    supportedOptions: ["Format conversion"],
    status: "coming-soon",
    route: `/tools#${id}`,
    keywords: [lower, `${lower} converter`, `convert ${lower}`, category],
  };
}

function makePlannedTool(
  category: ToolCategory,
  name: string,
  description: string,
  inputFormats: string[],
  outputFormats: string[],
  extraKeywords: string[] = [],
  route?: string,
): ToolDefinition {
  const id = `${category}-${slugify(name)}`;
  return {
    id,
    name,
    category,
    group: "tool",
    description,
    inputFormats,
    outputFormats,
    supportedOptions: [],
    status: "coming-soon",
    route: route ?? `/tools#${id}`,
    keywords: [name.toLowerCase(), category, ...extraKeywords],
  };
}

// Standalone media formats only — PDF and document formats belong exclusively to ParisarLekhan.
const VIDEO_FORMATS = ["MP4", "3GP", "AVI", "FLV", "MKV", "MOV", "WEBM", "WMV"];
const AUDIO_FORMATS = ["MP3", "AIFF", "ALAC", "AMR", "FLAC", "M4A", "M4R", "OGG", "OPUS", "WAV", "WMA"];
const IMAGE_FORMATS = ["JPG", "BMP", "GIF", "PNG", "TIFF", "WEBP"];

export const TOOLS: ToolDefinition[] = [
  // Primary active workflow
  {
    id: "add-image-to-mp3",
    name: "Add Image to MP3",
    category: "audio",
    group: "tool",
    description:
      "Turn your music and favourite image into an MP3 with album artwork or a shareable MP4 music video.",
    inputFormats: ["MP3", "JPG", "PNG", "GIF", "BMP", "WEBP", "TIFF", "HEIC", "PSD"],
    outputFormats: ["MP3", "MP4"],
    status: "available",
    route: "/tools/add-image-to-mp3",
    keywords: [
      "mp3",
      "cover art",
      "album art",
      "add image to mp3",
      "music video",
      "audio to video",
      "id3",
      "apic",
      "mp4",
    ],
    supportedOptions: [
      "Embed cover art (ID3v2.3 APIC + ID3v1)",
      "MP3 metadata editor",
      "MP4 music video (16:9, 9:16, 1:1)",
      "Duration presets",
      "Image positioning",
      "Zoom, pan, rotate, blur, pixelate & fade effects",
      "Background color fill",
    ],
  },

  // Audio tools (distinct from PDF operations)
  {
    id: "audio-converter",
    name: "Audio Converter",
    category: "audio",
    group: "converter",
    description:
      "Convert between capability-verified audio formats including MP3, WAV, FLAC, M4A, M4R, ALAC, AIFF, OGG, Opus, AMR and WMA.",
    inputFormats: AUDIO_FORMATS,
    outputFormats: AUDIO_FORMATS,
    status: "under-development",
    route: "/tools/audio-converter",
    keywords: ["audio converter", "convert audio", "mp3", "wav", "flac", "m4a", "opus", "ogg"],
    supportedOptions: ["Capability-gated encoders/muxers", "Bitrate", "Sample rate", "Channels"],
  },
  {
    id: "video-converter",
    name: "Video Converter",
    category: "video",
    group: "converter",
    description:
      "Convert between capability-verified video containers including MP4, MKV, MOV, WebM, AVI, FLV, 3GP and WMV.",
    inputFormats: VIDEO_FORMATS,
    outputFormats: VIDEO_FORMATS,
    status: "under-development",
    route: "/tools/video-converter",
    keywords: ["video converter", "convert video", "mp4", "mkv", "mov", "webm", "avi", "flv", "3gp", "wmv"],
    supportedOptions: ["Capability-gated encoders/muxers", "Quality presets", "Resolution (no upscale)"],
  },
  {
    id: "audio-extract-audio-from-video",
    name: "Video to Audio",
    category: "audio",
    group: "tool",
    description:
      "Extract clean MP3, WAV, M4A, FLAC or OGG/Opus audio tracks from MP4, MOV, MKV, WebM and other videos.",
    inputFormats: VIDEO_FORMATS,
    outputFormats: ["MP3", "WAV", "M4A", "FLAC", "OGG"],
    supportedOperations: ["extract-audio", "trim", "audio-stream-select"],
    status: "under-development",
    route: "/tools/video-to-audio",
    keywords: [
      "video to audio",
      "video to mp3",
      "extract audio",
      "mp4 to mp3",
      "extract audio from video",
      "audio",
      "video",
    ],
    supportedOptions: [
      "MP3, WAV, M4A/AAC, FLAC, OGG/Opus (capability-gated)",
      "Bitrate & sample rate controls",
      "Mono / stereo / preserve channels",
      "Start & end trimming",
      "Multi-audio track selection",
    ],
  },
  makePlannedTool("audio", "Add transition", "Add fade-in, fade-out or crossfade transitions.", AUDIO_FORMATS, ["MP3"]),
  makePlannedTool("audio", "Audio to video", "Turn an audio clip into a shareable video.", AUDIO_FORMATS, ["MP4"]),
  makePlannedTool("audio", "Change speed", "Speed up or slow down audio tracks.", AUDIO_FORMATS, ["MP3"]),
  makePlannedTool("audio", "Compress audio", "Shrink MP3 and audio file sizes for easier sharing.", AUDIO_FORMATS, ["MP3"], ["compress mp3"]),
  makePlannedTool("audio", "Cut audio", "Trim or split sections from an audio recording.", AUDIO_FORMATS, ["MP3"], ["split audio", "trim audio"]),
  makePlannedTool("audio", "Increase volume", "Normalize or boost audio loudness.", AUDIO_FORMATS, ["MP3"]),
  makePlannedTool("audio", "Merge audio", "Join multiple audio tracks sequentially.", AUDIO_FORMATS, ["MP3"]),
  makePlannedTool("audio", "Mix audio", "Layer multiple audio tracks together.", AUDIO_FORMATS, ["MP3"]),
  makePlannedTool("audio", "Remove audio from video", "Strip audio tracks to produce a silent video.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("audio", "Remove noise", "Reduce background hiss and hum in recordings.", AUDIO_FORMATS, ["MP3", "WAV"]),
  makePlannedTool("audio", "Remove silence", "Automatically trim long silent pauses.", AUDIO_FORMATS, ["MP3", "WAV"]),
  makePlannedTool("audio", "Repair M4A", "Attempt recovery on corrupted M4A containers.", ["M4A"], ["M4A"]),

  // Audio converters
  ...AUDIO_FORMATS.map((fmt) => makeConverter("audio", fmt, AUDIO_FORMATS)),

  // Video tools (distinct from PDF operations)
  makePlannedTool("video", "Add audio", "Mix or replace the audio track of a video.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Add background", "Place a video onto a custom solid or image background.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Add image", "Overlay a logo or image onto a video.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Add text", "Burn titles, captions or labels onto a video.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Add transition", "Insert smooth transitions between video clips.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Add watermark", "Protect videos with a text or image watermark.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Blur video", "Apply a blur filter across a video or region.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Brighten video", "Adjust brightness and contrast in video clips.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Change speed", "Speed up or slow down video playback.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Compress video", "Reduce video file size while keeping quality.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Cut video", "Trim or split start and end points of a video clip.", VIDEO_FORMATS, ["MP4"], ["split video", "trim video"]),
  makePlannedTool("video", "Merge video", "Combine multiple video clips into one file.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Resize video", "Change resolution and aspect ratio cleanly.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Rotate video", "Rotate or flip video orientation.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Stabilize video", "Reduce camera shake in handheld footage.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Increase volume", "Boost quiet audio inside a video file.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Split screen", "Place two videos side-by-side or stacked.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Synchronize audio/video", "Shift audio offset to fix out-of-sync playback.", VIDEO_FORMATS, ["MP4"]),
  makePlannedTool("video", "Repair MP4", "Attempt container recovery on damaged MP4 files.", ["MP4"], ["MP4"]),

  // Video converters
  ...VIDEO_FORMATS.map((fmt) => makeConverter("video", fmt, VIDEO_FORMATS)),

  // Standalone image tools (image files only — no PDF)
  {
    id: "image-blur-image",
    name: "Blur image",
    category: "image",
    group: "tool",
    description:
      "Soften standalone raster images with adjustable Gaussian blur while preserving dimensions, alpha and color profiles.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["gaussian-blur"],
    status: "under-development",
    route: "/tools/blur-image",
    keywords: ["blur", "blur image", "gaussian blur", "soften image", "image"],
    supportedOptions: [
      "Adjustable Gaussian blur strength (low/medium/high)",
      "Before/after comparison preview",
      "Alpha preservation & matte color flattening",
      "Optional metadata stripping",
    ],
  },
  {
    id: "image-brighten-image",
    name: "Brighten image",
    category: "image",
    group: "tool",
    description:
      "Adjust brightness/exposure and optional contrast for standalone images while preserving dimensions, alpha and color profiles.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["brightness-contrast"],
    status: "under-development",
    route: "/tools/brighten-image",
    keywords: ["brighten", "brighten image", "exposure", "brightness", "contrast", "image"],
    supportedOptions: [
      "Brightness adjustment (-50 to +50, 0 neutral)",
      "Optional contrast adjustment (-50 to +50, 0 neutral)",
      "Before/after comparison preview",
      "Alpha preservation & ICC color profile policy",
    ],
  },
  {
    id: "image-change-gif-speed",
    name: "Change GIF speed",
    category: "image",
    group: "tool",
    description:
      "Speed up or slow down animated GIFs (0.25×–3×) by adjusting per-frame delays while preserving frames, transparency, and loop count.",
    inputFormats: ["GIF"],
    outputFormats: ["GIF"],
    supportedOperations: ["change-gif-speed"],
    status: "under-development",
    route: "/tools/change-gif-speed",
    keywords: ["change gif speed", "gif speed", "speed up gif", "slow down gif", "animated gif"],
    supportedOptions: [
      "Presets: 0.25×, 0.5×, 0.75×, 1×, 1.25×, 1.5×, 2×, 3×",
      "Centisecond delay rounding with 2 cs (20 ms) minimum clamp",
      "Preserve original loop count, loop forever, or play once",
    ],
  },
  {
    id: "image-change-background",
    name: "Change background",
    category: "image",
    group: "tool",
    description:
      "Replace photo backgrounds using local foreground segmentation and compositing (solid color, transparent PNG/WebP, or background image).",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG"],
    supportedOperations: ["change-background"],
    status: "under-development",
    route: "/tools/change-background",
    keywords: [
      "change background",
      "replace background",
      "background",
      "cutout",
      "segmentation",
      "image",
    ],
    supportedOptions: [
      "Solid color, transparent (PNG/WebP), or uploaded background image",
      "Edge feathering (0–8 px)",
      "Subject scale & X/Y offset",
      "Local ONNX provider required (docs/IMAGE_SEGMENTATION.md)",
    ],
  },
  {
    id: "image-remove-background",
    name: "Remove background",
    category: "image",
    group: "tool",
    description:
      "Isolate subjects onto a real transparent PNG or WebP using the shared local segmentation provider.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP"],
    supportedOperations: ["remove-background"],
    status: "under-development",
    route: "/tools/remove-background",
    keywords: ["remove background", "transparent background", "cutout", "bg remover", "image"],
    supportedOptions: [
      "Transparent PNG or WebP output only",
      "Edge feathering (0–8 px)",
      "Checker / white / dark preview backdrop toggles",
      "Shared local ONNX provider required (docs/IMAGE_SEGMENTATION.md)",
    ],
  },
  {
    id: "image-compress-image",
    name: "Compress image",
    category: "image",
    group: "tool",
    description:
      "Optimize standalone image file sizes with format-aware JPEG, WebP, PNG, TIFF and GIF controls plus truthful byte-size reporting.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["JPG", "WEBP", "PNG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["compress-image"],
    status: "under-development",
    route: "/tools/compress-image",
    keywords: ["compress image", "optimize image", "shrink image", "reduce image size", "image"],
    supportedOptions: [
      "Format-aware JPEG/WebP/PNG/TIFF/GIF controls",
      "Optional max-dimension resize",
      "Optional privacy metadata strip (keeps ICC)",
      "Real input vs output size reporting",
    ],
  },
  {
    id: "image-cut-image",
    name: "Cut image",
    category: "image",
    group: "tool",
    description:
      "Crop standalone images to exact pixel dimensions or aspect ratios while preserving alpha and color profiles.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["crop-image"],
    status: "under-development",
    route: "/tools/cut-image",
    keywords: ["cut image", "crop image", "crop", "cut", "aspect ratio", "image"],
    supportedOptions: [
      "Aspect presets: Free, 1:1, 4:3, 3:2, 16:9, 9:16, Original",
      "Draggable crop box & exact pixel X/Y/Width/Height inputs",
      "EXIF orientation aware",
      "Alpha preservation & ICC color profile policy",
    ],
  },
  {
    id: "image-extract-from-video",
    name: "Extract from video",
    category: "image",
    group: "tool",
    description:
      "Extract a single still frame at a precise timestamp or a bounded interval sequence as a ZIP archive (PNG, JPG, or WebP).",
    inputFormats: VIDEO_FORMATS,
    outputFormats: ["PNG", "JPG", "WEBP", "ZIP"],
    supportedOperations: ["extract-single-frame", "extract-interval-zip"],
    status: "under-development",
    route: "/tools/extract-from-video",
    keywords: ["extract from video", "video to image", "screenshot video", "frames", "video frame"],
    supportedOptions: [
      "Single frame with accurate two-stage FFmpeg seeking",
      "Interval extraction with bounded cap (up to 60 frames) as ZIP",
      "PNG, JPG, or WebP output with quality control",
      "Video preview scrubber synced to timestamp",
    ],
  },
  {
    id: "image-gif-to-video",
    name: "GIF to video",
    category: "image",
    group: "tool",
    description:
      "Convert animated GIFs into H.264 MP4 videos with transparency flattening, bounded loop repeat, and 16:9/9:16/1:1 framing.",
    inputFormats: ["GIF"],
    outputFormats: ["MP4"],
    supportedOperations: ["gif-to-video"],
    status: "under-development",
    route: "/tools/gif-to-video",
    keywords: ["gif to video", "gif to mp4", "convert gif to mp4", "animated gif", "video"],
    supportedOptions: [
      "16:9, 9:16, 1:1 canvas (720p or 1080p)",
      "Fit with background color or fill/crop",
      "Transparency flattened onto chosen background color",
      "Match GIF timing or constant 24/30/60 fps",
      "Bounded loop repeat count (1–10)",
    ],
  },
  {
    id: "image-image-to-video",
    name: "Image to video",
    category: "image",
    group: "tool",
    description:
      "Turn a standalone still image into an H.264 MP4 clip with 16:9/9:16/1:1 canvas presets, fit/fill modes, and FFmpeg zoom/pan motion.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["MP4"],
    supportedOperations: ["image-to-video"],
    status: "under-development",
    route: "/tools/image-to-video",
    keywords: ["image to video", "photo to video", "jpg to mp4", "png to mp4", "ken burns"],
    supportedOptions: [
      "16:9, 9:16, 1:1 canvas (720p or 1080p)",
      "Fit with background color or fill/crop",
      "Duration presets (3–30s) or custom (1–60s)",
      "Static, zoom-in/out, pan left/right/up/down",
      "24, 30, or 60 fps (no audio track)",
    ],
  },
  {
    id: "image-merge-images",
    name: "Merge images",
    category: "image",
    group: "tool",
    description:
      "Combine multiple standalone images into a horizontal strip, vertical strip, or balanced grid (not PDF merge).",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["merge-images"],
    status: "under-development",
    route: "/tools/merge-images",
    keywords: ["merge images", "combine images", "collage", "stitch images", "grid", "image"],
    supportedOptions: [
      "Up to 20 images (add, remove, reorder)",
      "Horizontal strip, vertical strip, or grid (auto/1–6 columns)",
      "Spacing/gap, outer padding & background/transparent fill",
      "Proportional fit (no stretching) & pre-flight pixel limits",
    ],
  },
  {
    id: "image-resize-image",
    name: "Resize image",
    category: "image",
    group: "tool",
    description:
      "Scale standalone images by exact pixels or percentage with Lanczos resampling and aspect-ratio lock enabled by default.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["resize-image"],
    status: "under-development",
    route: "/tools/resize-image",
    keywords: ["resize", "resize image", "scale image", "dimensions", "image"],
    supportedOptions: [
      "Pixel width/height with aspect lock (default on)",
      "Percentage scaling (10%–400%)",
      "Fit, cover/crop, or explicit stretch (distortion warning)",
      "Alpha preservation & ICC color profile policy",
    ],
  },
  {
    id: "image-rotate-image",
    name: "Rotate image",
    category: "image",
    group: "tool",
    description:
      "Rotate standalone photos by 90°, 180°, or custom angles, or flip horizontally/vertically with EXIF-safe orientation.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["rotate-image", "flip-image"],
    status: "under-development",
    route: "/tools/rotate-image",
    keywords: ["rotate", "rotate image", "flip image", "mirror", "orientation", "image"],
    supportedOptions: [
      "Rotate left 90°, right 90°, 180° & custom angle (-360° to +360°)",
      "Horizontal & vertical flip",
      "Transparent or solid corner fill",
      "EXIF orientation reset (prevents double rotation)",
    ],
  },
  {
    id: "image-watermark-image",
    name: "Watermark image",
    category: "image",
    group: "tool",
    description:
      "Apply custom text or transparent logo watermarks onto standalone images with position presets, scale and opacity.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "WEBP", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["watermark-text", "watermark-logo"],
    status: "under-development",
    route: "/tools/watermark-image",
    keywords: ["watermark", "watermark image", "logo watermark", "text watermark", "image"],
    supportedOptions: [
      "Text watermark (allowlisted fonts, size, color, opacity)",
      "Logo watermark (scale, opacity, transparency preserved)",
      "7 position presets & safe margin",
      "Output format selector & alpha flattening policy",
    ],
  },

  // Standalone image converters (no PDF)
  ...IMAGE_FORMATS.filter(
    (fmt) =>
      fmt !== "JPG" &&
      fmt !== "BMP" &&
      fmt !== "PNG" &&
      fmt !== "TIFF" &&
      fmt !== "WEBP" &&
      fmt !== "GIF",
  ).map((fmt) => makeConverter("image", fmt, IMAGE_FORMATS)),
  {
    id: "image-convert-gif",
    name: "GIF Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported still images to GIF (256-color palette) or export selected GIF frames to PNG, JPG, WebP, TIFF or BMP.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["GIF", "PNG", "JPG", "WEBP", "TIFF", "BMP"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/gif-converter",
    keywords: ["gif", "gif converter", "gif to png", "gif to jpg", "png to gif", "convert gif"],
    supportedOptions: [
      "Frame selector for multi-frame GIF",
      "1-bit alpha / matte color flattening",
      "256-color indexed GIF output",
    ],
  },
  {
    id: "image-convert-webp",
    name: "WEBP Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported standalone images to and from WebP with quality control, alpha preservation and frame selection.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["WEBP", "PNG", "JPG", "TIFF", "BMP", "GIF"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/webp-converter",
    keywords: ["webp", "webp converter", "webp to png", "webp to jpg", "png to webp", "convert webp"],
    supportedOptions: ["WebP quality (10–100)", "Alpha preservation", "Frame selector"],
  },
  {
    id: "image-convert-tiff",
    name: "TIFF Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported standalone images to and from TIFF with lossless LZW compression, alpha preservation and page selection.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["TIFF", "PNG", "JPG", "WEBP", "BMP", "GIF"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/tiff-converter",
    keywords: ["tiff", "tif", "tiff converter", "tiff to png", "tiff to jpg", "convert tiff"],
    supportedOptions: ["Lossless LZW compression", "Alpha & ICC preservation", "Page selector"],
  },
  {
    id: "image-convert-png",
    name: "PNG Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported standalone images to lossless PNG (preserving transparency) or convert PNG to other formats.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["PNG", "JPG", "WEBP", "TIFF", "BMP", "GIF"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/png-converter",
    keywords: ["png", "png converter", "jpg to png", "png to jpg", "convert png", "transparent"],
    supportedOptions: ["Lossless PNG encoding", "Alpha preservation", "Frame/page selector"],
  },
  {
    id: "image-convert-bmp",
    name: "BMP Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported standalone images to and from uncompressed BMP with explicit matte-color alpha flattening.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["BMP", "PNG", "JPG", "WEBP", "TIFF", "GIF"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/bmp-converter",
    keywords: ["bmp", "bitmap", "bmp converter", "png to bmp", "bmp to jpg", "convert bmp"],
    supportedOptions: ["Uncompressed RGB output", "Matte color alpha flattening", "Frame/page selector"],
  },
  {
    id: "image-convert-jpg",
    name: "JPG Converter",
    category: "image",
    group: "converter",
    description:
      "Convert supported standalone image formats to and from JPG with quality control and explicit alpha flattening.",
    inputFormats: IMAGE_FORMATS,
    outputFormats: ["JPG", "PNG", "WEBP", "TIFF", "BMP", "GIF"],
    supportedOperations: ["convert-image"],
    status: "under-development",
    route: "/tools/jpg-converter",
    keywords: ["jpg", "jpeg", "jpg converter", "png to jpg", "jpg to png", "convert jpg"],
    supportedOptions: ["JPG quality (10–100)", "Matte color alpha flattening", "Frame/page selector"],
  },
];

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.id === id);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function searchTools(query: string, category?: ToolCategory): ToolDefinition[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized && !category) return TOOLS;

  return TOOLS.filter((tool) => {
    if (category && tool.category !== category) return false;
    if (!normalized) return true;
    const haystack = [
      tool.name,
      tool.description,
      tool.category,
      ...tool.keywords,
      ...tool.inputFormats,
      ...tool.outputFormats,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
