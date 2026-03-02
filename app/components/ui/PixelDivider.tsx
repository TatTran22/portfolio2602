type Variant = "default" | "dim" | "gradient";

interface PixelDividerProps {
  variant?: Variant;
  className?: string;
}

const variantStyles: Record<Variant, string> = {
  default: "pixel-divider",
  dim: "pixel-divider-dim",
  gradient:
    "h-[2px] bg-gradient-to-r from-transparent via-neon-green to-transparent",
};

export function PixelDivider({
  variant = "default",
  className = "",
}: PixelDividerProps) {
  return (
    <div
      className={`w-full ${variantStyles[variant]} ${className}`}
      role="separator"
      aria-hidden="true"
    />
  );
}
