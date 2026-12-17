# ShreeDesk Main Website

The central homepage for the ShreeDesk ecosystem. React + TypeScript + Vite + Tailwind CSS v4 + React Router + Lucide + Framer Motion. Fully static, no backend.

## Run locally (Windows, macOS, Linux)

Requires Node.js 20.19 or newer.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ locally
```

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub or GitLab repository.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Select the repository and set:
   - Framework preset: None
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. Save and deploy.
5. In the Pages project open Custom domains → Set up a domain → `shreedesk.in`.

No Git? Run `npm run build`, then in Pages choose Create → Upload assets and upload the `dist` folder.

`public/_redirects` provides the single-page-app fallback and `public/_headers` sets security headers and caching. Both are copied into `dist/` by the build.

## Where to edit

| Change | File |
| --- | --- |
| Brand, domain, contact email, socials, developer credit, feature flags | `src/config/site.ts` |
| Products, status (`live` / `coming-soon`), categories | `src/data/products.ts` |
| Blog posts (sample content) | `src/data/blog.ts`, read through `src/lib/content.ts` |
| Latest updates | `src/data/updates.ts` |
| Privacy and Terms text | `src/data/legal.ts` |
| Logo and favicon | `src/components/Logo.tsx`, `public/logo.png`, `index.html` |
| Sitemap | `public/sitemap.xml` (add new pages by hand) |

Product URLs are built once from `site.domain` and used everywhere. To launch a product, deploy it on its subdomain and change its `status` to `'live'`.

Before launch: set a real contact email, and have the Privacy Policy and Terms reviewed by a qualified professional.

## Still needs a backend or external service

- Contact form: opens the visitor's email app (mailto). Sending from the site needs a form service or serverless function.
- Newsletter: the UI is disabled (`features.newsletter = false`) until a provider is connected.
- Blog: sample articles only. Connect a CMS or API in `src/lib/content.ts`.
- Analytics, authentication, subscriptions and AI tools are not included.
