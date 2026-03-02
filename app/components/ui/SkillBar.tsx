type ColorVariant = "green" | "cyan" | "magenta";

interface SkillBarProps {
  label: string;
  level: number; // 0-100
  color?: ColorVariant;
}

const colorStyles: Record<ColorVariant, { bg: string; fill: string }> = {
  green: {
    bg: "bg-bg-dark",
    fill: "bg-neon-green",
  },
  cyan: {
    bg: "bg-bg-dark",
    fill: "bg-neon-cyan",
  },
  magenta: {
    bg: "bg-bg-dark",
    fill: "bg-neon-magenta",
  },
};

export function SkillBar({ label, level, color = "green" }: SkillBarProps) {
  const clamped = Math.max(0, Math.min(100, level));
  const { bg, fill } = colorStyles[color];

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="font-display text-pixel-xs uppercase text-text-primary">
          {label}
        </span>
        <span className="font-body text-vt-sm text-text-muted">
          {clamped}%
        </span>
      </div>
      <div
        className={`h-3 ${bg} border border-border-dim overflow-hidden`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${clamped}%`}
      >
        <div
          className={`h-full ${fill} transition-all duration-500`}
          style={{
            width: `${clamped}%`,
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(0,0,0,0.2) 4px, rgba(0,0,0,0.2) 8px)",
          }}
        />
      </div>
    </div>
  );
}
