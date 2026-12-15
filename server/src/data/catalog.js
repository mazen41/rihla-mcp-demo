// Product data for the Rihla Supply demo store.
// In a real store this module is the only thing that changes: it would read the
// shop's own database or catalog API. The tools never touch storage directly.

export const CURRENCY = 'USD';

export const PRODUCTS = [
  {
    id: 'p_atlas45',
    slug: 'atlas-45l-trek-backpack',
    name: 'Atlas 45L Trek Backpack',
    brand: 'Atlas',
    category: 'backpacks',
    price: 189,
    summary: 'Load-hauler for multi-day trips, 45 litres, rain cover included.',
    description:
      'A 45 litre panel-loader with an aluminium frame, a floating lid and a bottom compartment for a sleeping bag. Carries 15 kg comfortably.',
    tags: ['hiking', 'multi-day', 'rain-cover', 'carry-on'],
    variants: [
      { sku: 'ATL45-BLK', color: 'black', size: '45L', stock: 6 },
      { sku: 'ATL45-SND', color: 'sand', size: '45L', stock: 0 },
      { sku: 'ATL45-OLV', color: 'olive', size: '45L', stock: 4 }
    ],
    deliveryDays: 3,
    returnWindowDays: 30
  },
  {
    id: 'p_dune28',
    slug: 'dune-28l-daypack',
    name: 'Dune 28L Daypack',
    brand: 'Atlas',
    category: 'backpacks',
    price: 119,
    summary: 'Everyday daypack with a padded laptop sleeve and a ventilated back panel.',
    description:
      'Fits a 16 inch laptop. Side compression straps, a quick-access top pocket and a ventilated back panel for hot days.',
    tags: ['everyday', 'laptop', 'day-hike', 'carry-on'],
    variants: [
      { sku: 'DUN28-BLK', color: 'black', size: '28L', stock: 12 },
      { sku: 'DUN28-GRY', color: 'grey', size: '28L', stock: 3 }
    ],
    deliveryDays: 2,
    returnWindowDays: 30
  },
  {
    id: 'p_caravan60',
    slug: 'caravan-duffel-60l',
    name: 'Caravan Duffel 60L',
    brand: 'Caravan',
    category: 'bags',
    price: 149,
    summary: 'Check-in duffel that converts to a backpack, 60 litres.',
    description:
      'Ripstop shell, lockable main zip, and stowable shoulder straps so it can be carried as a backpack at the airport.',
    tags: ['duffel', 'check-in', 'convertible'],
    variants: [
      { sku: 'CAR60-OLV', color: 'olive', size: '60L', stock: 5 },
      { sku: 'CAR60-BLK', color: 'black', size: '60L', stock: 1 }
    ],
    deliveryDays: 4,
    returnWindowDays: 30
  },
  {
    id: 'p_mirage_tee',
    slug: 'mirage-merino-tee',
    name: 'Mirage Merino Tee',
    brand: 'Mirage',
    category: 'apparel',
    price: 69,
    summary: 'Merino wool tee that stays fresh for several days of travel.',
    description: '17.5 micron merino, 150 gsm. Odour resistant, machine washable, packs to the size of a fist.',
    tags: ['merino', 'travel', 'light-packing'],
    variants: [
      { sku: 'MIR-S', color: 'sand', size: 'S', stock: 4 },
      { sku: 'MIR-M', color: 'sand', size: 'M', stock: 7 },
      { sku: 'MIR-L', color: 'sand', size: 'L', stock: 2 },
      { sku: 'MIR-XL', color: 'sand', size: 'XL', stock: 0 }
    ],
    deliveryDays: 2,
    returnWindowDays: 14
  },
  {
    id: 'p_khamsin_shell',
    slug: 'khamsin-shell-jacket',
    name: 'Khamsin Shell Jacket',
    brand: 'Khamsin',
    category: 'apparel',
    price: 210,
    summary: 'Packable 3-layer rain shell, taped seams, helmet-compatible hood.',
    description: '3-layer waterproof shell at 280 g. Packs into its own chest pocket.',
    tags: ['waterproof', 'packable', 'hiking'],
    variants: [
      { sku: 'KHA-M', color: 'slate', size: 'M', stock: 2 },
      { sku: 'KHA-L', color: 'slate', size: 'L', stock: 5 },
      { sku: 'KHA-XL', color: 'slate', size: 'XL', stock: 1 }
    ],
    deliveryDays: 3,
    returnWindowDays: 30
  },
  {
    id: 'p_oasis_bottle',
    slug: 'oasis-water-bottle-1l',
    name: 'Oasis Water Bottle 1L',
    brand: 'Oasis',
    category: 'bottles',
    price: 32,
    summary: 'Insulated 1 litre bottle, 24 hours cold, 12 hours hot.',
    description: 'Double-wall stainless steel with a leak-proof cap and a wide mouth for ice.',
    tags: ['insulated', 'bottle', 'everyday'],
    variants: [
      { sku: 'OAS1L-SND', color: 'sand', size: '1L', stock: 20 },
      { sku: 'OAS1L-BLK', color: 'black', size: '1L', stock: 15 }
    ],
    deliveryDays: 2,
    returnWindowDays: 30
  },
  {
    id: 'p_cubes3',
    slug: 'sirocco-packing-cubes',
    name: 'Sirocco Packing Cubes (Set of 3)',
    brand: 'Sirocco',
    category: 'accessories',
    price: 39,
    summary: 'Three lightweight packing cubes with compression zips.',
    description: 'Sizes 30x20, 25x17 and 20x12 cm, 40 denier ripstop, two-way compression zips.',
    tags: ['organisation', 'light-packing', 'accessory'],
    variants: [{ sku: 'SIR3-SND', color: 'sand', size: 'set', stock: 30 }],
    deliveryDays: 2,
    returnWindowDays: 30
  },
  {
    id: 'p_tide_dry',
    slug: 'tide-dry-bag-20l',
    name: 'Tide Dry Bag 20L',
    brand: 'Tide',
    category: 'accessories',
    price: 55,
    summary: 'Roll-top 20 litre dry bag for boat days and river crossings.',
    description: '500D PVC-free tarpaulin, welded seams, roll-top closure with a shoulder strap.',
    tags: ['waterproof', 'boat', 'accessory'],
    variants: [
      { sku: 'TID20-YLW', color: 'yellow', size: '20L', stock: 8 },
      { sku: 'TID20-GRN', color: 'green', size: '20L', stock: 0 }
    ],
    deliveryDays: 3,
    returnWindowDays: 30
  }
];

const stockOf = (product) => product.variants.reduce((total, variant) => total + variant.stock, 0);

export const productUrl = (product) => `/products/${product.slug}`;

export function listFacets() {
  const categories = [...new Set(PRODUCTS.map((p) => p.category))].sort();
  const brands = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
  const tags = [...new Set(PRODUCTS.flatMap((p) => p.tags))].sort();
  const colors = [...new Set(PRODUCTS.flatMap((p) => p.variants.map((v) => v.color)))].sort();
  const sizes = [...new Set(PRODUCTS.flatMap((p) => p.variants.map((v) => v.size)))];
  const prices = PRODUCTS.map((p) => p.price);
  return {
    currency: CURRENCY,
    categories,
    brands,
    tags,
    colors,
    sizes,
    priceRange: { min: Math.min(...prices), max: Math.max(...prices) },
    note: 'Pass these exact values to search_products. Leave a filter out rather than guessing a value.'
  };
}

export function searchProducts({ text, category, brand, tag, color, maxPrice, inStockOnly, limit = 6 } = {}) {
  const needle = text ? text.toLowerCase() : null;
  const matches = PRODUCTS.filter((product) => {
    if (category && product.category !== category) return false;
    if (brand && product.brand !== brand) return false;
    if (tag && !product.tags.includes(tag)) return false;
    if (color && !product.variants.some((variant) => variant.color === color)) return false;
    if (typeof maxPrice === 'number' && product.price > maxPrice) return false;
    if (inStockOnly && stockOf(product) === 0) return false;
    if (needle) {
      const haystack = [product.name, product.brand, product.summary, product.description, ...product.tags]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });
  return matches.slice(0, limit).map((product) => {
    const stock = stockOf(product);
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      currency: CURRENCY,
      summary: product.summary,
      availability: stock === 0 ? 'out_of_stock' : stock <= 3 ? 'low_stock' : 'in_stock',
      unitsInStock: stock,
      url: productUrl(product)
    };
  });
}

export function getProduct({ slug, id }) {
  const product = PRODUCTS.find((item) => (slug ? item.slug === slug : item.id === id));
  if (!product) return null;
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    currency: CURRENCY,
    summary: product.summary,
    description: product.description,
    tags: product.tags,
    url: productUrl(product),
    deliveryEstimate: `${product.deliveryDays} working days`,
    returnWindowDays: product.returnWindowDays,
    variants: product.variants.map((variant) => ({
      sku: variant.sku,
      color: variant.color,
      size: variant.size,
      stock: variant.stock,
      availability: variant.stock === 0 ? 'out_of_stock' : variant.stock <= 3 ? 'low_stock' : 'in_stock'
    }))
  };
}

export function variantBySku(sku) {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((item) => item.sku === sku);
    if (variant) return { product, variant };
  }
  return null;
}

export function catalogueForSite() {
  return PRODUCTS.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category,
    price: product.price,
    currency: CURRENCY,
    summary: product.summary,
    unitsInStock: stockOf(product),
    url: productUrl(product)
  }));
}
