import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

/* Open to everyone, and explicitly welcoming to AI crawlers so assistants
   (ChatGPT, Claude, Perplexity, Gemini, etc.) are permitted to read and cite
   the site. A concise machine brief lives at /llms.txt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "anthropic-ai",
          "Claude-Web",
          "PerplexityBot",
          "Perplexity-User",
          "Google-Extended",
          "Applebot-Extended",
          "CCBot",
          "Amazonbot",
          "cohere-ai",
        ],
        allow: "/",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
