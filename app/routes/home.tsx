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
import { getLocalizedSeoText } from "~/lib/seo";

export function meta({ matches }: Route.MetaArgs) {
  const localeMatch = matches.find(
    (m) => m?.data && typeof m.data === "object" && "locale" in m.data
  );
  const locale =
    localeMatch?.data &&
    typeof localeMatch.data === "object" &&
    "locale" in localeMatch.data
      ? (localeMatch.data as { locale: "en" | "vi" }).locale
      : "en";

  const messagesMatch = matches.find(
    (m) => m?.data && typeof m.data === "object" && "messages" in m.data
  );
  const messages =
    messagesMatch?.data &&
    typeof messagesMatch.data === "object" &&
    "messages" in messagesMatch.data
      ? (messagesMatch.data as { messages: Record<string, unknown> }).messages
      : undefined;

  const seoText = getLocalizedSeoText(locale, messages);
  const keywords =
    locale === "vi"
      ? "Tran Tat, Trần Tất, portfolio lập trình viên, Shopify developer, Shopify app developer, Laravel developer, Go developer, full-stack e-commerce"
      : "Tat Tran, full-stack developer portfolio, Shopify developer, Shopify app developer, Laravel developer, Go developer, e-commerce developer";

  return [
    { title: seoText.title },
    {
      name: "description",
      content: seoText.description,
    },
    { name: "keywords", content: keywords },
    { name: "publisher", content: "Tat Tran" },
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
