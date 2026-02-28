---
title: Animations
description: Typing effects, matrix rain, neon glow pulse, glitch distortion, scanline overlay, particle systems, parallax scroll, page transitions, 3D card tilt
tags: [animations, css-keyframes, canvas, typing-effect, matrix-rain, glitch, neon-glow, parallax, particles, transitions, reduced-motion]
---

# Animations

The portfolio uses layered animations to create an immersive retro-futuristic experience. Every animation must be SSR-safe and respect `prefers-reduced-motion`.

## SSR Safety Rule

All animations using `window`, `document`, `canvas`, or `requestAnimationFrame` must follow one of these patterns:

```tsx
// Pattern 1: .client.tsx module suffix (preferred for complex canvas animations)
// File: app/components/MatrixRain.client.tsx
export function MatrixRain() { /* canvas code */ }

// Import with lazy loading:
import { lazy, Suspense } from "react";
const MatrixRain = lazy(() => import("~/components/MatrixRain.client"));

<Suspense fallback={<div className="bg-bg-void min-h-screen" />}>
  <MatrixRain />
</Suspense>

// Pattern 2: useEffect guard (for simpler browser API usage)
useEffect(() => {
  // Safe to access window, document, canvas here
  const canvas = canvasRef.current;
  if (!canvas) return;
  // ...animation code
}, []);
```

## 1. Typing Effect

Character-by-character text reveal with blinking cursor.

### React Hook

```tsx
// app/hooks/useTypingEffect.ts
import { useState, useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function useTypingEffect(
  text: string,
  speed: number = 50,
  delay: number = 0
): { displayText: string; isComplete: boolean } {
  const prefersReduced = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayText(text);
      setIsComplete(true);
      return;
    }

    setDisplayText("");
    setIsComplete(false);

    const timeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        if (i < text.length) {
          setDisplayText(text.slice(0, i + 1));
          i++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
        }
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timeout);
  }, [text, speed, delay, prefersReduced]);

  return { displayText, isComplete };
}
```

### Cycling Typing Effect

For hero subtitle that cycles through multiple strings:

```tsx
// app/hooks/useTypingCycle.ts
import { useState, useEffect, useCallback } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function useTypingCycle(
  texts: string[],
  typeSpeed: number = 50,
  deleteSpeed: number = 30,
  pauseDuration: number = 2000
): string {
  const prefersReduced = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState("");
  const [textIndex, setTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayText(texts[0]);
      return;
    }

    const currentText = texts[textIndex];

    if (!isDeleting && displayText === currentText) {
      const timeout = setTimeout(() => setIsDeleting(true), pauseDuration);
      return () => clearTimeout(timeout);
    }

    if (isDeleting && displayText === "") {
      setIsDeleting(false);
      setTextIndex((prev) => (prev + 1) % texts.length);
      return;
    }

    const speed = isDeleting ? deleteSpeed : typeSpeed;
    const timeout = setTimeout(() => {
      setDisplayText(
        isDeleting
          ? currentText.slice(0, displayText.length - 1)
          : currentText.slice(0, displayText.length + 1)
      );
    }, speed);

    return () => clearTimeout(timeout);
  }, [displayText, textIndex, isDeleting, texts, typeSpeed, deleteSpeed, pauseDuration, prefersReduced]);

  return displayText;
}
```

Usage:
```tsx
const subtitle = useTypingCycle([
  "Fullstack Developer",
  "React Specialist",
  "TypeScript Enthusiast",
]);

<span className="text-terminal typing-cursor">{subtitle}</span>
```

## 2. Matrix Rain

Canvas-based falling character animation. Must be a `.client.tsx` component.

```tsx
// app/components/MatrixRain.client.tsx
import { useRef, useEffect } from "react";
import { usePrefersReducedMotion } from "~/hooks/usePrefersReducedMotion";

const CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = Array(columns).fill(1);

    let animationId: number;

    function draw() {
      // Semi-transparent black to create trail effect
      ctx!.fillStyle = "rgba(10, 10, 10, 0.05)";
      ctx!.fillRect(0, 0, canvas!.width, canvas!.height);

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Head character is brighter
        ctx!.fillStyle = "#00E699";
        ctx!.font = `${fontSize}px monospace`;
        ctx!.fillText(char, x, y);

        // Trail characters are dimmer
        if (drops[i] > 1) {
          ctx!.fillStyle = "rgba(0, 230, 153, 0.3)";
          const prevChar = CHARS[Math.floor(Math.random() * CHARS.length)];
          ctx!.fillText(prevChar, x, y - fontSize);
        }

        if (y > canvas!.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }

      animationId = requestAnimationFrame(draw);
    }

    // Run at ~30fps for performance
    const interval = setInterval(() => {
      draw();
    }, 33);

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced]);

  if (prefersReduced) {
    return <div className="absolute inset-0 bg-bg-void" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
      role="presentation"
    />
  );
}

export default MatrixRain;
```

## 3. Neon Glow Pulse

CSS keyframe animation for pulsing neon glow effects.

```css
/* Add to app/app.css */
@keyframes neon-pulse-green {
  0%, 100% {
    text-shadow: 0 0 5px #00E699, 0 0 10px #00E699;
  }
  50% {
    text-shadow: 0 0 20px #00E699, 0 0 40px #00E699, 0 0 80px #00E69966;
  }
}

@keyframes neon-pulse-cyan {
  0%, 100% {
    text-shadow: 0 0 5px #00D4FF, 0 0 10px #00D4FF;
  }
  50% {
    text-shadow: 0 0 20px #00D4FF, 0 0 40px #00D4FF, 0 0 80px #00D4FF66;
  }
}

@keyframes neon-border-pulse {
  0%, 100% {
    box-shadow: 0 0 5px var(--color-neon-green), inset 0 0 5px rgba(0, 230, 153, 0.1);
  }
  50% {
    box-shadow: 0 0 20px var(--color-neon-green), 0 0 40px rgba(0, 230, 153, 0.3),
                inset 0 0 15px rgba(0, 230, 153, 0.2);
  }
}

@layer utilities {
  .animate-neon-pulse {
    animation: neon-pulse-green 2s ease-in-out infinite;
  }
  .animate-neon-pulse-cyan {
    animation: neon-pulse-cyan 2s ease-in-out infinite;
  }
  .animate-neon-border-pulse {
    animation: neon-border-pulse 2s ease-in-out infinite;
  }
}
```

## 4. Glitch Effect

CSS-based text distortion using pseudo-elements with offset and clip-path:

```css
/* Add to app/app.css */
@keyframes glitch-anim-1 {
  0%, 100% {
    clip-path: inset(0 0 100% 0);
    transform: translate(0);
  }
  20% {
    clip-path: inset(20% 0 60% 0);
    transform: translate(-3px, 0);
  }
  40% {
    clip-path: inset(80% 0 5% 0);
    transform: translate(3px, 0);
  }
  60% {
    clip-path: inset(50% 0 30% 0);
    transform: translate(-1px, 0);
  }
  80% {
    clip-path: inset(10% 0 70% 0);
    transform: translate(2px, 0);
  }
}

@keyframes glitch-anim-2 {
  0%, 100% {
    clip-path: inset(100% 0 0 0);
    transform: translate(0);
  }
  20% {
    clip-path: inset(60% 0 20% 0);
    transform: translate(3px, 0);
  }
  40% {
    clip-path: inset(5% 0 80% 0);
    transform: translate(-2px, 0);
  }
  60% {
    clip-path: inset(30% 0 50% 0);
    transform: translate(1px, 0);
  }
  80% {
    clip-path: inset(70% 0 10% 0);
    transform: translate(-3px, 0);
  }
}

@layer utilities {
  .glitch-text {
    position: relative;
  }
  .glitch-text::before,
  .glitch-text::after {
    content: attr(data-text);
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
  .glitch-text::before {
    color: var(--color-neon-cyan);
    animation: glitch-anim-1 3s linear infinite;
    z-index: -1;
  }
  .glitch-text::after {
    color: var(--color-neon-magenta);
    animation: glitch-anim-2 3s linear infinite reverse;
    z-index: -1;
  }
}
```

Usage in React:
```tsx
// ✅ Correct - accessible glitch text
<span className="relative">
  <span className="sr-only">PROJECTS</span>
  <span
    aria-hidden="true"
    className="glitch-text font-display text-pixel-lg text-text-primary"
    data-text="PROJECTS"
  >
    PROJECTS
  </span>
</span>
```

## 5. Scanline Overlay

Full-page CRT scanline effect (see also `pixel-art-system.md` for CRT details):

```css
/* Add to app/app.css */
@layer utilities {
  .scanlines::after {
    content: "";
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0) 0px,
      rgba(0, 0, 0, 0) 1px,
      rgba(0, 0, 0, 0.15) 1px,
      rgba(0, 0, 0, 0.15) 2px
    );
    pointer-events: none;
    z-index: 9999;
  }
}
```

## 6. Mouse-Follow Particles

Canvas particles that spawn at mouse position and drift outward. Use as `.client.tsx`:

```tsx
// app/components/MouseParticles.client.tsx
import { useRef, useEffect } from "react";
import { usePrefersReducedMotion } from "~/hooks/usePrefersReducedMotion";

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  size: number;
}

export function MouseParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    let mouseX = 0, mouseY = 0;

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Spawn 2-3 particles per move event
      for (let i = 0; i < 2; i++) {
        particles.push({
          x: mouseX,
          y: mouseY,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 0,
          maxLife: 30 + Math.random() * 20,
          size: 2 + Math.random() * 2,
        });
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove);

    let animId: number;
    function animate() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        const alpha = 1 - p.life / p.maxLife;
        ctx!.fillStyle = `rgba(0, 230, 153, ${alpha})`;
        ctx!.fillRect(
          Math.round(p.x), Math.round(p.y),
          Math.round(p.size), Math.round(p.size)
        ); // Square particles for pixel art feel

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
        }
      }

      // Cap particles for performance
      if (particles.length > 200) {
        particles.splice(0, particles.length - 200);
      }

      animId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}

export default MouseParticles;
```

## 7. Parallax Scroll

React hook for scroll-based parallax movement:

```tsx
// app/hooks/useParallax.ts
import { useState, useEffect } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function useParallax(speed: number = 0.5): number {
  const prefersReduced = usePrefersReducedMotion();
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;

    const handleScroll = () => {
      setOffset(window.scrollY * speed);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [speed, prefersReduced]);

  return offset;
}
```

Usage:
```tsx
const parallaxOffset = useParallax(0.3);

<div
  className="absolute inset-0"
  style={{ transform: `translateY(${parallaxOffset}px)` }}
  aria-hidden="true"
>
  <MatrixRain />
</div>
```

## 8. Scroll-Triggered Animations

Intersection Observer hook for animating elements when they enter the viewport:

```tsx
// app/hooks/useScrollReveal.ts
import { useRef, useState, useEffect } from "react";

export function useScrollReveal(threshold: number = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(element); // Only trigger once
        }
      },
      { threshold }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}
```

CSS classes for scroll reveal:
```css
@layer utilities {
  .scroll-reveal {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.6s ease-out, transform 0.6s ease-out;
  }
  .scroll-reveal-visible {
    opacity: 1;
    transform: translateY(0);
  }
  .scroll-reveal-pixel {
    opacity: 0;
    transition: opacity 0.3s steps(5);
  }
  .scroll-reveal-pixel-visible {
    opacity: 1;
  }
}
```

## 9. Page Transitions

Using React Router's `useNavigation` for scanline-wipe transition on navigation:

```css
@keyframes page-scanline-exit {
  0% {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
  100% {
    clip-path: inset(0 0 100% 0);
    opacity: 0.5;
  }
}

@keyframes page-scanline-enter {
  0% {
    clip-path: inset(100% 0 0 0);
    opacity: 0.5;
  }
  100% {
    clip-path: inset(0 0 0 0);
    opacity: 1;
  }
}

@layer utilities {
  .page-exit {
    animation: page-scanline-exit 0.3s steps(10) forwards;
  }
  .page-enter {
    animation: page-scanline-enter 0.3s steps(10) forwards;
  }
}
```

Implementation in `root.tsx`:
```tsx
import { useNavigation } from "react-router";

export default function App() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle";

  return (
    <div className={isNavigating ? "page-exit" : "page-enter"}>
      <Outlet />
    </div>
  );
}
```

## 10. 3D Card Tilt

Mouse-position-based perspective rotation for cards:

```tsx
// app/hooks/use3DTilt.ts
import { useRef, useState, useCallback } from "react";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export function use3DTilt(maxTilt: number = 10) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [style, setStyle] = useState({});

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (prefersReduced || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setStyle({
      transform: `perspective(800px) rotateX(${-y * maxTilt}deg) rotateY(${x * maxTilt}deg)`,
      transition: "transform 0.1s ease-out",
    });
  }, [maxTilt, prefersReduced]);

  const handleMouseLeave = useCallback(() => {
    setStyle({
      transform: "perspective(800px) rotateX(0) rotateY(0)",
      transition: "transform 0.3s ease-out",
    });
  }, []);

  return { ref, style, handleMouseMove, handleMouseLeave };
}
```

Usage:
```tsx
const tilt = use3DTilt(8);

<div
  ref={tilt.ref}
  style={tilt.style}
  onMouseMove={tilt.handleMouseMove}
  onMouseLeave={tilt.handleMouseLeave}
  className="pixel-border bg-bg-surface p-6"
>
  <h3>Project Card</h3>
</div>
```

## Animation Performance Guidelines

- **Canvas animations**: Cap at 30fps using `setInterval` + `requestAnimationFrame`
- **Particle count**: Maximum 200 particles at any time
- **Matrix rain**: Reduce columns on mobile (see `responsive-design.md`)
- **Glitch/glow**: Use CSS only (GPU-accelerated via `transform` and `opacity`)
- **Parallax**: Use `{ passive: true }` on scroll listeners
- **Intersection Observer**: Always `unobserve` after first trigger for one-shot animations

## 11. Three.js Scroll Background

The portfolio uses a full-page Three.js particle background that morphs between scenes as the user scrolls. This replaces the `MatrixRain` canvas for the hero section and provides a continuous animated backdrop across all sections.

**See the `threejs-scroll-background` skill** for complete implementation including:
- Particle field with custom shaders (BufferGeometry + ShaderMaterial)
- 6 scroll-driven scene morphing states (particles → grid → wireframes → polyhedra → curves → convergence)
- Mouse parallax + click/tap burst interactions
- 3-tier adaptive performance (desktop/standard/mobile)
- SSR-safe integration via `.client.tsx` + lazy loading

When `ThreeBackground` is active, do NOT also render `MatrixRain` — the particle background replaces it.

## See Also

- `accessibility.md` - Reduced motion patterns and seizure safety
- `components.md` - Components that use these animation hooks
- `pixel-art-system.md` - Pixel-compatible animation techniques (use `steps()`)
- `responsive-design.md` - Mobile animation performance optimizations
- `threejs-scroll-background` skill - Full Three.js background implementation
