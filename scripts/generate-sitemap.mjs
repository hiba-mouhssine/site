import fs from 'node:fs';
import path from 'node:path';
import { queryAll } from '../server/db.mjs';

const SITE_URL = String(process.env.SITE_URL || 'https://badrphone.ma').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const staticRoutes = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/boutique', changefreq: 'daily', priority: '0.9' },
  { path: '/categories', changefreq: 'weekly', priority: '0.9' },
  { path: '/packs-offres', changefreq: 'daily', priority: '0.8' },
  { path: '/nos-marques', changefreq: 'weekly', priority: '0.8' },
  { path: '/services', changefreq: 'weekly', priority: '0.9' },
  { path: '/notre-location', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/livraison-retours', changefreq: 'monthly', priority: '0.5' },
  { path: '/conditions-generales', changefreq: 'monthly', priority: '0.4' },
];

function escXml(str) {
  return String(str || '').replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return ch;
    }
  });
}

const [familles, articles] = await Promise.all([
  queryAll('SELECT slug FROM familles WHERE is_active = 1 ORDER BY ordre ASC'),
  queryAll('SELECT slug FROM articles WHERE is_active = 1 ORDER BY id DESC'),
]);

const urls = [
  ...staticRoutes.map((r) => ({ ...r, loc: `${SITE_URL}${r.path}` })),
  ...familles.map((f) => ({ loc: `${SITE_URL}/categorie/${encodeURIComponent(f.slug)}`, changefreq: 'weekly', priority: '0.8' })),
  ...articles.map((a) => ({ loc: `${SITE_URL}/produit/${encodeURIComponent(a.slug)}`, changefreq: 'weekly', priority: '0.7' })),
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) => `  <url><loc>${escXml(u.loc)}</loc><lastmod>${today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${urls.length} URLs.`);
process.exit(0);

