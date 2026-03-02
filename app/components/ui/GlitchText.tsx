import type { ElementType, HTMLAttributes } from "react";

type Intensity = "low" | "medium" | "high";

interface GlitchTextProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  intensity?: Intensity;
  children: string;
}

const intensityStyles: Record<Intensity, string> = {
  low: "[&::before]:animate-[glitch-1_4s_infinite] [&::after]:animate-[glitch-2_4s_infinite_0.1s]",
  medium: "[&::before]:animate-[glitch-1_2.5s_infinite] [&::after]:animate-[glitch-2_2.5s_infinite_0.05s]",
  high: "[&::before]:animate-[glitch-1_1.5s_infinite] [&::after]:animate-[glitch-2_1.5s_infinite_0.03s]",
};

export function GlitchText({
  as: Tag = "span",
  intensity = "medium",
  children,
  className = "",
  ...props
}: GlitchTextProps) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <Tag
        aria-hidden="true"
        data-text={children}
        className={`relative inline-block before:content-[attr(data-text)] before:absolute before:top-0 before:left-0 before:w-full before:h-full before:text-neon-cyan before:opacity-80 after:content-[attr(data-text)] after:absolute after:top-0 after:left-0 after:w-full after:h-full after:text-neon-magenta after:opacity-80 ${intensityStyles[intensity]} ${className}`}
        {...props}
      >
        {children}
      </Tag>
    </>
  );
}
