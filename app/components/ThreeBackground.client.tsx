import { useRef, useEffect } from "react";
import { useLocation } from "react-router";
import { usePrefersReducedMotion } from "~/hooks/usePrefersReducedMotion";
import { BackgroundEngine } from "~/lib/three/BackgroundEngine";
import { SUPPORTED_LOCALES } from "~/i18n/config";

function isHomePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (normalized === "/") return true;

  const segment = normalized.slice(1);
  return SUPPORTED_LOCALES.includes(segment as (typeof SUPPORTED_LOCALES)[number]);
}

export default function ThreeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BackgroundEngine | null>(null);
  const wasOnHomeRef = useRef(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const location = useLocation();

  useEffect(() => {
    if (prefersReducedMotion || !canvasRef.current) return;

    const engine = new BackgroundEngine(canvasRef.current);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const isHome = isHomePath(location.pathname);
    if (isHome && !wasOnHomeRef.current) {
      engineRef.current?.triggerHeroIntro();
    }

    wasOnHomeRef.current = isHome;
  }, [location.pathname, prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  );
}
