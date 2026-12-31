import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MediaConverterWorkbench } from "@/components/converter/MediaConverterWorkbench";

export const metadata = {
  title: "Video Converter",
  description:
    "Convert videos between MP4, MKV, MOV, WebM, AVI, FLV, 3GP and WMV (capability-gated by installed FFmpeg).",
};

export default function VideoConverterPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div>
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to all tools
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Video Converter
          </h1>
          <StatusBadge status="under-development" />
        </div>
        <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-[var(--text-secondary)]">
          Convert between verified video containers with quality and resolution presets (no upscaling by default).
        </p>
      </div>

      <MediaConverterWorkbench kind="video" />
    </div>
  );
}
