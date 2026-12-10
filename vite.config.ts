import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  services: {
    title: 'Cleaning Services in Canberra | Canberra Pro Cleaners',
    description:
      'Explore all 13 cleaning services in Canberra, Tralee and Queanbeyan including end of lease, carpet steam, house, and office cleaning.',
  },
  'end-of-lease-cleaning-canberra': {
    title: 'End of Lease Cleaning in Canberra | Bond Back Guarantee | Canberra Pro Cleaners',
    description:
      'Thorough end of lease bond cleaning in Canberra, Tralee and Queanbeyan with a bond-back guarantee. Request a free quote today.',
  },
  'carpet-cleaning-canberra': {
    title: 'Carpet Steam Cleaning in Canberra | From $115 | Canberra Pro Cleaners',
    description:
      'Deep hot water carpet steam cleaning in Canberra. 2 rooms from $115, 3 rooms from $135. Safe for kids and pets.',
  },
  'house-cleaning-canberra': {
    title: 'House Cleaning in Canberra | Canberra Pro Cleaners',
    description:
      'Reliable one-off, weekly, or fortnightly house cleaning across Canberra, Tralee and Queanbeyan. Get a free quote.',
  },
  'commercial-cleaning-canberra': {
    title: 'Office & Commercial Cleaning in Canberra | Canberra Pro Cleaners',
    description:
      'Commercial, office, strata, and retail cleaning in Canberra, including after-hours schedules. Request a fixed quote.',
  },
  about: {
    title: 'About Us | Canberra Pro Cleaners',
    description:
      'Meet Canberra Pro Cleaners — a local Tralee & Canberra cleaning team serving homes, rentals, and businesses 7 days a week.',
  },
  blog: {
    title: 'Cleaning Tips & Advice Blog | Canberra Pro Cleaners',
    description:
      'Practical cleaning checklists and carpet & tile care tips for Canberra tenants, homeowners, and businesses.',
  },
  'end-of-lease-cleaning-checklist': {
    title: 'End of Lease Cleaning Checklist | Canberra Pro Cleaners',
    description:
      'Complete end of lease cleaning checklist covering kitchens, bathrooms, walls, and carpets for Canberra bond inspections.',
  },
  'how-often-steam-clean-carpets': {
    title: 'How Often Should You Steam Clean Carpets? | Canberra Pro Cleaners',
    description:
      'Learn how often Canberra homes should steam clean carpets to remove allergens, stains, and odours.',
  },
  'tile-and-grout-cleaning': {
    title: 'Why Tile and Grout Cleaning Is Worth It | Canberra Pro Cleaners',
    description:
      'See how professional tile and grout cleaning restores bathrooms and kitchen floors across Canberra.',
  },
  reviews: {
    title: 'Customer Reviews | Canberra Pro Cleaners',
    description:
      'Read customer reviews or share feedback about Canberra Pro Cleaners across Canberra, Tralee and Queanbeyan.',
  },
  contact: {
    title: 'Contact & Free Quote | Canberra Pro Cleaners',
    description:
      'Contact Canberra Pro Cleaners for a free cleaning quote or same-day booking. Open 7 days, 8:00 AM – 8:00 PM.',
  },
  privacy: {
    title: 'Privacy Policy | Canberra Pro Cleaners',
    description:
      'How Canberra Pro Cleaners collects, uses, and protects your personal contact and quote information.',
  },
};

const STATIC_SUB_ROUTES = Object.keys(ROUTE_SEO);

function buildGitHub404Html(): string {
  const routesJson = JSON.stringify(STATIC_SUB_ROUTES);
  return `<!doctype html>
<html lang="en-AU">
  <head>
    <meta charset="UTF-8" />
    <title>Canberra Pro Cleaners</title>
    <script>
      (function () {
        var routes = ${routesJson};
        var l = window.location;
        var pathName = l.pathname.replace(/\\/index\\.html$/, '').replace(/\\.html$/, '').replace(/\\/+$/, '');
        var matchedRoute = '/';
        var base = pathName;
        for (var i = 0; i < routes.length; i++) {
          var suffix = '/' + routes[i];
          if (pathName === suffix) {
            matchedRoute = suffix;
            base = '';
            break;
          }
          if (pathName.length > suffix.length && pathName.slice(-suffix.length) === suffix) {
            matchedRoute = suffix;
            base = pathName.slice(0, -suffix.length);
            break;
          }
        }
        if (matchedRoute === '/' && pathName.indexOf('/', 1) !== -1) {
          base = '/' + pathName.split('/')[1];
        } else if (matchedRoute === '/') {
          base = '';
        }
        var search = l.search ? l.search.slice(1) : '';
        var target = (base || '') + '/?p=' + encodeURIComponent(matchedRoute) + (search ? '&' + search : '') + l.hash;
        l.replace(target);
      })();
    </script>
  </head>
  <body></body>
</html>
`;
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates static SPA fallbacks (404.html, *.html, */index.html)
      // so GitHub Pages, Netlify, Vercel, and direct URL visits work with zero 404 errors.
      {
        name: 'static-spa-and-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(configDir, 'dist');
          const srcAssets = path.resolve(configDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const indexHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
            fs.writeFileSync(path.join(distDir, '404.html'), buildGitHub404Html());

            for (const route of STATIC_SUB_ROUTES) {
              const seo = ROUTE_SEO[route];
              const canonicalUrl = `https://canberraprocleaners.com.au/${route}`;
              const escapedTitle = seo.title
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
              const escapedDesc = seo.description
                .replace(/&/g, '&amp;')
                .replace(/"/g, '&quot;');

              const routeHtml = indexHtml
                .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`)
                .replace(
                  /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
                  `<meta name="description" content="${escapedDesc}" />`
                )
                .replace(
                  /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
                  `<link rel="canonical" href="${canonicalUrl}" />`
                )
                .replace(
                  /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:url" content="${canonicalUrl}" />`
                )
                .replace(
                  /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:title" content="${escapedTitle}" />`
                )
                .replace(
                  /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:description" content="${escapedDesc}" />`
                );

              // Root-level <route>.html (e.g. services.html, about.html) works directly with base: './'
              fs.writeFileSync(path.join(distDir, `${route}.html`), routeHtml);

              // Trailing-slash directory stub (<route>/index.html) cleanly bounces up 1 level to ../?p=/<route>
              const subDir = path.join(distDir, route);
              fs.mkdirSync(subDir, {recursive: true});
              fs.writeFileSync(
                path.join(subDir, 'index.html'),
                `<!doctype html><html lang="en-AU"><head><meta charset="UTF-8"><script>location.replace('../?p=' + encodeURIComponent('/${route}') + (location.search ? '&' + location.search.slice(1) : '') + location.hash);</script></head><body></body></html>`
              );
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(configDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
