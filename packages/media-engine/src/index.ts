export {
  runBinary,
  runFfmpeg,
  parseFfmpegProgressLine,
  checkBinaryAvailable,
  getAvailableEncoders,
  getAvailableMuxers,
  type FfmpegProgressEvent,
  type CommandResult,
  type RunCommandOptions,
} from "./ffmpeg/runner";

export { probeMedia, type ProbeOutput, type ProbeStream } from "./ffprobe/probe";
export {
  inspectImage,
  normalizeImage,
  runMagickAtomic,
} from "./imagemagick/image";
export {
  getImageMagickVersion,
  detectImageFormatCapabilities,
  isImageFormatDirectionSupported,
  type ImageFormatCapability,
  type ImageMagickCapabilityReport,
} from "./imagemagick/capabilities";
export {
  requiresAlphaFlattening,
  buildImageMetadataPolicyArgs,
} from "./imagemagick/metadata-policy";
export { readAudioMetadata } from "./metadata/audio-metadata";
export { buildVideoFilterChain, type VideoFilterOptions } from "./effects/video-effects";

export {
  embedCoverArt,
  type EmbedCoverArtInput,
  type EmbedCoverArtResult,
} from "./workflows/embed-cover-art";

export {
  createMusicVideo,
  type CreateMusicVideoInput,
  type CreateMusicVideoResult,
} from "./workflows/create-music-video";

export {
  inspectVideoForAudio,
  detectVideoToAudioCapabilities,
  extractAudioFromVideo,
  type ExtractAudioInput,
  type ExtractAudioResult,
} from "./workflows/extract-audio";

export {
  detectMediaConversionCapabilities,
  convertVideo,
  convertAudio,
  type ConvertVideoResult,
  type ConvertAudioResult,
} from "./workflows/convert-media";

export {
  chooseDefaultBlurFormat,
  buildBlurArgs,
  blurImage,
  type BlurImageResult,
} from "./workflows/blur-image";

export {
  buildBrightenArgs,
  brightenImage,
  type BrightenImageResult,
} from "./workflows/brighten-image";

export {
  getOrientedDimensions,
  buildCropArgs,
  cutImage,
  type CropImageResult,
} from "./workflows/cut-image";

export {
  buildResizeArgs,
  resizeImage,
  type ResizeImageResult,
} from "./workflows/resize-image";

export {
  isQuarterTurn,
  buildRotateArgs,
  rotateImage,
  type RotateImageResult,
} from "./workflows/rotate-image";

export {
  sanitizeWatermarkText,
  hexToRgba,
  buildWatermarkArgs,
  watermarkImage,
  type WatermarkImageResult,
} from "./workflows/watermark-image";

export {
  calculateMergeLayout,
  buildMergeArgs,
  mergeImages,
  type MergeLayoutPlan,
  type MergeImagesResult,
} from "./workflows/merge-images";

export {
  buildCompressArgs,
  compressImage,
  type CompressImageResult,
} from "./workflows/compress-image";

export {
  buildConvertImageArgs,
  convertImage,
  type ConvertImageResult,
} from "./workflows/convert-image";

export {
  registerSegmentationProvider,
  clearSegmentationProvider,
  getConfiguredSegmentationProvider,
  type SegmentationMaskResult,
  type SegmentationProvider,
} from "./segmentation/provider";

export {
  buildChangeBackgroundArgs,
  changeBackground,
  type ChangeBackgroundResult,
} from "./workflows/change-background";

export {
  removeBackground,
  type RemoveBackgroundResult,
} from "./workflows/remove-background";

export {
  buildStoreZip,
  buildSingleFrameArgs,
  buildIntervalFramesArgs,
  extractFromVideo,
  type ExtractFromVideoResult,
} from "./workflows/extract-from-video";

export {
  buildImageToVideoArgs,
  imageToVideo,
  type ImageToVideoResult,
} from "./workflows/image-to-video";

export {
  buildGifToVideoArgs,
  gifToVideo,
  type GifToVideoResult,
} from "./workflows/gif-to-video";

export {
  buildChangeGifSpeedArgs,
  changeGifSpeed,
  type ChangeGifSpeedResult,
} from "./workflows/change-gif-speed";
