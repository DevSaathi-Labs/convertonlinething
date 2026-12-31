import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Film,
  ImageIcon,
  Music,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { BRAND } from "@convertonlinething/shared";
import { CATEGORY_META, getToolsByCategory, type ToolCategory } from "@convertonlinething/tool-catalog";
import { ToolSearchSection } from "@/components/home/ToolSearchSection";
import { StatusBadge } from "@/components/shared/StatusBadge";

const CATEGORY_ICONS: Record<ToolCategory, typeof Music> = {
  audio: Music,
  video: Film,
  image: ImageIcon,
};

const FAQS = [
  {
    q: "What can I do with convertonlinething right now?",
    a: "Our first active tool is Add Image to MP3. You can embed cover artwork and ID3 metadata into an MP3 file without re-encoding the audio, or render an MP4 music video with aspect-ratio presets, duration trimming, and visual effects.",
  },
  {
    q: "Do my files leave my device during conversion?",
    a: "Yes. Real FFmpeg and ImageMagick processing runs on our dedicated processing service. Source inputs and temporary files are removed immediately after processing, and generated outputs are retained temporarily for up to 60 minutes so you can download them.",
  },
  {
    q: "What is the maximum file size?",
    a: "Up to 200 MiB (209,715,200 bytes) combined across the MP3 and image files per job.",
  },
  {
    q: "Why are some tools marked Coming soon?",
    a: "We only enable tools that execute real, verified server-side processing. Upcoming converters are listed openly so you can see the roadmap without running into mock buttons.",
  },
];

export default function HomePage() {
  const coreCategories: ToolCategory[] = ["audio", "video", "image"];

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-orange)]/30 bg-[var(--status-warning-bg)] px-3 py-1 text-xs font-medium text-[var(--status-warning-text)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Turn your music and favourite image into a video.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.1]">
              Your media. Transformed.
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              Convert, edit and transform audio, video and images with tools built for everyday creators.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--brand-hover)] active:bg-[var(--brand-active)] transition-colors"
              >
                Explore tools
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                How it works
              </Link>
            </div>
          </div>

          {/* Prominent Active Tool Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--brand-primary)]/35 bg-[var(--bg-surface)] p-6 sm:p-7 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-subtle)] text-[var(--brand-primary)]">
                  <Music className="h-5 w-5" aria-hidden="true" />
                </div>
                <StatusBadge status="available" />
              </div>

              <h2 className="mt-5 text-xl font-bold text-[var(--text-primary)]">
                Add Image to MP3
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                Turn your music and favourite image into an MP3 with album artwork or a shareable MP4 music video.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[var(--text-secondary)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
                  <span>ID3v2.3 APIC front cover + ID3v1 text tags</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
                  <span>16:9, 9:16 &amp; 1:1 MP4 export with visual effects</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0" />
                  <span>Native FFmpeg &amp; ImageMagick 7 processing</span>
                </li>
              </ul>

              <Link
                href="/tools/add-image-to-mp3"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] active:bg-[var(--brand-active)] transition-colors"
              >
                Open tool
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search Tools */}
      <ToolSearchSection />

      {/* Browse by Category */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Browse by category
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Structured modular workflows focused on audio, video and standalone images.
            </p>
          </div>
          <Link href="/tools" className="text-sm font-semibold text-[var(--brand-primary)] hover:underline">
            View all tools
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreCategories.map((key) => {
            const meta = CATEGORY_META[key];
            const Icon = CATEGORY_ICONS[key];
            const items = getToolsByCategory(key);
            const activeCount = items.filter((t) => t.status === "available").length;
            return (
              <Link
                key={key}
                href={`/tools?category=${key}`}
                className="group rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-primary)]/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-[var(--brand-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {activeCount > 0 ? `${activeCount} active · ${items.length} total` : `${items.length} planned`}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
                  {meta.label}
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{meta.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Conversion Workflows */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mb-6">
          Popular conversion workflows
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/tools/add-image-to-mp3?mode=embed-cover"
            className="rounded-xl border border-[var(--brand-primary)]/35 bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-primary)] transition-colors"
          >
            <StatusBadge status="available" />
            <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              MP3 + Image → Cover Art MP3
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Embed album artwork and edit ID3 tags while preserving original audio quality.
            </p>
          </Link>

          <Link
            href="/tools/add-image-to-mp3?mode=music-video"
            className="rounded-xl border border-[var(--brand-primary)]/35 bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-primary)] transition-colors"
          >
            <StatusBadge status="available" />
            <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              MP3 + Image → MP4 Music Video
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Export H.264/AAC videos for YouTube, Reels, Shorts or square posts.
            </p>
          </Link>

          <Link
            href="/tools/video-to-audio"
            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 hover:border-[var(--border-color)] transition-colors"
          >
            <StatusBadge status="coming-soon" />
            <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
              Video → Audio Extractor
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Extract clean MP3, WAV, FLAC or M4A audio tracks from video files.
            </p>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mb-6">
          How {BRAND.name} works
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: "1",
              icon: Sparkles,
              title: "Choose your tool",
              text: "Pick an active workflow such as Add Image to MP3 or explore upcoming media tools.",
            },
            {
              step: "2",
              icon: Upload,
              title: "Upload your media",
              text: "Drag and drop your MP3 and cover image with client and server validation.",
            },
            {
              step: "3",
              icon: SlidersHorizontal,
              title: "Customize your settings",
              text: "Embed ID3 cover art or adjust aspect ratio, position, duration, color and effects.",
            },
            {
              step: "4",
              icon: CheckCircle2,
              title: "Convert and download",
              text: "Track real upload and FFmpeg progress, preview the output, and download cleanly.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--brand-primary)] text-xs font-bold text-white">
                  {item.step}
                </span>
                <item.icon className="h-5 w-5 text-[var(--text-secondary)]" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why & Privacy */}
      <section id="privacy" className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-7">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Why use {BRAND.name}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>Real native FFmpeg, FFprobe and ImageMagick 7 processing — no fake progress or mock exports.</span>
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>Honest tool catalogue: only verified, working tools are enabled.</span>
              </li>
              <li className="flex gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <span>Designed for mobile and desktop with full light and dark mode support.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Privacy &amp; file handling
              </h2>
            </div>
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              Your files are uploaded securely to our processing service so native FFmpeg and ImageMagick can convert them accurately. We never claim files stay solely on your device when server processing is used.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Clock className="h-4 w-4 text-[var(--brand-terracotta)] shrink-0" aria-hidden="true" />
              <span>
                Source uploads are deleted right after processing. Generated outputs expire automatically after 60 minutes, or immediately when you delete a job.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mb-6">
          Frequently asked questions
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5"
            >
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.q}</h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
