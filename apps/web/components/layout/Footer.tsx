import Link from "next/link";
import { BRAND } from "@convertonlinething/shared";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--bg-page)] mt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3 max-w-sm">
            <Link
              href="/"
              className="inline-block text-sm font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--brand-terracotta)] transition-colors"
            >
              {BRAND.name}
            </Link>
            <p className="text-sm text-[var(--text-secondary)]">
              {BRAND.tagline} {BRAND.supportingMessage}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">Workspace</p>
              <ul className="space-y-1.5 text-[var(--text-secondary)]">
                <li>
                  <Link href="/tools/add-image-to-mp3" className="hover:text-[var(--brand-primary)]">
                    Add Image to MP3
                  </Link>
                </li>
                <li>
                  <Link href="/tools/video-to-audio" className="hover:text-[var(--brand-primary)]">
                    Video to Audio
                  </Link>
                </li>
                <li>
                  <Link href="/tools" className="hover:text-[var(--brand-primary)]">
                    All tools
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">Categories</p>
              <ul className="space-y-1.5 text-[var(--text-secondary)]">
                <li>
                  <Link href="/tools?category=audio" className="hover:text-[var(--brand-primary)]">
                    Audio
                  </Link>
                </li>
                <li>
                  <Link href="/tools?category=video" className="hover:text-[var(--brand-primary)]">
                    Video
                  </Link>
                </li>
                <li>
                  <Link href="/tools?category=image" className="hover:text-[var(--brand-primary)]">
                    Images
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[var(--text-primary)]">Trust</p>
              <ul className="space-y-1.5 text-[var(--text-secondary)]">
                <li>
                  <Link href="/#privacy" className="hover:text-[var(--brand-primary)]">
                    Privacy & retention
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-[var(--brand-primary)]">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-2 space-y-1 text-center text-xs text-[var(--text-secondary)]">
          <p>{BRAND.getFooterText(year)}</p>
          <p>{BRAND.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
