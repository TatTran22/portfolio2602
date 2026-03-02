import type { TierLevel, TierConfig } from "./types";

const TIER_CONFIGS: Record<TierLevel, TierConfig> = {
  high: {
    particleCount: 2000,
    enableBloom: true,
    maxPixelRatio: 2,
    enableMouseTracking: true,
    maxExtraObjects: 15,
    useSimplifiedShader: false,
  },
  standard: {
    particleCount: 1200,
    enableBloom: true,
    maxPixelRatio: 1.5,
    enableMouseTracking: true,
    maxExtraObjects: 8,
    useSimplifiedShader: false,
  },
  low: {
    particleCount: 500,
    enableBloom: false,
    maxPixelRatio: 1,
    enableMouseTracking: false,
    maxExtraObjects: 3,
    useSimplifiedShader: true,
  },
};

export function detectTier(): TierLevel {
  if (typeof navigator === "undefined") return "standard";

  const isMobile =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    ("ontouchstart" in window && navigator.maxTouchPoints > 1);

  if (isMobile) return "low";

  const memory = (navigator as { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined) {
    if (memory >= 8) return "high";
    if (memory >= 4) return "standard";
    return "low";
  }

  return "standard";
}

export function getTierConfig(tier: TierLevel): TierConfig {
  return TIER_CONFIGS[tier];
}
