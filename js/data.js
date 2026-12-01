// js/data.js
// Struktur Basis Data Relasional: USERS, PRODUCTS, INGREDIENTS, RECIPES_BOM, TRANSACTIONS_ORDERS

const STORAGE_KEY = 'realme_bakery_erp_v2_cloud';

function getFutureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const DEFAULT_STATE = {
  currentRole: 'admin',
  // 5 bahan baku memicu peringatan stok/kedaluwarsa agar sesuai dengan indikator Peringatan (5)
  ingredients: [
    { id: 1, name: 'Tepung Terigu Protein Tinggi', unit: 'gram', stock: 14000, minStock: 3000, cost: 16, expiryDate: getFutureDate(30) },
    { id: 2, name: 'Mentega / Butter Unsalted', unit: 'gram', stock: 2400, minStock: 1000, cost: 95, expiryDate: getFutureDate(3) },
    { id: 3, name: 'Gula Pasir Halus', unit: 'gram', stock: 9000, minStock: 2000, cost: 18, expiryDate: getFutureDate(60) },
    { id: 4, name: 'Telur Ayam Segar', unit: 'butir', stock: 18, minStock: 24, cost: 2200, expiryDate: getFutureDate(10) },
    { id: 5, name: 'Ragi Instan (Yeast)', unit: 'gram', stock: 420, minStock: 150, cost: 120, expiryDate: getFutureDate(2) },
    { id: 6, name: 'Cokelat Couverture Dark', unit: 'gram', stock: 950, minStock: 1500, cost: 130, expiryDate: getFutureDate(18) },
    { id: 7, name: 'Susu Cair Full Cream', unit: 'ml', stock: 3500, minStock: 1000, cost: 22, expiryDate: getFutureDate(4) }
  ],
  products: [
    { id: 101, name: 'Choco Chip Soft Cookies', category: 'Cookies', price: 18000, stock: 24, emoji: '🍪' },
    { id: 102, name: 'Croissant Butter Almond', category: 'Pastry', price: 22000, stock: 15, emoji: '🥐' },
    { id: 103, name: 'Roti Sobek Cokelat Keju', category: 'Roti Manis', price: 28000, stock: 12, emoji: '🍞' },
    { id: 104, name: 'Butter Brioche Bun', category: 'Roti Manis', price: 16000, stock: 18, emoji: '🥯' },
    { id: 105, name: 'Oatmeal Raisin Cookies', category: 'Cookies', price: 15000, stock: 20, emoji: '🥠' },
    { id: 106, name: 'Custom Birthday Cake (PO)', category: 'Kue Ulang Tahun', price: 185000, stock: 99, isCustomPO: true, emoji: '🎂' }
  ],
  recipesBom: [
    { productId: 101, ingredientId: 1, qty: 80 },
    { productId: 101, ingredientId: 2, qty: 35 },
    { productId: 101, ingredientId: 3, qty: 40 },
    { productId: 101, ingredientId: 6, qty: 45 },

    { productId: 102, ingredientId: 1, qty: 120 },
    { productId: 102, ingredientId: 2, qty: 45 },
    { productId: 102, ingredientId: 5, qty: 4 },
    { productId: 102, ingredientId: 7, qty: 40 },

    { productId: 103, ingredientId: 1, qty: 250 },
    { productId: 103, ingredientId: 4, qty: 2 },
    { productId: 103, ingredientId: 5, qty: 6 },
    { productId: 103, ingredientId: 6, qty: 60 },
    { productId: 103, ingredientId: 7, qty: 100 },

    { productId: 104, ingredientId: 1, qty: 100 },
    { productId: 104, ingredientId: 2, qty: 30 },
    { productId: 104, ingredientId: 4, qty: 1 },
    { productId: 104, ingredientId: 7, qty: 50 },

    { productId: 105, ingredientId: 1, qty: 75 },
    { productId: 105, ingredientId: 2, qty: 25 },
    { productId: 105, ingredientId: 3, qty: 35 },

    { productId: 106, ingredientId: 1, qty: 500 },
    { productId: 106, ingredientId: 2, qty: 250 },
    { productId: 106, ingredientId: 3, qty: 300 },
    { productId: 106, ingredientId: 4, qty: 6 },
    { productId: 106, ingredientId: 6, qty: 200 }
  ],
  kitchenOrders: [
    {
      id: 'PO-2026-01',
      customer: 'Ibu Felicia (Acara Kantor)',
      dueDate: getFutureDate(1),
      note: 'Tulisan: Selamat Sukses, tambah lilin',
      items: [{ name: 'Custom Birthday Cake (PO)', qty: 1 }],
      status: 'received',
      createdAt: '09:15'
    },
    {
      id: 'PO-2026-02',
      customer: 'Bpk. Hendra',
      dueDate: getFutureDate(0),
      note: 'Box isi 10 pcs hangat',
      items: [{ name: 'Croissant Butter Almond', qty: 10 }],
      status: 'baking',
      createdAt: '10:05'
    }
  ],
  transactions: [
    {
      id: 'TRX-8801',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      type: 'Ready-Stock',
      summary: 'Choco Chip Soft Cookies (4x), Croissant Butter Almond (2x)',
      total: 116000,
      cogs: 59350
    },
    {
      id: 'TRX-8802',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      type: 'Ready-Stock',
      summary: 'Roti Sobek Cokelat Keju (2x)',
      total: 56000,
      cogs: 37040
    }
  ]
};

let appState = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn('Gagal memuat localStorage:', e);
  }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function resetDemoState() {
  localStorage.removeItem(STORAGE_KEY);
  appState = JSON.parse(JSON.stringify(DEFAULT_STATE));
  saveState();
}

function formatRupiah(num) {
  return 'Rp ' + Math.round(num).toLocaleString('id-ID');
}

function calculateProductCOGS(productId) {
  const bomItems = appState.recipesBom.filter(r => r.productId === productId);
  let totalCost = 0;
  bomItems.forEach(item => {
    const ing = appState.ingredients.find(i => i.id === item.ingredientId);
    if (ing) {
      totalCost += ing.cost * item.qty;
    }
  });
  return totalCost;
}

function deductIngredientsByBOM(productId, qtyMultiplier) {
  const bomItems = appState.recipesBom.filter(r => r.productId === productId);
  bomItems.forEach(item => {
    const ing = appState.ingredients.find(i => i.id === item.ingredientId);
    if (ing) {
      ing.stock = Math.max(0, ing.stock - (item.qty * qtyMultiplier));
    }
  });
}
