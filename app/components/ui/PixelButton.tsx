import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-neon-green text-bg-void border-2 border-neon-green shadow-[4px_4px_0_theme(--color-bg-void)] hover:shadow-[2px_2px_0_theme(--color-bg-void)] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-1 active:translate-y-1",
  secondary:
    "bg-transparent text-neon-green border-2 border-neon-green shadow-[4px_4px_0_theme(--color-neon-green)] hover:shadow-[2px_2px_0_theme(--color-neon-green)] hover:translate-x-[2px] hover:translate-y-[2px] active:shadow-none active:translate-x-1 active:translate-y-1",
  ghost:
    "bg-transparent text-neon-green border-2 border-transparent hover:border-neon-green/50 active:border-neon-green",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-3 py-1 text-pixel-xs",
  md: "px-6 py-2 text-pixel-sm",
  lg: "px-8 py-3 text-pixel-base",
};

export function PixelButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: PixelButtonProps) {
  return (
    <button
      className={`font-display uppercase tracking-wider transition-all duration-100 cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
