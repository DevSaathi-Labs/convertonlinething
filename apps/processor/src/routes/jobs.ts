import type { FastifyInstance } from "fastify";
import {
  addImageToMp3OptionsSchema,
  blurImageOptionsSchema,
  brightenImageOptionsSchema,
  changeBackgroundOptionsSchema,
  changeGifSpeedOptionsSchema,
  compressImageOptionsSchema,
  convertAudioOptionsSchema,
  convertImageOptionsSchema,
  convertVideoOptionsSchema,
  cropImageOptionsSchema,
  extractFromVideoOptionsSchema,
  gifToVideoOptionsSchema,
  imageToVideoOptionsSchema,
  MERGE_IMAGES_MAX_COUNT,
  MERGE_IMAGES_MIN_COUNT,
  mergeImagesOptionsSchema,
  removeBackgroundOptionsSchema,
  resizeImageOptionsSchema,
  rotateImageOptionsSchema,
  videoToAudioOptionsSchema,
  watermarkImageOptionsSchema,
} from "@convertonlinething/shared";
import {
  inspectImage,
  inspectVideoForAudio,
  readAudioMetadata,
} from "@convertonlinething/media-engine";
import type { ProcessorConfig } from "../config/env";
import type { JobManager } from "../services/job-manager";
import type { ProgressService } from "../services/progress";
import type { StorageAdapter } from "../services/storage";
import { saveMultipartStream, type StreamedUpload } from "../services/upload";

export function registerJobRoutes(
  app: FastifyInstance,
  config: ProcessorConfig,
  jobManager: JobManager,
  progress: ProgressService,
  storage: StorageAdapter,
): void {
  app.post("/v1/jobs", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let audioUpload: StreamedUpload | undefined;
    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";
    let totalBytes = 0;

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          const remaining = config.maxJobSizeBytes - totalBytes;
          if (part.fieldname === "audio") {
            audioUpload = await saveMultipartStream(part, workDir, "audio", remaining);
            totalBytes += audioUpload.sizeBytes;
          } else if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(part, workDir, "image", remaining);
            totalBytes += imageUpload.sizeBytes;
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!audioUpload || !imageUpload) {
        throw new Error("Both an MP3 audio file and an image file are required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : { mode: "embed-cover" };
      } catch {
        throw new Error("Conversion options payload is not valid JSON.");
      }

      const validatedOptions = addImageToMp3OptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid conversion options.",
        );
      }

      // Authoritative decoder validation before queueing the job.
      await readAudioMetadata(audioUpload.filePath, {
        ffprobePath: config.ffprobePath,
      });
      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        options: validatedOptions.data,
        audioPath: audioUpload.filePath,
        imagePath: imageUpload.filePath,
        originalAudioName: audioUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create conversion job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/video-to-audio", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let videoUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "video") {
            videoUpload = await saveMultipartStream(
              part,
              workDir,
              "video",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!videoUpload) {
        throw new Error("A supported video file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : { outputFormat: "mp3" };
      } catch {
        throw new Error("Conversion options payload is not valid JSON.");
      }

      const validatedOptions = videoToAudioOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid conversion options.",
        );
      }

      const inspection = await inspectVideoForAudio(videoUpload.filePath, {
        ffprobePath: config.ffprobePath,
      });

      if (inspection.audioStreams.length === 0) {
        throw new Error("This video does not contain a usable audio stream.");
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "video-to-audio",
        options: validatedOptions.data,
        videoPath: videoUpload.filePath,
        originalAudioName: videoUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create Video to Audio job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/convert-audio", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let audioUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "audio") {
            audioUpload = await saveMultipartStream(
              part,
              workDir,
              "any-audio",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!audioUpload) {
        throw new Error("A supported audio file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : { targetFormat: "mp3" };
      } catch {
        throw new Error("Conversion options payload is not valid JSON.");
      }

      const validatedOptions = convertAudioOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid audio conversion options.",
        );
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "audio-converter",
        options: validatedOptions.data,
        audioPath: audioUpload.filePath,
        originalAudioName: audioUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create audio conversion job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/convert-video", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let videoUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "video") {
            videoUpload = await saveMultipartStream(
              part,
              workDir,
              "video",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!videoUpload) {
        throw new Error("A supported video file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : { targetFormat: "mp4" };
      } catch {
        throw new Error("Conversion options payload is not valid JSON.");
      }

      const validatedOptions = convertVideoOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid video conversion options.",
        );
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "video-converter",
        options: validatedOptions.data,
        videoPath: videoUpload.filePath,
        originalAudioName: videoUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create video conversion job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/change-gif-speed", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("An animated GIF file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("GIF speed options payload is not valid JSON.");
      }

      const validatedOptions = changeGifSpeedOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid GIF speed options.",
        );
      }

      const info = await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });
      if (info.format.toUpperCase() !== "GIF") {
        throw new Error(`Expected a GIF file, but detected ${info.format}.`);
      }
      if (info.frameCount <= 1) {
        throw new Error(
          "This GIF contains only 1 frame (static). Speed adjustment requires an animated GIF with 2 or more frames.",
        );
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "change-gif-speed",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create change GIF speed job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/gif-to-video", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A GIF file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("GIF to video options payload is not valid JSON.");
      }

      const validatedOptions = gifToVideoOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid GIF to video options.",
        );
      }

      const info = await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });
      if (info.format.toUpperCase() !== "GIF") {
        throw new Error(`Expected a GIF file, but detected ${info.format}.`);
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "gif-to-video",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create GIF to video job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/image-to-video", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Image to video options payload is not valid JSON.");
      }

      const validatedOptions = imageToVideoOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid image to video options.",
        );
      }

      await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "image-to-video",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create image to video job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/extract-from-video", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let videoUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "video") {
            videoUpload = await saveMultipartStream(
              part,
              workDir,
              "video",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!videoUpload) {
        throw new Error("A supported video file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Frame extraction options payload is not valid JSON.");
      }

      const validatedOptions = extractFromVideoOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid frame extraction options.",
        );
      }

      const inspection = await inspectVideoForAudio(videoUpload.filePath, {
        ffprobePath: config.ffprobePath,
      });
      if (!inspection.hasVideo) {
        throw new Error("This file does not contain a usable video stream.");
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "extract-from-video",
        options: validatedOptions.data,
        videoPath: videoUpload.filePath,
        originalAudioName: videoUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create extract frames job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/remove-background", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Remove background options payload is not valid JSON.");
      }

      const validatedOptions = removeBackgroundOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid remove background options.",
        );
      }

      await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "remove-background",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create remove background job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/change-background", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let backgroundUpload: StreamedUpload | undefined;
    let rawOptions = "";
    let totalBytes = 0;

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          const remaining = config.maxJobSizeBytes - totalBytes;
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(part, workDir, "image", remaining);
            totalBytes += imageUpload.sizeBytes;
          } else if (part.fieldname === "background") {
            backgroundUpload = await saveMultipartStream(part, workDir, "image", remaining);
            totalBytes += backgroundUpload.sizeBytes;
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone photo file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Background replacement options payload is not valid JSON.");
      }

      const validatedOptions = changeBackgroundOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid background replacement options.",
        );
      }

      await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });
      if (validatedOptions.data.backgroundMode === "image") {
        if (!backgroundUpload) {
          throw new Error("Upload a background image when background mode is set to image.");
        }
        await inspectImage(backgroundUpload.filePath, { magickPath: config.magickPath });
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "change-background",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        backgroundImagePath: backgroundUpload?.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create change background job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/convert-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : { targetFormat: "jpeg" };
      } catch {
        throw new Error("Image conversion options payload is not valid JSON.");
      }

      const validatedOptions = convertImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid image conversion options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "convert-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create image conversion job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/compress-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Compression options payload is not valid JSON.");
      }

      const validatedOptions = compressImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid compression options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "compress-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create compress image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/merge-images", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    const uploads: StreamedUpload[] = [];
    let rawOptions = "";
    let totalBytes = 0;

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "images") {
            if (uploads.length >= MERGE_IMAGES_MAX_COUNT) {
              part.file.resume();
              throw new Error(`Maximum ${MERGE_IMAGES_MAX_COUNT} images allowed per merge job.`);
            }
            const remaining = config.maxJobSizeBytes - totalBytes;
            const saved = await saveMultipartStream(part, workDir, "image", remaining);
            uploads.push(saved);
            totalBytes += saved.sizeBytes;
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (uploads.length < MERGE_IMAGES_MIN_COUNT) {
        throw new Error(`Upload at least ${MERGE_IMAGES_MIN_COUNT} images to merge.`);
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Merge options payload is not valid JSON.");
      }

      const validatedOptions = mergeImagesOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid merge options.",
        );
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "merge-images",
        options: validatedOptions.data,
        imagePaths: uploads.map((u) => u.filePath),
        originalAudioName: uploads[0].originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create merge images job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/watermark-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let logoUpload: StreamedUpload | undefined;
    let rawOptions = "";
    let totalBytes = 0;

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          const remaining = config.maxJobSizeBytes - totalBytes;
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(part, workDir, "image", remaining);
            totalBytes += imageUpload.sizeBytes;
          } else if (part.fieldname === "logo") {
            logoUpload = await saveMultipartStream(part, workDir, "image", remaining);
            totalBytes += logoUpload.sizeBytes;
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported base image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Watermark options payload is not valid JSON.");
      }

      const validatedOptions = watermarkImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid watermark options.",
        );
      }

      await inspectImage(imageUpload.filePath, { magickPath: config.magickPath });
      if (validatedOptions.data.type === "logo") {
        if (!logoUpload) {
          throw new Error("A logo image file is required when watermark type is logo.");
        }
        await inspectImage(logoUpload.filePath, { magickPath: config.magickPath });
      }

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "watermark-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        logoPath: logoUpload?.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create watermark image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/rotate-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Rotate options payload is not valid JSON.");
      }

      const validatedOptions = rotateImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid rotate options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "rotate-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create rotate image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/resize-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Resize options payload is not valid JSON.");
      }

      const validatedOptions = resizeImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid resize options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "resize-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create resize image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/cut-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Crop options payload is not valid JSON.");
      }

      const validatedOptions = cropImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid crop options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "cut-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create cut image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/brighten-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Brightness options payload is not valid JSON.");
      }

      const validatedOptions = brightenImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid brightness options.",
        );
      }

      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "brighten-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create brighten image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.post("/v1/jobs/blur-image", async (request, reply) => {
    const jobId = jobManager.generateId();
    const workDir = await storage.ensureJobDir(jobId);

    let imageUpload: StreamedUpload | undefined;
    let rawOptions = "";

    try {
      const parts = request.parts();
      for await (const part of parts) {
        if (part.type === "file") {
          if (part.fieldname === "image") {
            imageUpload = await saveMultipartStream(
              part,
              workDir,
              "image",
              config.maxJobSizeBytes,
            );
          } else {
            part.file.resume();
          }
        } else if (part.fieldname === "options" && typeof part.value === "string") {
          rawOptions = part.value;
        }
      }

      if (!imageUpload) {
        throw new Error("A supported standalone image file is required.");
      }

      let parsedJson: unknown;
      try {
        parsedJson = rawOptions ? JSON.parse(rawOptions) : {};
      } catch {
        throw new Error("Blur options payload is not valid JSON.");
      }

      const validatedOptions = blurImageOptionsSchema.safeParse(parsedJson);
      if (!validatedOptions.success) {
        const firstIssue = validatedOptions.error.issues[0];
        throw new Error(
          firstIssue
            ? `Invalid option (${firstIssue.path.join(".")}): ${firstIssue.message}`
            : "Invalid blur options.",
        );
      }

      // Authoritative decode & dimension/pixel-bomb check before queueing.
      await inspectImage(imageUpload.filePath, {
        magickPath: config.magickPath,
      });

      const job = jobManager.enqueue({
        id: jobId,
        toolId: "blur-image",
        options: validatedOptions.data,
        imagePath: imageUpload.filePath,
        originalAudioName: imageUpload.originalName,
        workDir,
      });

      return reply.code(202).send(jobManager.getPublic(job.id, true));
    } catch (err) {
      await storage.removeJobDir(jobId);
      const message =
        err instanceof Error ? err.message : "Could not create blur image job.";
      return reply.code(400).send({ error: message });
    }
  });

  app.get<{ Params: { jobId: string } }>("/v1/jobs/:jobId", async (request, reply) => {
    const job = jobManager.getPublic(request.params.jobId);
    if (!job) {
      return reply.code(404).send({ error: "Job not found or has expired." });
    }
    return reply.send(job);
  });

  app.get<{ Params: { jobId: string } }>("/v1/jobs/:jobId/events", async (request, reply) => {
    const { jobId } = request.params;
    const job = jobManager.getPublic(jobId);
    if (!job) {
      return reply.code(404).send({ error: "Job not found or has expired." });
    }

    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    const sendEvent = (payload: unknown) => {
      reply.raw.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    sendEvent({
      jobId,
      status: job.status,
      progress: job.progress,
      done: ["completed", "failed", "cancelled"].includes(job.status),
    });

    if (["completed", "failed", "cancelled"].includes(job.status)) {
      reply.raw.end();
      return reply;
    }

    const unsubscribe = progress.subscribe(jobId, (event) => {
      sendEvent(event);
      if (event.done) {
        unsubscribe();
        reply.raw.end();
      }
    });

    const heartbeat = setInterval(() => {
      reply.raw.write(": ping\n\n");
    }, 15_000);

    request.raw.on("close", () => {
      clearInterval(heartbeat);
      unsubscribe();
    });

    return reply;
  });

  app.get<{ Params: { jobId: string }; Querystring: { token?: string } }>(
    "/v1/jobs/:jobId/download",
    async (request, reply) => {
      const { jobId } = request.params;
      const job = jobManager.getInternal(jobId);
      if (!job || job.status !== "completed" || !job.outputPath || !job.output) {
        return reply.code(404).send({ error: "Output file is not available or has expired." });
      }
      if (!jobManager.verifyDownloadToken(jobId, request.query.token)) {
        return reply.code(403).send({ error: "Invalid or missing download token." });
      }

      reply
        .header("Content-Type", job.output.mimeType)
        .header("Content-Disposition", `attachment; filename="${job.output.filename}"`)
        .header("Content-Length", String(job.output.sizeBytes))
        .header("X-Content-Type-Options", "nosniff");

      return reply.send(storage.createReadStream(job.outputPath));
    },
  );

  app.delete<{ Params: { jobId: string }; Querystring: { token?: string } }>(
    "/v1/jobs/:jobId",
    async (request, reply) => {
      const { jobId } = request.params;
      if (!jobManager.verifyDownloadToken(jobId, request.query.token)) {
        return reply.code(403).send({ error: "Invalid or missing job token." });
      }
      const removed = await jobManager.cancelAndDelete(jobId);
      if (!removed) {
        return reply.code(404).send({ error: "Job not found or already deleted." });
      }
      return reply.send({ deleted: true });
    },
  );
}
