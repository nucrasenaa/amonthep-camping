import { mkdir, writeFile } from 'node:fs/promises';

const sourcePages = [
  {
    category: 'mix',
    label: 'แคมป์ปิ้ง',
    take: 20,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment',
  },
  {
    category: 'tent',
    label: 'เต็นท์และที่พัก',
    take: 7,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/tents',
  },
  {
    category: 'gear',
    label: 'อุปกรณ์แคมป์ปิ้ง',
    take: 20,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/tent-equipment',
  },
  {
    category: 'chair',
    label: 'โต๊ะและเก้าอี้สนาม',
    take: 20,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/camping-chairs',
  },
  {
    category: 'table',
    label: 'โต๊ะสนาม',
    take: 5,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/camping-tables',
  },
  {
    category: 'sleep',
    label: 'ถุงนอนและรองนอน',
    take: 5,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/sleeping-bags',
  },
  {
    category: 'accessory',
    label: 'อุปกรณ์เสริม',
    take: 10,
    url: 'https://www.central.co.th/en/sports-travel/outdoor-recreation/camping-equipment/camping-accessories',
  },
];

const headers = {
  'user-agent': 'Mozilla/5.0 (compatible; Amonthep Camping demo catalogue)',
};

function readJsonObject(text, start) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') inString = false;
      continue;
    }
    if (character === '"') inString = true;
    else if (character === '{') depth += 1;
    else if (character === '}' && --depth === 0) return text.slice(start, index + 1);
  }
  return null;
}

async function getHits(page) {
  const response = await fetch(page.url, { headers });
  if (!response.ok) throw new Error('Could not read ' + page.url + ': ' + response.status);
  const html = await response.text();
  const match = html.match(/<script>self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)<\/script>/);
  if (!match) throw new Error('No Next.js payload found for ' + page.url);
  const decoded = JSON.parse('"' + match[1] + '"');
  const marker = decoded.indexOf('initialData');
  if (marker < 0) throw new Error('No product payload found for ' + page.url);
  const data = JSON.parse(readJsonObject(decoded, marker + 'initialData'.length + 2));
  if (!Array.isArray(data.hits)) throw new Error('No product hits found for ' + page.url);
  return data.hits;
}

function withoutBrand(text, brand) {
  const cleaned = brand
    ? text.replace(new RegExp(brand.replace(/[.*+?^{}()|[\]\\$]/g, '\\$&'), 'gi'), '')
    : text;
  return cleaned
    .replace(/\s+/g, ' ')
    .replace(/^\s*[|:/,-]+\s*|\s*[|:/,-]+\s*$/g, '')
    .trim();
}

function toRecord(product, page, index) {
  const id = product.id || product.objectID || page.category + '-' + index;
  const brand = product.brand_name || '';
  const imagePath = product.image_url || product.image || '';
  const imageUrl = imagePath.startsWith('http')
    ? imagePath
    : 'https://assets.central.co.th/' + imagePath;
  const salePrice = Number(product.final_price || product.price || 0);
  const listPrice = Number(product.price || 0);
  return {
    id,
    name: withoutBrand(product.name_th || product.name_en || 'สินค้าแคมป์ปิ้ง', brand),
    englishName: withoutBrand((product.name_en || '').replace(/\s+/g, ' ').trim(), brand),
    brand,
    price: salePrice,
    listPrice: listPrice > salePrice ? listPrice : 0,
    color: product.color_group_th || product.color_th || '',
    image: '/products/' + id + '.webp',
    source: 'https://www.central.co.th/th/' + (product.url_key || ''),
    sourcePage: page.url,
    category: page.category,
    categoryLabel: page.label,
    imageUrl,
  };
}

const all = [];
for (const page of sourcePages) {
  const hits = await getHits(page);
  const selected = hits
    .filter((product) => product.image_url || product.image)
    .slice(0, page.take);
  all.push(...selected.map((product, index) => toRecord(product, page, all.length + index)));
}

const unique = [...new Map(all.map((product) => [product.id, product])).values()]
  .filter((product) => product.price > 0 && product.imageUrl)
  .slice(0, 60);

await mkdir('public/products', { recursive: true });
await mkdir('lib', { recursive: true });

const downloaded = [];
for (const product of unique) {
  try {
    const response = await fetch(product.imageUrl, { headers });
    if (!response.ok) {
      console.warn('Skip image ' + product.id + ': ' + response.status);
      continue;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    await writeFile('public/products/' + product.id + '.webp', bytes);
    const { imageUrl: _, ...record } = product;
    downloaded.push(record);
  } catch (error) {
    console.warn('Skip image ' + product.id + ': ' + error.message);
  }
}

const sourceText = JSON.stringify(downloaded, null, 2);
const typeShape = [
  "export type ProductCategory = 'mix' | 'tent' | 'gear' | 'chair' | 'table' | 'sleep' | 'accessory';",
  '',
  'export const categoryLabels: Record<ProductCategory, string> = {',
  "  mix: 'แคมป์ปิ้ง',",
  "  tent: 'เต็นท์และที่พัก',",
  "  gear: 'อุปกรณ์แคมป์ปิ้ง',",
  "  chair: 'โต๊ะและเก้าอี้สนาม',",
  "  table: 'โต๊ะสนาม',",
  "  sleep: 'ถุงนอนและรองนอน',",
  "  accessory: 'อุปกรณ์เสริม',",
  '};',
  '',
  'export type Product = {',
  '  id: string;',
  '  name: string;',
  '  englishName: string;',
  '  brand: string;',
  '  price: number;',
  '  listPrice: number;',
  '  color: string;',
  '  image: string;',
  '  source: string;',
  '  sourcePage: string;',
  '  category: ProductCategory;',
  '  categoryLabel: string;',
  '};',
  '',
  'export const products: Product[] = ',
].join('\n');
await writeFile('lib/products.ts', typeShape + sourceText + ';\n');
console.log('Collected ' + downloaded.length + ' products and downloaded ' + downloaded.length + ' images.');

