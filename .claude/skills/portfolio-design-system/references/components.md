---
title: UI Components
description: Reusable component specs for PixelButton, NeonCard, TerminalWindow, PixelNav, SkillBar, GlitchText, AchievementBadge, TimelinePixel, ContactForm, and MatrixBackground
tags: [components, react, tailwind, pixel-button, neon-card, terminal, skill-bar, glitch, badge, timeline, contact-form, navigation]
---

# UI Components

All reusable components for the portfolio. Each component follows the pixel art design system with neon colors, sharp corners, and retro-game aesthetics. Components are organized by complexity.

## Component File Structure

```
app/components/
├── ui/
│   ├── PixelButton.tsx
│   ├── NeonCard.tsx
│   ├── GlitchText.tsx
│   ├── SkillBar.tsx
│   ├── AchievementBadge.tsx
│   └── PixelDivider.tsx
├── layout/
│   ├── PixelNav.tsx
│   └── TerminalWindow.tsx
├── sections/
│   ├── Hero.tsx
│   ├── About.tsx
│   ├── Skills.tsx
│   ├── Projects.tsx
│   ├── Experience.tsx
│   ├── Blog.tsx
│   └── Contact.tsx
├── TimelinePixel.tsx
├── ContactForm.tsx
├── MatrixRain.client.tsx
└── MouseParticles.client.tsx
```

## 1. PixelButton

Interactive button with 8-bit shadow offset that "presses" on click.

```tsx
// app/components/ui/PixelButton.tsx
import { type ButtonHTMLAttributes } from "react";

type PixelButtonVariant = "primary" | "secondary" | "ghost";
type PixelButtonSize = "sm" | "md" | "lg";

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PixelButtonVariant;
  size?: PixelButtonSize;
  glowOnHover?: boolean;
}

const variantStyles: Record<PixelButtonVariant, string> = {
  primary: `border-neon-green text-neon-green shadow-[4px_4px_0_theme(--color-neon-green)]
    hover:shadow-none hover:translate-x-1 hover:translate-y-1
    active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`,
  secondary: `border-neon-cyan text-neon-cyan shadow-[4px_4px_0_theme(--color-neon-cyan)]
    hover:shadow-none hover:translate-x-1 hover:translate-y-1
    active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`,
  ghost: `border-border-dim text-text-primary shadow-none
    hover:border-neon-green hover:text-neon-green`,
};

const sizeStyles: Record<PixelButtonSize, string> = {
  sm: "px-4 py-2 text-pixel-xs",
  md: "px-8 py-3 text-pixel-sm",
  lg: "px-12 py-4 text-pixel-base",
};

export function PixelButton({
  variant = "primary",
  size = "md",
  glowOnHover = false,
  className = "",
  children,
  ...props
}: PixelButtonProps) {
  return (
    <button
      className={`
        font-display border-2 bg-bg-surface cursor-pointer
        transition-all duration-100 uppercase tracking-wider
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${glowOnHover ? "hover:neon-border-green" : ""}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
```

Usage:
```tsx
<PixelButton variant="primary" size="lg">VIEW PROJECTS</PixelButton>
<PixelButton variant="secondary" size="md">CONTACT ME</PixelButton>
<PixelButton variant="ghost" size="sm">LEARN MORE</PixelButton>
```

## 2. NeonCard

Container component with neon border glow and optional 3D tilt.

```tsx
// app/components/ui/NeonCard.tsx
import { type HTMLAttributes } from "react";
import { use3DTilt } from "~/hooks/use3DTilt";

interface NeonCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "highlighted" | "interactive";
  tilt3d?: boolean;
}

export function NeonCard({
  variant = "default",
  tilt3d = false,
  className = "",
  children,
  ...props
}: NeonCardProps) {
  const tilt = use3DTilt(8);

  const variantClass = {
    default: "border-border-dim hover:border-neon-green hover:neon-border-green",
    highlighted: "border-neon-green neon-border-green",
    interactive: "border-border-dim hover:border-neon-green hover:neon-border-green cursor-pointer",
  }[variant];

  const tiltProps = tilt3d
    ? {
        ref: tilt.ref,
        style: tilt.style,
        onMouseMove: tilt.handleMouseMove,
        onMouseLeave: tilt.handleMouseLeave,
      }
    : {};

  return (
    <div
      className={`
        bg-bg-surface border-2 p-6 transition-all duration-300
        ${variantClass} ${className}
      `.trim()}
      {...tiltProps}
      {...props}
    >
      {/* Corner bracket decorations */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-inherit" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-inherit" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-inherit" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-inherit" />
      {children}
    </div>
  );
}
```

**Important**: NeonCard must have `position: relative` (add `relative` to className or the component).

## 3. TerminalWindow

Faux terminal UI with title bar, optional typing animation, and scrollable content.

```tsx
// app/components/layout/TerminalWindow.tsx
interface TerminalWindowProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function TerminalWindow({
  title = "terminal",
  children,
  className = "",
}: TerminalWindowProps) {
  return (
    <div className={`bg-bg-void border-2 border-neon-green overflow-hidden ${className}`}>
      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-bg-surface border-b-2 border-neon-green">
        {/* Traffic light dots */}
        <span className="w-3 h-3 bg-error-red" />
        <span className="w-3 h-3 bg-pixel-yellow" />
        <span className="w-3 h-3 bg-neon-green" />
        <span className="ml-2 font-body text-vt-sm text-text-muted">{title}</span>
      </div>
      {/* Content area */}
      <div className="p-4 font-body text-vt-base text-neon-green overflow-auto max-h-[400px]">
        {children}
      </div>
    </div>
  );
}
```

### Terminal Prompt Line Component

```tsx
// For individual command lines inside TerminalWindow
interface TerminalLineProps {
  prompt?: string;
  command: string;
  output?: string;
}

export function TerminalLine({ prompt = "$", command, output }: TerminalLineProps) {
  return (
    <div className="mb-2">
      <div>
        <span className="text-neon-cyan">{prompt}</span>{" "}
        <span className="text-neon-green">{command}</span>
      </div>
      {output && (
        <div className="text-text-primary ml-4">{output}</div>
      )}
    </div>
  );
}
```

## 4. PixelNav

Fixed top navigation with pixel styling, responsive hamburger menu.

```tsx
// app/components/layout/PixelNav.tsx
import { useState, useEffect } from "react";
import { NavLink } from "react-router";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "ABOUT", href: "#about" },
  { label: "SKILLS", href: "#skills" },
  { label: "PROJECTS", href: "#projects" },
  { label: "EXPERIENCE", href: "#experience" },
  { label: "BLOG", href: "/blog" },
  { label: "CONTACT", href: "#contact" },
];

export function PixelNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-300
      bg-bg-void/90 backdrop-blur-sm
      ${scrolled ? "border-b-2 border-neon-green" : "border-b-2 border-transparent"}`}
    >
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo/Name */}
        <a href="#" className="font-display text-pixel-sm text-neon-green neon-text-green">
          &gt;_DEV
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex gap-8">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-display text-pixel-xs text-text-muted
                hover:text-neon-green transition-colors duration-200
                hover:neon-text-green"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex flex-col gap-1 p-2"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          <span className={`w-6 h-[2px] bg-neon-green transition-transform
            ${isOpen ? "rotate-45 translate-y-[6px]" : ""}`} />
          <span className={`w-6 h-[2px] bg-neon-green transition-opacity
            ${isOpen ? "opacity-0" : ""}`} />
          <span className={`w-6 h-[2px] bg-neon-green transition-transform
            ${isOpen ? "-rotate-45 -translate-y-[6px]" : ""}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t-2 border-neon-green bg-bg-void">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="block px-6 py-3 font-display text-pixel-xs text-text-muted
                hover:text-neon-green hover:bg-bg-surface border-b border-border-dim"
              onClick={() => setIsOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
```

## 5. GlitchText

Text with CSS glitch distortion effect (see `animations.md` for the keyframes):

```tsx
// app/components/ui/GlitchText.tsx
interface GlitchTextProps {
  text: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  intensity?: "low" | "medium" | "high";
}

export function GlitchText({
  text,
  as: Tag = "span",
  className = "",
  intensity = "medium",
}: GlitchTextProps) {
  const intensityClass = {
    low: "hover:glitch-text",  // Only on hover
    medium: "glitch-text",     // Always active
    high: "glitch-text",       // Always active (different animation speed via CSS)
  }[intensity];

  return (
    <Tag className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className={intensityClass}
        data-text={text}
      >
        {text}
      </span>
    </Tag>
  );
}
```

## 6. SkillBar

Health-bar style skill proficiency indicator:

```tsx
// app/components/ui/SkillBar.tsx
interface SkillBarProps {
  skill: string;
  level: number; // 0-100
  color?: "green" | "cyan" | "magenta";
}

const colorMap = {
  green: { fill: "bg-neon-green", border: "border-neon-green", glow: "#00E699" },
  cyan: { fill: "bg-neon-cyan", border: "border-neon-cyan", glow: "#00D4FF" },
  magenta: { fill: "bg-neon-magenta", border: "border-neon-magenta", glow: "#FF00FF" },
};

export function SkillBar({ skill, level, color = "green" }: SkillBarProps) {
  const colors = colorMap[color];

  return (
    <div className="flex items-center gap-4">
      <span className="font-display text-pixel-xs text-text-primary w-32 shrink-0 uppercase">
        {skill}
      </span>
      <div
        className={`flex-1 h-4 bg-bg-void border-2 ${colors.border} overflow-hidden`}
        role="progressbar"
        aria-valuenow={level}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${skill}: ${level}% proficiency`}
      >
        <div
          className={`h-full ${colors.fill} transition-all duration-1000 ease-out`}
          style={{
            width: `${level}%`,
            background: `repeating-linear-gradient(90deg, ${colors.glow} 0px, ${colors.glow} 10px, transparent 10px, transparent 12px)`,
            boxShadow: `0 0 10px ${colors.glow}40`,
          }}
        />
      </div>
      <span className="font-body text-vt-sm text-text-muted w-12 text-right">
        {level}%
      </span>
    </div>
  );
}
```

## 7. AchievementBadge

Unlockable pixel achievement badge:

```tsx
// app/components/ui/AchievementBadge.tsx
interface AchievementBadgeProps {
  icon: string;     // Emoji or text character
  title: string;
  description: string;
  unlocked: boolean;
}

export function AchievementBadge({ icon, title, description, unlocked }: AchievementBadgeProps) {
  return (
    <div
      className={`
        pixel-border p-4 text-center transition-all duration-500
        ${unlocked
          ? "border-pixel-yellow shadow-[4px_4px_0_theme(--color-pixel-yellow)] opacity-100"
          : "border-border-dim shadow-[4px_4px_0_theme(--color-border-dim)] opacity-50 grayscale"
        }
      `}
    >
      <div className={`text-3xl mb-2 ${unlocked ? "animate-bounce" : ""}`}>
        {icon}
      </div>
      <div className="font-display text-pixel-xs text-pixel-yellow uppercase">
        {unlocked ? title : "???"}
      </div>
      <div className="font-body text-vt-sm text-text-muted mt-1">
        {unlocked ? description : "LOCKED"}
      </div>
      {unlocked && (
        <div className="font-display text-pixel-xs text-neon-green mt-2 animate-neon-pulse">
          UNLOCKED!
        </div>
      )}
    </div>
  );
}
```

## 8. TimelinePixel

Vertical experience timeline with pixel-art connectors:

```tsx
// app/components/TimelinePixel.tsx
interface TimelineEntry {
  dateRange: string;
  title: string;
  company: string;
  description: string;
  highlights?: string[];
}

interface TimelinePixelProps {
  entries: TimelineEntry[];
}

export function TimelinePixel({ entries }: TimelinePixelProps) {
  return (
    <div className="relative pl-8">
      {/* Vertical line */}
      <div className="absolute left-3 top-0 bottom-0 w-[2px] bg-neon-green" />

      {entries.map((entry, i) => (
        <div key={i} className="relative mb-12 last:mb-0">
          {/* Dot marker */}
          <div className="absolute -left-5 top-1 w-4 h-4 bg-neon-green
            shadow-[0_0_10px_theme(--color-neon-green)]" />

          {/* Content */}
          <div className="ml-4">
            <span className="font-body text-vt-sm text-neon-cyan">{entry.dateRange}</span>
            <h3 className="font-display text-pixel-sm text-text-primary mt-1">
              {entry.title}
            </h3>
            <p className="font-display text-pixel-xs text-neon-green mt-1">
              @ {entry.company}
            </p>
            <p className="font-body text-vt-base text-text-primary mt-2">
              {entry.description}
            </p>
            {entry.highlights && (
              <ul className="mt-2 space-y-1">
                {entry.highlights.map((h, j) => (
                  <li key={j} className="font-body text-vt-base text-text-muted">
                    <span className="text-neon-green mr-2">&gt;</span>{h}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
```

## 9. ContactForm

Terminal-styled contact form using React Router's `useFetcher`:

```tsx
// app/components/ContactForm.tsx
import { useFetcher } from "react-router";

export function ContactForm() {
  const fetcher = useFetcher();
  const isSubmitting = fetcher.state === "submitting";
  const isSuccess = fetcher.data?.success;

  return (
    <fetcher.Form method="post" action="/api/contact" className="space-y-4">
      {/* Name field */}
      <div className="flex items-center gap-2">
        <span className="font-body text-vt-lg text-neon-cyan shrink-0">$</span>
        <span className="font-body text-vt-lg text-neon-green shrink-0">name:</span>
        <input
          name="name"
          required
          className="flex-1 bg-transparent border-b-2 border-border-dim
            font-body text-vt-lg text-text-primary
            focus:border-neon-green focus:outline-none
            placeholder:text-text-dim"
          placeholder="your_name"
        />
      </div>

      {/* Email field */}
      <div className="flex items-center gap-2">
        <span className="font-body text-vt-lg text-neon-cyan shrink-0">$</span>
        <span className="font-body text-vt-lg text-neon-green shrink-0">email:</span>
        <input
          name="email"
          type="email"
          required
          className="flex-1 bg-transparent border-b-2 border-border-dim
            font-body text-vt-lg text-text-primary
            focus:border-neon-green focus:outline-none
            placeholder:text-text-dim"
          placeholder="you@example.com"
        />
      </div>

      {/* Message field */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="font-body text-vt-lg text-neon-cyan">$</span>
          <span className="font-body text-vt-lg text-neon-green">message:</span>
        </div>
        <textarea
          name="message"
          required
          rows={4}
          className="w-full bg-bg-surface border-2 border-border-dim p-4
            font-body text-vt-lg text-text-primary
            focus:border-neon-green focus:outline-none
            placeholder:text-text-dim resize-none"
          placeholder="Write your message here..."
        />
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="pixel-border bg-bg-surface px-8 py-3
            font-display text-pixel-sm text-neon-green
            hover:shadow-none hover:translate-x-1 hover:translate-y-1
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-100"
        >
          {isSubmitting ? "SENDING..." : "$ send_message --now"}
        </button>
      </div>

      {/* Response */}
      {isSuccess && (
        <div className="font-body text-vt-lg text-neon-green animate-neon-pulse">
          &gt; Message sent successfully! [ACHIEVEMENT UNLOCKED]
        </div>
      )}
      {fetcher.data?.error && (
        <div className="font-body text-vt-lg text-error-red">
          &gt; Error: {fetcher.data.error}
        </div>
      )}
    </fetcher.Form>
  );
}
```

## 10. PixelDivider

Simple section divider component:

```tsx
// app/components/ui/PixelDivider.tsx
interface PixelDividerProps {
  variant?: "default" | "dim" | "gradient";
  className?: string;
}

export function PixelDivider({ variant = "default", className = "" }: PixelDividerProps) {
  const variantClass = {
    default: "pixel-divider",
    dim: "pixel-divider-dim",
    gradient: "h-[2px] bg-gradient-to-r from-transparent via-neon-green to-transparent",
  }[variant];

  return (
    <hr className={`${variantClass} my-16 ${className}`} aria-hidden="true" />
  );
}
```

## Component Composition Patterns

### Card with all features combined

```tsx
<NeonCard variant="interactive" tilt3d className="relative">
  <div className="scanlines">
    <img src="/project.png" alt="Project screenshot" className="pixelated w-full" />
  </div>
  <div className="mt-4">
    <GlitchText text="MY PROJECT" as="h3" className="font-display text-pixel-md" />
    <p className="font-body text-vt-base text-text-primary mt-2">
      Description of the project goes here.
    </p>
    <div className="flex gap-2 mt-4">
      <PixelButton variant="primary" size="sm">GITHUB</PixelButton>
      <PixelButton variant="secondary" size="sm">LIVE</PixelButton>
    </div>
  </div>
</NeonCard>
```

### Terminal with typed commands

```tsx
<TerminalWindow title="about-me.sh">
  <TerminalLine prompt="$" command="whoami" output="Fullstack Developer" />
  <TerminalLine prompt="$" command="cat skills.txt" />
  <div className="ml-4 text-text-primary">
    React, TypeScript, Node.js, PostgreSQL, Docker
  </div>
  <TerminalLine prompt="$" command="echo $STATUS" output="Available for hire ✨" />
</TerminalWindow>
```

## See Also

- `color-system.md` - Color tokens used by all components
- `typography.md` - Font families and size tokens
- `pixel-art-system.md` - Pixel border and corner techniques
- `animations.md` - Animation hooks used by components (3D tilt, typing, glitch)
- `layout-sections.md` - How components are composed into page sections
- `accessibility.md` - ARIA patterns for each component
