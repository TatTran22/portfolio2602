---
title: Design Harmony
description: Integration with portfolio design system - color mapping, z-index layers, section background transparency, text readability, and reduced motion alignment
tags: [design-system, colors, z-index, transparency, readability, harmony, integration]
---

# Design Harmony

This reference ensures the Three.js background integrates seamlessly with the portfolio's 8-bit/pixel art design system. It covers color mapping, z-index layering, section transparency, and text readability.

## Color Mapping

Three.js `THREE.Color` values must match the CSS custom properties exactly:

```typescript
// Three.js colors → CSS design tokens
const COLORS = {
  neonGreen:   new THREE.Color(0x00e699),  // --color-neon-green
  neonCyan:    new THREE.Color(0x00d4ff),  // --color-neon-cyan
  neonMagenta: new THREE.Color(0xff00ff),  // --color-neon-magenta
  pixelYellow: new THREE.Color(0xffe600),  // --color-pixel-yellow
  errorRed:    new THREE.Color(0xff4444),  // --color-error-red
  bgVoid:      new THREE.Color(0x0a0a0a),  // --color-bg-void (clear color)
  bgDark:      new THREE.Color(0x111111),  // --color-bg-dark
  bgSurface:   new THREE.Color(0x1a1a1a),  // --color-bg-surface
  textDim:     new THREE.Color(0x555555),  // --color-text-dim
};
```

### Renderer Clear Color

Must match `--color-bg-void` so the canvas background is invisible against the page:

```typescript
renderer.setClearColor(0x0a0a0a, 1); // Matches body bg-bg-void
```

### Fog Color

Fog fades particles into the background color:

```typescript
scene.fog = new THREE.FogExp2(0x0a0a0a, 0.02); // Same as clear color
```

### Per-Scene Color Palette

| Scene | Primary | Secondary | Accent | Mood |
|-------|---------|-----------|--------|------|
| Hero | Neon Green | Cyan (10%) | — | High energy, welcoming |
| About | Green → Cyan gradient | — | — | Organized, structured |
| Skills | Cyan (70%) | Green (30%) | — | Technical, precise |
| Projects | Green (40%) | Cyan (30%) | Magenta (30%) | Creative, vibrant |
| Experience | Green → Cyan curve | — | — | Flow, progression |
| Contact | Green (dimming) | — | — | Calm, focused |

---

## Z-Index Layering Strategy

```
Layer    Z-Index    Element                    Position
──────   ────────   ─────────────────────────  ──────────
Back     0          Three.js <canvas>          fixed
         1          Content wrapper <div>      relative
         10         Section content            relative
         50         PixelNav navigation bar    fixed
         9999       Scanline overlay ::after   fixed
Front
```

### Implementation

```tsx
// app/root.tsx Layout
<body className="bg-bg-void text-text-primary scanlines">
  {/* Layer 0: Three.js background */}
  <Suspense fallback={null}>
    <ThreeBackground />
  </Suspense>

  {/* Layer 1+: Content */}
  <div className="relative z-1">
    <PixelNav /> {/* z-50 internally */}
    <main>
      {children}
    </main>
  </div>

  <ScrollRestoration />
  <Scripts />
</body>
```

### Canvas Positioning

```tsx
<canvas
  className="fixed inset-0 w-full h-full"
  style={{ zIndex: 0 }}
  aria-hidden="true"
/>
```

- `fixed` keeps canvas in viewport while content scrolls over it
- `pointer-events: none` via CSS or inline style
- `aria-hidden="true"` hides from screen readers

---

## Section Background Transparency

For the Three.js canvas to show through, sections need transparent or semi-transparent backgrounds:

### Recommended Patterns

```tsx
{/* Fully transparent — particles visible behind content */}
<section className="relative bg-transparent">
  {/* Content */}
</section>

{/* Semi-transparent — particles visible but dimmed for readability */}
<section className="relative bg-bg-void/80">
  {/* Content */}
</section>

{/* Alternating transparency for visual rhythm */}
<section className="relative bg-bg-dark/70">
  {/* Content */}
</section>

{/* Higher opacity for text-heavy sections */}
<section className="relative bg-bg-surface/90">
  {/* Content */}
</section>
```

### Per-Section Recommendations

| Section | Background | Reason |
|---------|-----------|--------|
| Hero | `bg-transparent` | Full particle visibility, minimal text |
| About | `bg-bg-void/80` | Semi-transparent for terminal window readability |
| Skills | `bg-bg-dark/70` | Cards need contrast, particles peek through |
| Projects | `bg-transparent` | Cards have own backgrounds, particles between |
| Experience | `bg-bg-void/80` | Timeline text needs readability |
| Contact | `bg-bg-dark/70` | Form inputs need clear contrast |

### Tailwind v4 Opacity Syntax

```css
/* Tailwind v4 uses / for opacity */
bg-bg-void/80    /* #0A0A0A at 80% opacity */
bg-bg-dark/70    /* #111111 at 70% opacity */
bg-bg-surface/90 /* #1A1A1A at 90% opacity */
```

---

## Text Readability

The background must stay visually subdued enough that all text remains readable.

### Font Readability Safeguards

1. **Fog**: Exponential fog pushes distant particles to near-invisible
2. **Particle spread**: Particles distributed in 3D space; most are behind the text plane
3. **Additive blending**: Bright-on-dark particles don't create visual noise against dark backgrounds
4. **Section opacity**: Semi-transparent section backgrounds provide a readable surface

### Font Stack Compatibility

The portfolio uses pixel fonts that need extra contrast care:

| Font | Usage | Min Readable Size | Background Need |
|------|-------|-------------------|----------------|
| Press Start 2P | Headings | 8px (0.5rem) | High contrast |
| VT323 | Body text | 20px (1.25rem) | Medium contrast |
| Fira Code | Code blocks | 14px (0.875rem) | High contrast (usually in cards) |

### Particle Density Near Text

The fog density and camera distance are calibrated so the center of the viewport (where most text appears) has moderate particle density. Particles at the edges and depth provide ambiance without competing with content.

---

## Integration with Existing Animations

The Three.js background works alongside (not replaces) CSS animations:

| Animation | Source | Layer | Compatibility |
|-----------|--------|-------|--------------|
| Three.js particles | Canvas (z-0) | Background | Primary background |
| Neon glow pulse | CSS keyframes | Inline | Works independently |
| Glitch text | CSS pseudo-elements | Inline | Works independently |
| Typing effect | JavaScript (React) | Inline | Works independently |
| Scanline overlay | CSS ::after (z-9999) | Foreground | Renders over everything |
| Mouse particles | Canvas (z-50) | Mid-layer | Optional; may conflict |

### MatrixRain Replacement

The Three.js particle field replaces the 2D `MatrixRain` canvas animation for the Hero section. Remove or disable `MatrixRain` when `ThreeBackground` is active:

```tsx
// ❌ Don't use both MatrixRain AND ThreeBackground
<MatrixRain />
<ThreeBackground />

// ✅ Use ThreeBackground which includes particle effects
<ThreeBackground />
```

### MouseParticles Compatibility

The `MouseParticles.client.tsx` canvas (z-50) can still run alongside `ThreeBackground` (z-0) since they're on different z-layers. However, for performance on mobile, consider disabling `MouseParticles` when `ThreeBackground` is active:

```tsx
const isLowTier = useMediaQuery("(max-width: 768px)");

{/* Only show MouseParticles on desktop alongside ThreeBackground */}
{!isLowTier && <MouseParticles />}
```

---

## Reduced Motion Alignment

When `prefers-reduced-motion: reduce` is active:

1. `ThreeBackground` returns `null` — no canvas rendered
2. Page shows solid `bg-bg-void` background
3. All content is fully visible against the solid dark background
4. CSS animations are disabled via the global `@media` guard in `app.css`
5. Typing effects show full text instantly

This matches the pattern established in `portfolio-design-system/references/accessibility.md`.

---

## Dependencies on Design System

The Three.js background skill depends on these design system elements:

| Dependency | File | What's Used |
|-----------|------|-------------|
| Color tokens | `color-system.md` | Hex values for particles, fog, clear color |
| Reduced motion | `accessibility.md` | `usePrefersReducedMotion` hook pattern |
| SSR safety | `animations.md` | `.client.tsx` + lazy loading pattern |
| Section layout | `layout-sections.md` | Section IDs and scroll order |
| Font readability | `typography.md` | Minimum font sizes for contrast checks |

When updating the design system colors, also update the Three.js color constants in `ParticleField.ts` and scene files.

---

## See Also

- `setup-integration.md` — Canvas positioning and root Layout integration
- `performance-mobile.md` — Reduced motion fallback
- `portfolio-design-system/references/color-system.md` — Source of truth for color tokens
- `portfolio-design-system/references/accessibility.md` — Reduced motion patterns
- `portfolio-design-system/references/layout-sections.md` — Section structure
