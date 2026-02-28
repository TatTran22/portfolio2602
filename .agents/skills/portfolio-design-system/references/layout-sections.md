---
title: Layout Sections
description: Detailed specs for Hero, About, Skills, Projects, Experience, Blog, and Contact sections. Includes route structure and database schema
tags: [hero, about, skills, projects, experience, blog, contact, sections, layout, routes, drizzle, database]
---

# Layout Sections

The portfolio is structured as a long-scroll single-page application with the Blog as a separate nested route. Each section is a distinct React component composed from the design system components.

## Route Structure

```ts
// app/routes.ts
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),              // All main sections (long-scroll)
  route("blog", "routes/blog.tsx", [     // Blog layout
    index("routes/blog/index.tsx"),      // Blog post list
    route(":slug", "routes/blog/post.tsx"), // Individual post
  ]),
] satisfies RouteConfig;
```

## Page Architecture

```tsx
// app/routes/home.tsx
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Blog />
      <Contact />
    </>
  );
}
```

## Three.js Background Layer

The portfolio uses a full-page Three.js particle background that sits behind all content. See the `threejs-scroll-background` skill for full implementation details.

### Z-Index Layering

```
z-index: 0    — Three.js <canvas> (position: fixed, full viewport)
z-index: 1    — Content wrapper <div> (position: relative)
z-index: 10   — Section content
z-index: 50   — PixelNav navigation bar (position: fixed)
z-index: 9999 — Scanline overlay (::after)
```

### Root Layout Integration

```tsx
// app/root.tsx Layout
<body className="bg-bg-void text-text-primary scanlines">
  <Suspense fallback={null}>
    <ThreeBackground />
  </Suspense>
  <div className="relative z-1">
    <PixelNav />
    <main>{children}</main>
  </div>
</body>
```

### Section Background Transparency

Sections use semi-transparent backgrounds so the Three.js particles show through:

| Section | Background Class | Reason |
|---------|-----------------|--------|
| Hero | `bg-transparent` | Full particle visibility |
| About | `bg-bg-void/80` | Terminal window readability |
| Skills | `bg-bg-dark/70` | Card contrast |
| Projects | `bg-transparent` | Cards have own backgrounds |
| Experience | `bg-bg-void/80` | Timeline text readability |
| Contact | `bg-bg-dark/70` | Form input contrast |

Add `data-section` attributes for dynamic scroll-to-scene mapping:
```tsx
<section data-section="hero" id="hero" className="min-h-screen bg-transparent">
```

Each section follows this wrapper pattern:

```tsx
function SectionWrapper({
  id,
  children,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`py-24 px-4 max-w-6xl mx-auto ${className}`}
    >
      {children}
    </section>
  );
}
```

## 1. Hero Section

Full viewport height with MatrixRain canvas background and typing animation.

**Layout:**
- `min-h-screen` with centered content
- MatrixRain canvas as absolute-positioned background (`.client.tsx`, lazy loaded)
- Content layered on top with `z-10`
- Two CTA buttons: primary "VIEW PROJECTS" + secondary "CONTACT ME"
- Animated pixel arrow at bottom (scroll indicator)

```tsx
// app/components/sections/Hero.tsx
import { lazy, Suspense } from "react";
import { useTypingCycle } from "~/hooks/useTypingCycle";
import { PixelButton } from "~/components/ui/PixelButton";

const MatrixRain = lazy(() => import("~/components/MatrixRain.client"));

export function Hero() {
  const subtitle = useTypingCycle([
    "Fullstack Developer",
    "React Specialist",
    "TypeScript Enthusiast",
    "Open Source Contributor",
  ]);

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Matrix rain background */}
      <div className="absolute inset-0" aria-hidden="true">
        <Suspense fallback={<div className="bg-bg-void w-full h-full" />}>
          <MatrixRain />
        </Suspense>
      </div>

      {/* Scanline overlay */}
      <div className="absolute inset-0 scanlines" aria-hidden="true" />

      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <p className="font-display text-pixel-sm text-neon-cyan mb-4">
          &gt; HELLO WORLD
        </p>
        <h1 className="text-hero-display mb-6">
          {/* Replace with actual name */}
          DEV_NAME
        </h1>
        <p className="font-body text-vt-xl text-neon-green typing-cursor mb-12">
          {subtitle}
        </p>
        <div className="flex gap-4 justify-center">
          <PixelButton variant="primary" size="lg">
            VIEW PROJECTS
          </PixelButton>
          <PixelButton variant="secondary" size="md">
            CONTACT ME
          </PixelButton>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" aria-hidden="true">
        <span className="font-display text-pixel-sm text-neon-green">▼</span>
      </div>
    </section>
  );
}
```

## 2. About Section

Two-column layout: text bio on left, terminal window with `whoami` on right.

**Layout:**
- Desktop: `grid grid-cols-1 md:grid-cols-2 gap-12`
- Left column: Name, tagline, bio paragraphs, stat badges
- Right column: TerminalWindow with fake commands

```tsx
export function About() {
  return (
    <SectionWrapper id="about">
      <h2 className="bracket-header text-section-title mb-12">ABOUT</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Bio column */}
        <div>
          <h3 className="font-display text-pixel-md text-neon-green mb-4">
            WHO AM I
          </h3>
          <p className="text-body-retro mb-4">
            {/* Personal bio goes here */}
          </p>

          {/* Stat badges grid */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            <AchievementBadge icon="💻" title="X+ YEARS" description="Experience" unlocked />
            <AchievementBadge icon="🚀" title="X+ PROJECTS" description="Shipped" unlocked />
            <AchievementBadge icon="☕" title="∞ COFFEES" description="Consumed" unlocked />
            <AchievementBadge icon="🌟" title="OPEN SOURCE" description="Contributor" unlocked />
          </div>
        </div>

        {/* Terminal column */}
        <TerminalWindow title="about-me.sh">
          <TerminalLine prompt="$" command="whoami" output="Fullstack Developer" />
          <TerminalLine prompt="$" command="cat location.txt" output="Your Location" />
          <TerminalLine prompt="$" command="cat stack.txt" />
          <div className="ml-4 text-text-primary">
            React, TypeScript, Node.js, PostgreSQL
          </div>
          <TerminalLine prompt="$" command="echo $STATUS" output="Available for hire" />
        </TerminalWindow>
      </div>
    </SectionWrapper>
  );
}
```

## 3. Skills Section

Grid of skill categories, each displayed as a NeonCard with SkillBar components.

**Layout:**
- Section heading with GlitchText on scroll
- `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- Each card = one category with multiple SkillBars

```tsx
const SKILL_CATEGORIES = [
  {
    title: "LANGUAGES",
    skills: [
      { name: "TypeScript", level: 90 },
      { name: "JavaScript", level: 95 },
      { name: "Python", level: 70 },
    ],
  },
  {
    title: "FRONTEND",
    skills: [
      { name: "React", level: 95 },
      { name: "Next.js", level: 85 },
      { name: "Tailwind", level: 90 },
    ],
  },
  {
    title: "BACKEND",
    skills: [
      { name: "Node.js", level: 90 },
      { name: "Express", level: 85 },
      { name: "PostgreSQL", level: 80 },
    ],
  },
  // Add: DATABASE, DEVOPS, TOOLS
];

export function Skills() {
  return (
    <SectionWrapper id="skills" className="bg-bg-dark pixel-grid-bg-subtle">
      <GlitchText text="SKILLS" as="h2" className="text-section-title mb-12" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {SKILL_CATEGORIES.map((category) => (
          <NeonCard key={category.title}>
            <h3 className="font-display text-pixel-sm text-neon-cyan mb-6 bracket-header">
              {category.title}
            </h3>
            <div className="space-y-4">
              {category.skills.map((skill) => (
                <SkillBar
                  key={skill.name}
                  skill={skill.name}
                  level={skill.level}
                />
              ))}
            </div>
          </NeonCard>
        ))}
      </div>
    </SectionWrapper>
  );
}
```

## 4. Projects Section

Grid of project cards with category filtering.

**Layout:**
- Filter buttons at top (All, Frontend, Backend, Fullstack)
- `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`
- Each card: screenshot + stack badges + title + description + links

**Data**: Loaded from PostgreSQL via loader.

```tsx
// app/routes/home.tsx - loader
import { database } from "~/database/context";
import { projects } from "~/database/schema";

export async function loader({ context }: Route.LoaderArgs) {
  const db = database(context);
  const allProjects = await db.select().from(projects).orderBy(projects.order);
  return { projects: allProjects };
}
```

```tsx
export function Projects({ projects }: { projects: ProjectType[] }) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all"
    ? projects
    : projects.filter((p) => p.category === filter);

  return (
    <SectionWrapper id="projects">
      <GlitchText text="PROJECTS" as="h2" className="text-section-title mb-8" />

      {/* Filter buttons */}
      <div className="flex gap-4 mb-12 flex-wrap">
        {["all", "frontend", "backend", "fullstack"].map((cat) => (
          <PixelButton
            key={cat}
            variant={filter === cat ? "primary" : "ghost"}
            size="sm"
            onClick={() => setFilter(cat)}
          >
            {cat.toUpperCase()}
          </PixelButton>
        ))}
      </div>

      {/* Project grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((project) => (
          <NeonCard key={project.id} variant="interactive" tilt3d>
            {/* Screenshot with scanline overlay */}
            {project.imageUrl && (
              <div className="relative overflow-hidden mb-4">
                <img
                  src={project.imageUrl}
                  alt={`Screenshot of ${project.title}`}
                  className="w-full pixelated"
                />
                <div className="absolute inset-0 scanlines" aria-hidden="true" />
              </div>
            )}

            {/* Stack badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              {project.stack?.map((tech) => (
                <span
                  key={tech}
                  className="font-code text-xs text-neon-cyan
                    border border-neon-cyan px-2 py-1"
                >
                  {tech}
                </span>
              ))}
            </div>

            <GlitchText
              text={project.title}
              as="h3"
              className="font-display text-pixel-sm text-text-primary"
              intensity="low"
            />
            <p className="font-body text-vt-base text-text-muted mt-2">
              {project.description}
            </p>

            {/* Links */}
            <div className="flex gap-3 mt-4">
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <PixelButton variant="primary" size="sm">GITHUB</PixelButton>
                </a>
              )}
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  <PixelButton variant="secondary" size="sm">LIVE</PixelButton>
                </a>
              )}
            </div>
          </NeonCard>
        ))}
      </div>
    </SectionWrapper>
  );
}
```

## 5. Experience Section

Vertical timeline using TimelinePixel component.

```tsx
export function Experience() {
  const entries = [
    {
      dateRange: "2023 - Present",
      title: "Senior Developer",
      company: "Company Name",
      description: "Description of role and responsibilities.",
      highlights: ["Led team of 5", "Built microservices", "Improved CI/CD"],
    },
    // More entries...
  ];

  return (
    <SectionWrapper id="experience" className="bg-bg-dark">
      <GlitchText text="EXPERIENCE" as="h2" className="text-section-title mb-12" />
      <TimelinePixel entries={entries} />
    </SectionWrapper>
  );
}
```

## 6. Blog Section (Preview on Home)

Shows latest 3 blog posts fetched from database.

```tsx
export function BlogPreview({ posts }: { posts: BlogPostType[] }) {
  return (
    <SectionWrapper id="blog">
      <h2 className="bracket-header text-section-title mb-12">BLOG</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.slice(0, 3).map((post) => (
          <NeonCard key={post.id}>
            <span className="font-body text-vt-sm text-neon-cyan">
              {new Date(post.publishedAt).toLocaleDateString()}
            </span>
            <h3 className="font-display text-pixel-sm text-text-primary mt-2">
              {post.title}
            </h3>
            <p className="font-body text-vt-base text-text-muted mt-2">
              {post.excerpt}
            </p>
            <a href={`/blog/${post.slug}`} className="inline-block mt-4">
              <PixelButton variant="ghost" size="sm">
                READ MORE &gt;
              </PixelButton>
            </a>
          </NeonCard>
        ))}
      </div>

      <div className="text-center mt-12">
        <a href="/blog">
          <PixelButton variant="primary" size="md">VIEW ALL POSTS</PixelButton>
        </a>
      </div>
    </SectionWrapper>
  );
}
```

## 7. Contact Section

Full TerminalWindow-styled contact form.

```tsx
export function Contact() {
  return (
    <SectionWrapper id="contact" className="bg-bg-dark">
      <h2 className="bracket-header text-section-title mb-12">CONTACT</h2>

      <div className="max-w-2xl mx-auto">
        <TerminalWindow title="send-message.sh">
          <div className="mb-4">
            <TerminalLine
              prompt="$"
              command="echo 'Want to work together? Send me a message!'"
            />
          </div>
          <ContactForm />
        </TerminalWindow>
      </div>
    </SectionWrapper>
  );
}
```

## Database Schema Additions

Add these tables to `database/schema.ts` alongside the existing `guestBook` table:

```ts
// database/schema.ts
import { pgTable, integer, varchar, text, boolean, timestamp } from "drizzle-orm/pg-core";

// Existing guestBook table...

export const projects = pgTable("projects", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  slug: varchar({ length: 255 }).notNull().unique(),
  description: text().notNull(),
  category: varchar({ length: 50 }).default("fullstack"), // frontend, backend, fullstack
  stack: varchar({ length: 50 }).array(),
  imageUrl: varchar({ length: 500 }),
  githubUrl: varchar({ length: 500 }),
  liveUrl: varchar({ length: 500 }),
  featured: boolean().default(false),
  order: integer().default(0),
  createdAt: timestamp().defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: varchar({ length: 255 }).notNull().unique(),
  title: varchar({ length: 500 }).notNull(),
  content: text().notNull(),
  excerpt: varchar({ length: 500 }),
  published: boolean().default(false),
  publishedAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull(),
  message: text().notNull(),
  read: boolean().default(false),
  createdAt: timestamp().defaultNow(),
});
```

After schema changes, run:
```bash
npm run db:generate && npm run db:migrate
```

## Section Ordering and Scroll Behavior

- Sections appear in this order: Hero > About > Skills > Projects > Experience > Blog > Contact
- Use smooth scroll for in-page anchor links:
```css
html {
  scroll-behavior: smooth;
  scroll-padding-top: 64px; /* Account for fixed PixelNav height */
}
```
- Each section has `id` matching the PixelNav anchor links

## See Also

- `components.md` - All component specifications used in sections
- `animations.md` - Scroll reveal, parallax, and typing effects
- `responsive-design.md` - How sections adapt to mobile breakpoints
- `color-system.md` - Section background alternation pattern (void vs dark)
