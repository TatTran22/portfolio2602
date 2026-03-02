import { database } from "~/database/context";
import { contactMessages } from "~/database/schema";

import type { Route } from "./+types/home";
import { Hero } from "~/components/sections/Hero";
import { About } from "~/components/sections/About";
import { Skills } from "~/components/sections/Skills";
import { Projects } from "~/components/sections/Projects";
import { Experience } from "~/components/sections/Experience";
import { Contact } from "~/components/sections/Contact";
import { PixelDivider } from "~/components/ui/PixelDivider";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tat Tran - Full-Stack E-Commerce Developer" },
    {
      name: "description",
      content:
        "Full-Stack E-Commerce Developer | Shopify Apps & Functions | Laravel & Go Backend Architect",
    },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const message = (formData.get("message") as string)?.trim();

  if (!name || !email || !message) {
    return { error: "All fields are required" };
  }

  try {
    const db = database();
    await db.insert(contactMessages).values({ name, email, message });
    return { success: true };
  } catch {
    return { error: "Failed to send message" };
  }
}

export async function loader({}: Route.LoaderArgs) {
  return {};
}

export default function Home({}: Route.ComponentProps) {
  return (
    <>
      <Hero />
      <PixelDivider variant="gradient" />
      <About />
      <PixelDivider variant="dim" />
      <Skills />
      <PixelDivider variant="gradient" />
      <Projects />
      <PixelDivider variant="dim" />
      <Experience />
      <PixelDivider variant="gradient" />
      <Contact />

      {/* Footer */}
      <footer className="py-8 text-center border-t-2 border-border-dim">
        <p className="font-display text-pixel-xs text-text-dim">
          &copy; {new Date().getFullYear()} TAT TRAN. BUILT WITH REACT ROUTER &
          THREE.JS
        </p>
      </footer>
    </>
  );
}
