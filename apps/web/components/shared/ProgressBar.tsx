interface ProgressBarProps {
  percent: number;
  label?: string;
  sublabel?: string;
}

export function ProgressBar({ percent, label, sublabel }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div className="space-y-1.5" role="status" aria-live="polite">
      {(label || sublabel) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[var(--text-primary)]">{label}</span>
          <span className="tabular-nums text-[var(--text-secondary)]">
            {sublabel ?? `${clamped}%`}
          </span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] border border-[var(--border-color)]/60">
        <div
          className="h-full rounded-full bg-[var(--brand-primary)] transition-all duration-200"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
