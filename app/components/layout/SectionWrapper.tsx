import type { ReactNode } from "react";
import { useScrollReveal } from "~/hooks/useScrollReveal";

interface SectionWrapperProps {
  id: string;
  children: ReactNode;
  className?: string;
  background?: string;
}

export function SectionWrapper({
  id,
  children,
  className = "",
  background = "",
}: SectionWrapperProps) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section
      id={id}
      data-section={id}
      className={`relative py-16 px-4 md:py-24 ${background} ${className}`}
    >
      <div
        ref={ref}
        className={`max-w-6xl mx-auto scroll-reveal ${
          isVisible ? "scroll-reveal-visible" : ""
        }`}
      >
        {children}
      </div>
    </section>
  );
}
