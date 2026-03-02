import type { ReactNode } from "react";

interface TimelineEntry {
  date: string;
  title: string;
  subtitle: string;
  description: ReactNode;
}

interface TimelinePixelProps {
  entries: TimelineEntry[];
}

export function TimelinePixel({ entries }: TimelinePixelProps) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div
        className="absolute left-4 md:left-6 top-0 bottom-0 w-[2px] bg-neon-green/30"
        aria-hidden="true"
      />

      <div className="space-y-12">
        {entries.map((entry, i) => (
          <div key={i} className="relative pl-12 md:pl-16">
            {/* Square dot */}
            <div
              className="absolute left-[9px] md:left-[17px] top-1 w-3 h-3 bg-neon-green border-2 border-neon-green shadow-[0_0_8px_rgba(0,230,153,0.5)]"
              aria-hidden="true"
            />

            {/* Date */}
            <div className="font-display text-pixel-xs text-neon-cyan mb-2 uppercase">
              {entry.date}
            </div>

            {/* Title */}
            <h3 className="font-display text-pixel-sm text-neon-green mb-1">
              {entry.title}
            </h3>

            {/* Subtitle */}
            <div className="font-body text-vt-base text-text-muted mb-3">
              {entry.subtitle}
            </div>

            {/* Description */}
            <div className="font-body text-vt-base text-text-primary">
              {entry.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
