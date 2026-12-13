import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import express from 'express';
import { ensureDatabaseSeeded, DB_MODE, queryAll, queryOne } from './db.mjs';
import publicRoutes from './routes/public.mjs';
import adminRoutes from './routes/admin.mjs';
import technicienRoutes from './routes/technicien.mjs';

const isProd = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const isMobileEdition = process.argv.includes('--mobile') || process.env.APP_EDITION === 'mobile';
const EDITION = isMobileEdition ? 'mobile' : 'desktop';
const PORT = Number(process.env.PORT || (isMobileEdition ? 3001 : 3000));

async function startServer() {
  const seedInfo = await ensureDatabaseSeeded();
  console.log(`[DB] Mode=${seedInfo.mode} | Articles=${seedInfo.articles} | AutoSeed=${seedInfo.seededNow}`);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '2mb' }));

  // En-têtes de sécurité et SEO
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Compression Brotli & Gzip à la volée pour HTML, CSS, JS, JSON, SVG, XML
  app.use((req, res, next) => {
    const ae = String(req.headers['accept-encoding'] || '');
    const algo = ae.includes('br') ? 'br' : ae.includes('gzip') ? 'gzip' : '';
    if (!algo) return next();

    const origEnd = res.end.bind(res);
    const chunks = [];
    const origWrite = res.write.bind(res);

    const shouldCompress = () => {
      if (res.headersSent || res.getHeader('Content-Encoding')) return false;
      const ct = String(res.getHeader('Content-Type') || '');
      return /^(text\/|application\/(javascript|json|xml)|image\/svg\+xml)/i.test(ct);
    };

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      if (typeof cb === 'function') cb();
      return true;
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const buf = Buffer.concat(chunks);
      if (buf.length < 1024 || !shouldCompress()) {
        res.write = origWrite;
        res.end = origEnd;
        return origEnd(buf, cb);
      }
      const compressFn = algo === 'br' ? zlib.brotliCompress : zlib.gzip;
      compressFn(buf, (err, compressed) => {
        if (err) {
          res.write = origWrite;
          res.end = origEnd;
          return origEnd(buf, cb);
        }
        res.setHeader('Content-Encoding', algo);
        res.setHeader('Vary', 'Accept-Encoding');
        res.removeHeader('Content-Length');
        res.write = origWrite;
        res.end = origEnd;
        origEnd(compressed, cb);
      });
    };
    next();
  });

  // Négociation automatique WebP + cache long pour les images
  const imgMaxAge = isProd ? '30d' : '1h';
  const staticImgOpts = {
    maxAge: imgMaxAge,
    setHeaders: (res) => {
      res.setHeader('Vary', 'Accept');
    },
  };
  const webpMiddleware = (dir) => (req, res, next) => {
    const accept = String(req.headers.accept || '');
    if (accept.includes('image/webp') && /\.(png|jpe?g)$/i.test(req.path)) {
      const candidate = path.join(dir, req.path.replace(/\.(png|jpe?g)$/i, '.webp'));
      if (fs.existsSync(candidate)) {
        req.url = req.url.replace(/\.(png|jpe?g)(\?|$)/i, '.webp$2');
      }
    }
    next();
  };

  const imagesDir = path.resolve(process.cwd(), 'images_articles');
  if (fs.existsSync(imagesDir)) {
    app.use('/images-articles', webpMiddleware(imagesDir), express.static(imagesDir, staticImgOpts));
    app.use('/images_articles', webpMiddleware(imagesDir), express.static(imagesDir, staticImgOpts));
  }
  const imagesV2Dir = path.resolve(process.cwd(), 'images_articles_v2');
  if (fs.existsSync(imagesV2Dir)) {
    app.use('/images-articles-v2', webpMiddleware(imagesV2Dir), express.static(imagesV2Dir, staticImgOpts));
    app.use('/images_articles_v2', webpMiddleware(imagesV2Dir), express.static(imagesV2Dir, staticImgOpts));
  }
  const imagesServicesNestedDir = path.resolve(process.cwd(), 'images_services', 'images_services');
  const imagesServicesDir = path.resolve(process.cwd(), 'images_services');
  for (const dir of [imagesServicesNestedDir, imagesServicesDir]) {
    if (fs.existsSync(dir)) {
      app.use('/images-services', webpMiddleware(dir), express.static(dir, staticImgOpts));
      app.use('/images_services', webpMiddleware(dir), express.static(dir, staticImgOpts));
    }
  }
  const publicDir = path.resolve(process.cwd(), 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir, {
      maxAge: imgMaxAge,
      setHeaders: (res, filePath) => {
        if (/\.(txt|xml)$/i.test(filePath)) {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      },
    }));
  }

  // SEO : robots.txt & sitemap.xml dynamiques adaptés au domaine courant
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /pro/',
      'Disallow: /espace-technicien',
      'Disallow: /api/',
      'Disallow: /panier',
      'Disallow: /commander',
      'Disallow: /mon-compte',
      'Disallow: /favoris',
      'Disallow: /comparer',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
      '',
    ].join('\n');
    res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(body);
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      const origin = String(process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
      const today = new Date().toISOString().slice(0, 10);
      const staticPaths = [
        ['/', 'daily', '1.0'],
        ['/boutique', 'daily', '0.9'],
        ['/categories', 'weekly', '0.9'],
        ['/packs-offres', 'daily', '0.8'],
        ['/nos-marques', 'weekly', '0.8'],
        ['/services', 'weekly', '0.9'],
        ['/notre-location', 'monthly', '0.8'],
        ['/contact', 'monthly', '0.7'],
        ['/livraison-retours', 'monthly', '0.5'],
        ['/conditions-generales', 'monthly', '0.4'],
      ];
      const [familles, articles] = await Promise.all([
        queryAll('SELECT slug FROM familles WHERE is_active = 1 ORDER BY ordre ASC'),
        queryAll('SELECT slug FROM articles WHERE is_active = 1 ORDER BY id DESC'),
      ]);
      const esc = (s) => String(s || '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
      const entries = [
        ...staticPaths.map(([p, cf, pr]) => `  <url><loc>${esc(origin + p)}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`),
        ...familles.map((f) => `  <url><loc>${esc(`${origin}/categorie/${encodeURIComponent(f.slug)}`)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`),
        ...articles.map((a) => `  <url><loc>${esc(`${origin}/produit/${encodeURIComponent(a.slug)}`)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`),
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
      res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(xml);
    } catch (err) {
      res.status(500).send('');
    }
  });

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
  app.use('/api/technicien', technicienRoutes);

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      const indexPath = path.join(distDir, 'index.html');
      app.use(express.static(distDir, {
        index: false,
        maxAge: '365d',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          }
        },
      }));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api')) {
          return res.status(404).json({ error: 'Route API introuvable.' });
        }
        const rawHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
        const injectedHtml = rawHtml.replace(
          '</head>',
          `<script>window.__BP_EDITION__="${EDITION}";</script></head>`
        );
        res.type('html').set('Cache-Control', 'no-cache, must-revalidate').send(injectedHtml);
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
        watch: { ignored: ['**/*.mp4', '**/data/**', '**/dist/**'] },
      },
      appType: 'spa',
    });
    vite.watcher?.on('error', () => {});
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

