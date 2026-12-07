import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { ensureDatabaseSeeded, DB_MODE, queryOne } from './db.mjs';
import publicRoutes from './routes/public.mjs';
import adminRoutes from './routes/admin.mjs';

const isProd = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const isMobileEdition = process.argv.includes('--mobile') || process.env.APP_EDITION === 'mobile';
const EDITION = isMobileEdition ? 'mobile' : 'desktop';
const PORT = Number(process.env.PORT || (isMobileEdition ? 3001 : 3000));

async function startServer() {
  const seedInfo = await ensureDatabaseSeeded();
  console.log(`[DB] Mode=${seedInfo.mode} | Articles=${seedInfo.articles} | AutoSeed=${seedInfo.seededNow}`);

  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '2mb' }));

  // Servir les photos produits depuis images_articles/ et images_articles_v2/
  const imgMaxAge = isProd ? '1h' : 0;
  const imagesDir = path.resolve(process.cwd(), 'images_articles');
  if (fs.existsSync(imagesDir)) {
    app.use('/images-articles', express.static(imagesDir, { maxAge: imgMaxAge }));
    app.use('/images_articles', express.static(imagesDir, { maxAge: imgMaxAge }));
  }
  const imagesV2Dir = path.resolve(process.cwd(), 'images_articles_v2');
  if (fs.existsSync(imagesV2Dir)) {
    app.use('/images-articles-v2', express.static(imagesV2Dir, { maxAge: imgMaxAge }));
    app.use('/images_articles_v2', express.static(imagesV2Dir, { maxAge: imgMaxAge }));
  }

  // Illustration neutre par catégorie (utilisée quand aucune photo ne correspond au produit)
  app.get('/img/cat/:id.svg', async (req, res) => {
    const cid = Number(req.params.id);
    const fam = await queryOne('SELECT libelle, groupe_univers FROM familles WHERE id = ?', [cid]);
    const label = String(fam?.libelle || 'Produit').replace(/[<>&"']/g, ' ');
    const palette = {
      'telephones-batteries': ['#E0F2FE', '#0369A1'],
      'chargeurs-energie': ['#FEF3C7', '#B45309'],
      'cables-adaptateurs-stockage': ['#E0E7FF', '#4338CA'],
      'audio-kits-son': ['#FCE7F3', '#BE185D'],
      'smartwatch-connectes': ['#DCFCE7', '#15803D'],
      'gaming-informatique': ['#EDE9FE', '#6D28D9'],
      'supports-createurs-auto': ['#FFEDD5', '#C2410C'],
      'tv-reseau-equipement': ['#E2E8F0', '#334155'],
    };
    const [bg, fg] = palette[fam?.groupe_univers] || ['#E2E8F0', '#334155'];
    const iconMarkup =
      cid === 104
        ? '<rect x="345" y="140" width="110" height="165" rx="14"/><rect x="378" y="120" width="44" height="20" rx="4"/><path d="M400 185l-20 40h22l-10 38 28-44h-22z"/>'
        : cid === 78
        ? '<rect x="315" y="170" width="170" height="95" rx="34"/><path d="M355 218h36m-18-18v36M440 208h.1m18 18h.1"/>'
        : cid === 100
        ? '<rect x="375" y="125" width="50" height="95" rx="25"/><path d="M350 190a50 50 0 0 0 100 0m-50 50v45m-30 0h60"/>'
        : cid === 105
        ? '<path d="M435 145a45 45 0 0 0-58 58l-48 48a18 18 0 0 0 25 25l48-48a45 45 0 0 0 58-58l-24 24-22-22z"/>'
        : '<rect x="350" y="130" width="100" height="170" rx="18"/><path d="M385 270h30"/>';
    const words = label.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 20) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w;
    }
    if (cur.trim()) lines.push(cur.trim());
    const text = lines.slice(0, 3).map((l, i) => `<text x="400" y="${350 + i * 38}" text-anchor="middle" font-family="Arial,sans-serif" font-size="30" font-weight="700" fill="${fg}">${l}</text>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="${bg}"/><g fill="none" stroke="${fg}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round" opacity=".85">${iconMarkup}</g>${text}</svg>`;
    res.type('image/svg+xml').set('Cache-Control', isProd ? 'public, max-age=3600' : 'no-cache').send(svg);
  });

  // Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({ ok: true, db: DB_MODE, edition: EDITION, timestamp: new Date().toISOString() });
  });

  // Routes API
  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      const indexPath = path.join(distDir, 'index.html');
      app.use(express.static(distDir, { index: false }));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api')) {
          return res.status(404).json({ error: 'Route API introuvable.' });
        }
        const rawHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
        const injectedHtml = rawHtml.replace(
          '</head>',
          `<script>window.__BP_EDITION__="${EDITION}";</script></head>`
        );
        res.type('html').send(injectedHtml);
      });
    } else {
      console.warn('[WARN] Dossier dist/ introuvable. Lancez "npm run build" avant --prod.');
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      cacheDir: `node_modules/.vite-${EDITION}`,
      plugins: [
        {
          name: 'bp-inject-edition',
          transformIndexHtml(html) {
            return html.replace(
              '</head>',
              `<script>window.__BP_EDITION__="${EDITION}";</script></head>`
            );
          },
        },
      ],
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[BADRPHONE:${EDITION}] Serveur prêt sur http://localhost:${PORT} (${isProd ? 'production' : 'développement'})`);
  });
}

startServer().catch((err) => {
  console.error('Échec démarrage serveur:', err);
  process.exit(1);
});

