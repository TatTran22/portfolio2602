import { useRef, useCallback } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface TiltStyle {
  transform: string;
  transition: string;
}

const DEFAULT_STYLE: TiltStyle = {
  transform: "perspective(800px) rotateX(0deg) rotateY(0deg)",
  transition: "transform 0.3s ease-out",
};

export function use3DTilt(maxTilt: number = 10) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || !ref.current) return;

      const rect = ref.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotateX = (0.5 - y) * maxTilt * 2;
      const rotateY = (x - 0.5) * maxTilt * 2;

      ref.current.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      ref.current.style.transition = "transform 0.1s ease-out";
    },
    [maxTilt, prefersReducedMotion]
  );

  const handleMouseLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = DEFAULT_STYLE.transform;
    ref.current.style.transition = DEFAULT_STYLE.transition;
  }, []);

  return {
    ref,
    tiltProps: {
      onMouseMove: handleMouseMove,
      onMouseLeave: handleMouseLeave,
    },
    defaultStyle: DEFAULT_STYLE,
  };
}
