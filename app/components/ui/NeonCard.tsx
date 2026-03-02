import type { HTMLAttributes, ReactNode } from "react";
import { use3DTilt } from "~/hooks/use3DTilt";

type Variant = "green" | "cyan" | "magenta";

interface NeonCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  tilt?: boolean;
  children: ReactNode;
}

const variantStyles: Record<Variant, string> = {
  green: "border-neon-green/30 hover:border-neon-green hover:shadow-[0_0_8px_theme(--color-neon-green),0_0_16px_rgba(0,230,153,0.2)]",
  cyan: "border-neon-cyan/30 hover:border-neon-cyan hover:shadow-[0_0_8px_theme(--color-neon-cyan),0_0_16px_rgba(0,212,255,0.2)]",
  magenta: "border-neon-magenta/30 hover:border-neon-magenta hover:shadow-[0_0_8px_theme(--color-neon-magenta),0_0_16px_rgba(255,0,255,0.2)]",
};

export function NeonCard({
  variant = "green",
  tilt = false,
  children,
  className = "",
  ...props
}: NeonCardProps) {
  const { ref, tiltProps } = use3DTilt(8);

  return (
    <div
      ref={tilt ? ref : undefined}
      className={`relative bg-bg-surface border-2 p-6 transition-all duration-300 ${variantStyles[variant]} ${className}`}
      {...(tilt ? tiltProps : {})}
      {...props}
    >
      {/* Corner brackets */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-current opacity-40" aria-hidden="true" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-current opacity-40" aria-hidden="true" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-current opacity-40" aria-hidden="true" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-current opacity-40" aria-hidden="true" />
      {children}
    </div>
  );
}
