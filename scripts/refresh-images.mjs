import { queryAll, executeSql } from '../server/db.mjs';
import { matchProductImage } from '../server/image-matcher.mjs';

const rows = await queryAll('SELECT id, code, libelle, famille_id FROM articles');
const stats = {};
for (const r of rows) {
  const url = matchProductImage(r.id, r.code, r.libelle, r.famille_id);
  await executeSql('UPDATE articles SET image_url = ? WHERE id = ?', [url, r.id]);
  stats[url] = (stats[url] || 0) + 1;
}
console.log('Images mises à jour:', rows.length);
console.log(stats);
process.exit(0);

