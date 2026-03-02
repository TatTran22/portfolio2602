interface AchievementBadgeProps {
  icon: string;
  label: string;
  unlocked?: boolean;
}

export function AchievementBadge({
  icon,
  label,
  unlocked = true,
}: AchievementBadgeProps) {
  return (
    <div
      className={`flex flex-col items-center gap-2 p-3 transition-all duration-300 ${
        unlocked
          ? "opacity-100"
          : "opacity-40 grayscale"
      }`}
    >
      <div
        className={`w-12 h-12 flex items-center justify-center border-2 text-xl ${
          unlocked
            ? "border-neon-green text-neon-green shadow-[0_0_8px_rgba(0,230,153,0.4)] animate-[float_3s_ease-in-out_infinite]"
            : "border-border-dim text-text-dim"
        }`}
      >
        {icon}
      </div>
      <span className="font-display text-pixel-xs text-center uppercase text-text-muted leading-relaxed">
        {label}
      </span>
    </div>
  );
}
