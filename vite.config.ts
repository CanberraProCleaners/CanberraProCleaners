import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));

const STATIC_SUB_ROUTES = [
  'services',
  'end-of-lease-cleaning-canberra',
  'carpet-cleaning-canberra',
  'house-cleaning-canberra',
  'commercial-cleaning-canberra',
  'about',
  'blog',
  'end-of-lease-cleaning-checklist',
  'how-often-steam-clean-carpets',
  'tile-and-grout-cleaning',
  'reviews',
  'contact',
  'privacy',
];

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
              // Root-level <route>.html (e.g. services.html, about.html) works directly with base: './'
              fs.writeFileSync(path.join(distDir, `${route}.html`), indexHtml);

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
