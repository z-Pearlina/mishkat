import type { NextConfig } from "next";

// GitHub Pages serves the site as static files from /<repo-name>/.
// The deploy workflow sets GITHUB_PAGES=true; other hosts (Vercel, Render) build normally.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  // Partial prerendering needs a server, so it is switched off for the static export.
  cacheComponents: !isGitHubPages,
  partialPrefetching: !isGitHubPages,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(isGitHubPages && {
    output: "export",
    basePath: "/mishkat",
    trailingSlash: true,
  }),
};

export default nextConfig;
