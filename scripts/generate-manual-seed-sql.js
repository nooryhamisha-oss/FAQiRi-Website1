import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source = JSON.parse(await readFile(path.join(root, 'src/shop/seed.json'), 'utf8'));
const quote = (value) => value == null ? 'null' : `'${String(value).replaceAll("'", "''")}'`;
const json = (value) => `${quote(JSON.stringify(value))}::jsonb`;
const statements = [
  '-- Generated from src/shop/seed.json by scripts/generate-manual-seed-sql.js.',
  '-- 42 verified seed products only; CSV-only candidates are not included.',
  '-- Inserts use DO NOTHING so existing product or image edits are never replaced.',
  'begin;',
];
for (const p of source.products) {
  const title = p.name?.en || `Product ${p.id}`;
  const descEn = p.desc?.en || '';
  const descFa = p.desc?.fa || '';
  const slug = `${title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'}-${p.id}`;
  const deals = p.deal ? [p.deal] : [];
  statements.push(`insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select ${Number(p.id)},${quote(slug)},${quote(p.cat)},${quote(title)},${quote(p.name?.fa || null)},${quote(descEn.split(/\\r?\\n/)[0])},${quote(descFa.split(/\\r?\\n/)[0] || null)},${quote(descEn)},${quote(descFa || null)},${Number(p.price)},'AFN',${p.old == null ? 'null' : Number(p.old)},${quote(p.note?.en || '')},null,${Math.max(1, Number(p.minQty || 1))},${json(deals)},${quote(p.badge || '')},false,'draft',${Number(p.id)},${Boolean(p.inStock)},${Number(p.rating || 0)},${Number(p.reviews || 0)},true)
where exists(select 1 from public.faqiri_categories c where c.id=${quote(p.cat)})
on conflict (legacy_id) do nothing;`);
  for (const [index, sourcePath] of (p.images || []).entries()) {
    const localPath = path.join(root, 'public', sourcePath.slice(1).split('/').map(decodeURIComponent).join(path.sep));
    const bytes = await readFile(localPath);
    const digest = createHash('sha256').update(bytes).digest('hex');
    const cleanName = path.basename(sourcePath.split('?')[0]).replace(/[^a-zA-Z0-9_.-]+/g, '_');
    const storagePath = `products/legacy-${p.id}/${index + 1}-${cleanName}`;
    statements.push(`insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,${quote(storagePath)},${quote(sourcePath)},${quote(digest)},${quote(title)},${index},${index === 0},'pending'
from public.faqiri_products p where p.legacy_id=${Number(p.id)}
on conflict (storage_path) do nothing;`);
  }
}
statements.push('commit;', '');
const output = path.join(root, 'supabase/manual-setup/007_import_42_verified_products.sql');
await writeFile(output, statements.join('\n\n'), 'utf8');
console.log(`Wrote ${path.relative(root, output)} for ${source.products.length} source products.`);
