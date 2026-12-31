import path from "node:path";
import {
  blurImage,
  brightenImage,
  changeBackground,
  changeGifSpeed,
  compressImage,
  convertAudio,
  convertImage,
  convertVideo,
  createMusicVideo,
  cutImage,
  embedCoverArt,
  extractAudioFromVideo,
  extractFromVideo,
  gifToVideo,
  imageToVideo,
  mergeImages,
  removeBackground,
  resizeImage,
  rotateImage,
  watermarkImage,
} from "@convertonlinething/media-engine";
import {
  AUDIO_FORMAT_META,
  AUDIO_FORMAT_STRATEGIES,
  sanitizeFilename,
  VIDEO_FORMAT_STRATEGIES,
  type AddImageToMp3Options,
  type BlurImageOptions,
  type BrightenImageOptions,
  type ChangeBackgroundOptions,
  type ChangeGifSpeedOptions,
  type CompressImageOptions,
  type ConvertAudioOptions,
  type ConvertImageOptions,
  type ConvertVideoOptions,
  type CropImageOptions,
  type ExtractFromVideoOptions,
  type GifToVideoOptions,
  type ImageToVideoOptions,
  type MergeImagesOptions,
  type RemoveBackgroundOptions,
  type ResizeImageOptions,
  type RotateImageOptions,
  type VideoToAudioOptions,
  type WatermarkImageOptions,
} from "@convertonlinething/shared";
import type { ProcessorConfig } from "../config/env";
import type { InternalJobRecord, JobManager } from "../services/job-manager";
import type { StorageAdapter } from "../services/storage";

export async function executeJob(
  job: InternalJobRecord,
  jobManager: JobManager,
  storage: StorageAdapter,
  config: ProcessorConfig,
): Promise<void> {
  const baseName = sanitizeFilename(
    job.originalAudioName.replace(/\.[^.]+$/, ""),
    "convertonlinething-output",
  );

  try {
    jobManager.updateProgress(job.id, 10, "preparing", "Preparing media files...");

    if (job.toolId === "change-gif-speed") {
      if (!job.imagePath) throw new Error("Missing uploaded GIF file.");
      const options = job.options as ChangeGifSpeedOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-${options.speed}x`;

      const result = await changeGifSpeed({
        gifPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: `${requestedBase}.gif`,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          durationSeconds: result.durationSeconds,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "gif-to-video") {
      if (!job.imagePath) throw new Error("Missing uploaded GIF file.");
      const options = job.options as GifToVideoOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-video`;

      const result = await gifToVideo({
        gifPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: `${requestedBase}.mp4`,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          durationSeconds: result.durationSeconds,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "image-to-video") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as ImageToVideoOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-video`;

      const result = await imageToVideo({
        imagePath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: `${requestedBase}.mp4`,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          durationSeconds: result.durationSeconds,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "extract-from-video") {
      if (!job.videoPath) throw new Error("Missing uploaded video file.");
      const options = job.options as ExtractFromVideoOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-frame`;

      const result = await extractFromVideo({
        videoPath: job.videoPath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename =
        result.format === "zip"
          ? `${requestedBase}-frames.zip`
          : `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "remove-background") {
      if (!job.imagePath) throw new Error("Missing uploaded photo file.");
      const options = job.options as RemoveBackgroundOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-nobg`;

      const result = await removeBackground({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "change-background") {
      if (!job.imagePath) throw new Error("Missing uploaded photo file.");
      const options = job.options as ChangeBackgroundOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-background`;

      const result = await changeBackground({
        inputPath: job.imagePath,
        backgroundImagePath: job.backgroundImagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "convert-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as ConvertImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-converted`;

      const result = await convertImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "compress-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as CompressImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-compressed`;

      const result = await compressImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes: result.outputSizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "merge-images") {
      if (!job.imagePaths || job.imagePaths.length < 2) {
        throw new Error("At least 2 uploaded images are required to merge.");
      }
      const options = job.options as MergeImagesOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), "merged-images")
        : "merged-images";

      const result = await mergeImages({
        imagePaths: job.imagePaths,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "watermark-image") {
      if (!job.imagePath) throw new Error("Missing uploaded base image file.");
      const options = job.options as WatermarkImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-watermarked`;

      const result = await watermarkImage({
        inputPath: job.imagePath,
        logoPath: job.logoPath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "rotate-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as RotateImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-rotated`;

      const result = await rotateImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "resize-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as ResizeImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-${options.width}x${options.height}`;

      const result = await resizeImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "cut-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as CropImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-cropped`;

      const result = await cutImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "brighten-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as BrightenImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-brightened`;

      const result = await brightenImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "blur-image") {
      if (!job.imagePath) throw new Error("Missing uploaded image file.");
      const options = job.options as BlurImageOptions;
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-blurred`;

      const result = await blurImage({
        inputPath: job.imagePath,
        outputDir: job.workDir,
        outputBaseName: requestedBase,
        options,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      const outputFilename = `${requestedBase}${result.extension}`;
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "audio-converter") {
      if (!job.audioPath) throw new Error("Missing uploaded audio file.");
      const options = job.options as ConvertAudioOptions;
      const strat = AUDIO_FORMAT_STRATEGIES[options.targetFormat];
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-converted`;
      const outputFilename = `${requestedBase}${strat.extension}`;
      const outputPath = path.join(job.workDir, outputFilename);

      const result = await convertAudio({
        inputPath: job.audioPath,
        outputPath,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 93 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          durationSeconds: result.durationSeconds,
          sampleRate: result.sampleRate,
          channels: result.channels,
          codec: result.codec,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "video-converter") {
      if (!job.videoPath) throw new Error("Missing uploaded video file.");
      const options = job.options as ConvertVideoOptions;
      const strat = VIDEO_FORMAT_STRATEGIES[options.targetFormat];
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-converted`;
      const outputFilename = `${requestedBase}${strat.extension}`;
      const outputPath = path.join(job.workDir, outputFilename);

      const result = await convertVideo({
        inputPath: job.videoPath,
        outputPath,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 93 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(
        job.id,
        result.outputPath,
        {
          filename: outputFilename,
          mimeType: result.mimeType,
          format: result.format,
          sizeBytes,
          durationSeconds: result.durationSeconds,
          width: result.width,
          height: result.height,
        },
        result.warnings,
      );
      return;
    }

    if (job.toolId === "video-to-audio") {
      if (!job.videoPath) {
        throw new Error("Missing uploaded video file.");
      }
      const options = job.options as VideoToAudioOptions;
      const meta = AUDIO_FORMAT_META[options.outputFormat];
      const requestedBase = options.outputFilename
        ? sanitizeFilename(options.outputFilename.replace(/\.[^.]+$/, ""), baseName)
        : `${baseName}-audio`;
      const outputFilename = `${requestedBase}${meta.extension}`;
      const outputPath = path.join(job.workDir, outputFilename);

      const result = await extractAudioFromVideo({
        videoPath: job.videoPath,
        outputPath,
        options,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 93 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(job.id, result.outputPath, {
        filename: outputFilename,
        mimeType: result.mimeType,
        format: result.format,
        sizeBytes,
        durationSeconds: result.durationSeconds,
        sampleRate: result.sampleRate,
        channels: result.channels,
        codec: result.codec,
      });
      return;
    }

    const options = job.options as AddImageToMp3Options;
    if (!job.audioPath || !job.imagePath) {
      throw new Error("Both an MP3 audio file and an image file are required.");
    }

    if (options.mode === "embed-cover") {
      const outputFilename = `${baseName}-cover.mp3`;
      const outputPath = path.join(job.workDir, outputFilename);

      const result = await embedCoverArt({
        audioPath: job.audioPath,
        imagePath: job.imagePath,
        outputPath,
        workDir: job.workDir,
        metadata: options.metadata,
        backgroundColor: options.backgroundColor,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 90 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(job.id, result.outputPath, {
        filename: outputFilename,
        mimeType: "audio/mpeg",
        format: "mp3",
        sizeBytes,
        durationSeconds: result.durationSeconds,
        hasCoverArt: result.hasCoverArt,
      });
    } else {
      const outputFilename = `${baseName}-video.mp4`;
      const outputPath = path.join(job.workDir, outputFilename);

      const result = await createMusicVideo({
        audioPath: job.audioPath,
        imagePath: job.imagePath,
        outputPath,
        workDir: job.workDir,
        video: options.video,
        metadata: options.metadata,
        ffmpegPath: config.ffmpegPath,
        ffprobePath: config.ffprobePath,
        magickPath: config.magickPath,
        signal: job.abortController.signal,
        onProgress: (pct, message) => {
          const stage = pct >= 93 ? "finalizing" : "processing";
          jobManager.updateProgress(job.id, pct, stage, message);
        },
      });

      const sizeBytes = await storage.fileSize(result.outputPath);
      jobManager.markCompleted(job.id, result.outputPath, {
        filename: outputFilename,
        mimeType: "video/mp4",
        format: "mp4",
        sizeBytes,
        durationSeconds: result.durationSeconds,
        width: result.width,
        height: result.height,
      });
    }
  } catch (err) {
    if (job.status === "cancelled") return;
    const message =
      err instanceof Error
        ? err.message
        : "Media processing failed. Please verify your files and try again.";
    jobManager.markFailed(job.id, message);
  } finally {
    // Delete original uploaded inputs and intermediate files immediately after processing.
    if (job.audioPath) await storage.removeFile(job.audioPath);
    if (job.imagePath) await storage.removeFile(job.imagePath);
    if (job.imagePaths) {
      for (const p of job.imagePaths) {
        await storage.removeFile(p);
      }
    }
    if (job.logoPath) await storage.removeFile(job.logoPath);
    if (job.backgroundImagePath) await storage.removeFile(job.backgroundImagePath);
    if (job.videoPath) await storage.removeFile(job.videoPath);
    await storage.removeFile(path.join(job.workDir, "normalized-cover.jpg"));
    await storage.removeFile(path.join(job.workDir, "normalized-frame.png"));
  }
}
