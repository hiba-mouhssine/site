import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { ensureDatabaseSeeded, DB_MODE } from './db.mjs';
import publicRoutes from './routes/public.mjs';
import adminRoutes from './routes/admin.mjs';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';

async function startServer() {
  const seedInfo = await ensureDatabaseSeeded();
  console.log(`[DB] Mode=${seedInfo.mode} | Articles=${seedInfo.articles} | AutoSeed=${seedInfo.seededNow}`);

  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({ ok: true, db: DB_MODE, timestamp: new Date().toISOString() });
  });

  // Routes API
  app.use('/api', publicRoutes);
  app.use('/api/admin', adminRoutes);

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api')) {
          return res.status(404).json({ error: 'Route API introuvable.' });
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      console.warn('[WARN] Dossier dist/ introuvable. Lancez "npm run build" avant --prod.');
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[BADRPHONE] Serveur prêt sur http://localhost:${PORT} (${isProd ? 'production' : 'développement'})`);
  });
}

startServer().catch((err) => {
  console.error('Échec démarrage serveur:', err);
  process.exit(1);
});

