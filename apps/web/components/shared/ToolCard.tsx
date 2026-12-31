import Link from "next/link";
import type { ToolDefinition } from "@convertonlinething/tool-catalog";
import { StatusBadge } from "./StatusBadge";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const isAvailable = tool.status === "available";
  const hasDedicatedPage = tool.route.startsWith("/tools/") && !tool.route.includes("#");

  const cardBody = (
    <article
      id={tool.id}
      className={`flex h-full flex-col justify-between rounded-2xl border p-5 backdrop-blur-sm transition-[border-color] ${
        isAvailable
          ? "border-[var(--brand-terracotta)]/45 bg-[var(--bg-surface)]/85 hover:border-[var(--brand-terracotta)]"
          : "border-[var(--border-color)] bg-[var(--bg-surface)]/80 hover:border-[var(--brand-terracotta)]/40"
      }`}
    >
      <div className="space-y-2 text-center">
        <h3 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
          {tool.name}
        </h3>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-2">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-center">
        {isAvailable ? (
          <span className="inline-flex items-center justify-center rounded-full border border-[var(--btn-orange-border)] bg-[var(--btn-orange-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--btn-orange-text)] transition-transform active:scale-[0.98]">
            Open tool
          </span>
        ) : (
          <StatusBadge status={tool.status} />
        )}
      </div>
    </article>
  );

  if (isAvailable || hasDedicatedPage) {
    return (
      <Link
        href={tool.route}
        className="block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
      >
        {cardBody}
      </Link>
    );
  }

  return cardBody;
}
