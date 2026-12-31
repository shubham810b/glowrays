import { ProductSlot, OrderActivity } from '../types';

/**
 * GLOWRAYS — 5 PRODUCT SLOTS (REFERENCE DATA)
 * -------------------------------------------
 * These 5 slots are pre-filled with reference products matching the Glowrays
 * snack club design theme. Replace any slot here later when your real catalog
 * is ready, OR edit any slot directly from the Admin tab in the app!
 */
export const REFERENCE_PRODUCT_SLOTS: ProductSlot[] = [
  {
    slotNumber: 1,
    id: 'slot-1',
    name: 'Matcha Crunch Bites',
    weight: '90g',
    tagline: 'Ceremonial Uji Matcha & Roasted Almond Clusters',
    description:
      'Crisp puffed quinoa and whole California almonds tumbled in stone-milled Uji matcha glaze. Lightly sweetened with organic coconut nectar.',
    category: 'Crunch Bites',
    badge: 'Bestseller',
    priceINR: 449,
    priceUSD: 5.5,
    stock: 72,
    image: './products/slot-1-matcha.jpg',
    themeBg: '#153D2A',
    themeBgDeep: '#0B2418',
    watermarkText: 'MATCHA CRUNCH',
    rating: 4.9,
    reviewCount: 142,
    weeklySales: [18, 22, 16, 24, 29, 25, 31],
    monthlySales: [14, 19, 17, 23, 21, 28, 25, 30, 34],
    isActive: true
  },
  {
    slotNumber: 2,
    id: 'slot-2',
    name: 'Mango Chili Gummies',
    weight: '90g',
    tagline: 'Sun-Ripened Alphonso Mango & Fiery Tajin Dust',
    description:
      'Real fruit pectin gummies crafted with sweet Alphonso mango puree and finished with a bright lime-chili kick that lingers cleanly.',
    category: 'Fruit Chews',
    badge: 'Trending',
    priceINR: 399,
    priceUSD: 5.0,
    stock: 64,
    image: './products/slot-2-mango.jpg',
    themeBg: '#A93C11',
    themeBgDeep: '#6E2005',
    watermarkText: 'MANGO CHILI',
    rating: 5.0,
    reviewCount: 198,
    weeklySales: [14, 18, 21, 15, 22, 19, 23],
    monthlySales: [12, 22, 16, 18, 13, 19, 27, 30, 23],
    isActive: true
  },
  {
    slotNumber: 3,
    id: 'slot-3',
    name: 'Berry Hibiscus Chews',
    weight: '90g',
    tagline: 'Tart Wildberry Medley & Steeped Hibiscus Petals',
    description:
      'Antioxidant-rich blackberry and raspberry fruit bites infused with dried crimson hibiscus flowers. Zero refined sugar or artificial dyes.',
    category: 'Fruit Chews',
    badge: 'Clean Label',
    priceINR: 429,
    priceUSD: 5.25,
    stock: 48,
    image: './products/slot-3-berry.jpg',
    themeBg: '#4A1942',
    themeBgDeep: '#270B22',
    watermarkText: 'BERRY HIBISCUS',
    rating: 4.8,
    reviewCount: 94,
    weeklySales: [11, 14, 13, 18, 16, 21, 19],
    monthlySales: [10, 13, 15, 19, 17, 22, 20, 24, 21],
    isActive: true
  },
  {
    slotNumber: 4,
    id: 'slot-4',
    name: 'Yuzu Ginger Crisps',
    weight: '85g',
    tagline: 'Zesty Japanese Yuzu & Caramelized Ginger Thins',
    description:
      'Paper-thin baked oat & rice crisps brightened with cold-pressed yuzu zest and warm crystallized ginger chunks for a crisp citrus snap.',
    category: 'Botanical Crisps',
    badge: 'Limited Batch',
    priceINR: 469,
    priceUSD: 5.75,
    stock: 39,
    image: './products/slot-4-yuzu.jpg',
    themeBg: '#9A5B13',
    themeBgDeep: '#5A3206',
    watermarkText: 'YUZU GINGER',
    rating: 4.9,
    reviewCount: 76,
    weeklySales: [9, 12, 15, 14, 19, 17, 22],
    monthlySales: [8, 11, 14, 16, 15, 20, 18, 25, 26],
    isActive: true
  },
  {
    slotNumber: 5,
    id: 'slot-5',
    name: 'Cacao Sea Salt Pops',
    weight: '100g',
    tagline: '70% Single-Origin Dark Cacao & Flaky Sea Salt',
    description:
      'Air-popped sorghum & hazelnut crunch spheres coated in rich 70% dark cacao butter and topped with hand-harvested sea salt flakes.',
    category: 'Crunch Bites',
    badge: 'Chef Pick',
    priceINR: 499,
    priceUSD: 6.0,
    stock: 55,
    image: './products/slot-5-cacao.jpg',
    themeBg: '#281E1A',
    themeBgDeep: '#120C0A',
    watermarkText: 'CACAO POPS',
    rating: 4.9,
    reviewCount: 115,
    weeklySales: [16, 15, 19, 21, 20, 26, 28],
    monthlySales: [15, 17, 19, 21, 24, 22, 27, 29, 31],
    isActive: true
  }
];

export const INITIAL_ORDERS_ACTIVITY: OrderActivity[] = [
  {
    id: '#GLW-1042',
    customerName: 'Aarav Mehta',
    customerPhone: '9876543210',
    customerAddress: 'Indiranagar, Bengaluru',
    items: [
      {
        id: 'slot-1',
        kind: 'product',
        title: 'Matcha Crunch Bites',
        subtitle: '90g',
        unitPriceINR: 449,
        unitPriceUSD: 5.5,
        quantity: 1,
        image: './products/slot-1-matcha.jpg',
        themeBg: '#153D2A',
        slotNumber: 1
      },
      {
        id: 'slot-2',
        kind: 'product',
        title: 'Mango Chili Gummies',
        subtitle: '90g',
        unitPriceINR: 399,
        unitPriceUSD: 5.0,
        quantity: 1,
        image: './products/slot-2-mango.jpg',
        themeBg: '#A93C11',
        slotNumber: 2
      }
    ],
    totalINR: 848,
    totalUSD: 10.5,
    currency: 'INR',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    whatsappUrl: '',
    messagePreview: 'Sample reference order'
  }
];
