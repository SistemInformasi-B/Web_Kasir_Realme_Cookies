// js/pos.js
// Modul Kasir Point of Sale (POS) Touch-Friendly & Pre-Order

let cart = [];
let selectedCategory = 'all';
let searchQuery = '';
let orderType = 'ready';

function initPOS() {
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cat-btn').forEach(b => {
        b.classList.remove('active', 'bg-[#2c1810]', 'text-white', 'font-bold');
        b.classList.add('bg-[#f7efe4]', 'text-stone-700', 'font-semibold');
      });
      btn.classList.add('active', 'bg-[#2c1810]', 'text-white', 'font-bold');
      btn.classList.remove('bg-[#f7efe4]', 'text-stone-700', 'font-semibold');
      selectedCategory = btn.dataset.cat;
      renderPOSProducts();
    });
  });

  document.getElementById('pos-search').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderPOSProducts();
  });

  const btnReady = document.getElementById('type-ready');
  const btnPO = document.getElementById('type-preorder');
  const poFields = document.getElementById('preorder-fields');

  btnReady.addEventListener('click', () => {
    orderType = 'ready';
    btnReady.classList.add('active');
    btnPO.classList.remove('active');
    poFields.classList.add('hidden');
  });

  btnPO.addEventListener('click', () => {
    orderType = 'preorder';
    btnPO.classList.add('active');
    btnReady.classList.remove('active');
    poFields.classList.remove('hidden');
    document.getElementById('po-date').value = getFutureDate(1);
  });

  document.getElementById('btn-clear-cart').addEventListener('click', () => {
    cart = [];
    renderCart();
  });

  document.getElementById('cash-received').addEventListener('input', updateChangeDisplay);
  document.getElementById('btn-checkout').addEventListener('click', handleCheckout);

  renderPOSProducts();
  renderCart();
}

function renderPOSProducts() {
  const grid = document.getElementById('pos-product-grid');
  const filtered = appState.products.filter(p => {
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  grid.innerHTML = filtered.map(p => {
    const isOut = !p.isCustomPO && p.stock <= 0;
    return `
      <button onclick="addToCart(${p.id})" ${isOut ? 'disabled' : ''}
        class="text-left bg-[#fffdf9] p-4 rounded-2xl border border-amber-900/10 hover:border-amber-500 hover:shadow-md active:scale-[0.98] transition flex flex-col justify-between ${isOut ? 'opacity-50 cursor-not-allowed' : ''}">
        <div>
          <div class="flex items-start justify-between mb-3">
            <span class="text-3xl drop-shadow-sm">${p.emoji}</span>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full ${p.isCustomPO ? 'bg-purple-100 text-purple-700' : (p.stock <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700')}">
              ${p.isCustomPO ? 'Pre-Order' : `Stok: ${p.stock}`}
            </span>
          </div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-stone-400">${p.category}</p>
          <h3 class="font-extrabold text-sm text-stone-900 leading-snug mt-0.5">${p.name}</h3>
        </div>
        <div class="mt-3 pt-2.5 border-t border-amber-900/5 flex items-center justify-between">
          <span class="font-extrabold text-sm text-amber-700">${formatRupiah(p.price)}</span>
          <span class="w-7 h-7 rounded-lg bg-[#f7efe4] text-espresso-900 flex items-center justify-center font-extrabold text-sm">+</span>
        </div>
      </button>
    `;
  }).join('');
}

function addToCart(productId) {
  const product = appState.products.find(p => p.id === productId);
  if (!product) return;

  if (product.isCustomPO && orderType !== 'preorder') {
    document.getElementById('type-preorder').click();
    showToast('Mode otomatis dialihkan ke Pre-Order untuk kue ulang tahun.', 'info');
  }

  const existing = cart.find(c => c.productId === productId);
  if (existing) {
    if (orderType === 'ready' && !product.isCustomPO && existing.qty >= product.stock) {
      showToast('Stok etalase tidak mencukupi! Gunakan mode Pre-Order atau produksi batch di dapur.', 'error');
      return;
    }
    existing.qty += 1;
  } else {
    cart.push({ productId: product.id, name: product.name, price: product.price, qty: 1 });
  }
  renderCart();
}

function updateCartQty(productId, delta) {
  const idx = cart.findIndex(c => c.productId === productId);
  if (idx === -1) return;
  const product = appState.products.find(p => p.id === productId);

  const nextQty = cart[idx].qty + delta;
  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else {
    if (orderType === 'ready' && product && !product.isCustomPO && nextQty > product.stock) {
      showToast('Melebihi stok etalase tersedia.', 'error');
      return;
    }
    cart[idx].qty = nextQty;
  }
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  if (cart.length === 0) {
    container.innerHTML = '<p class="text-xs text-stone-400 text-center py-8">Belum ada produk dipilih. Ketuk kartu produk di samping.</p>';
    document.getElementById('cart-subtotal').textContent = 'Rp 0';
    document.getElementById('cart-total').textContent = 'Rp 0';
    updateChangeDisplay();
    return;
  }

  let subtotal = 0;
  container.innerHTML = cart.map(item => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;
    return `
      <div class="flex items-center justify-between bg-[#fdf8f3] p-2.5 rounded-xl border border-amber-900/10">
        <div class="min-w-0 flex-1 pr-2">
          <p class="text-xs font-bold text-stone-900 truncate">${item.name}</p>
          <p class="text-[11px] text-stone-500">${formatRupiah(item.price)} x ${item.qty}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button onclick="updateCartQty(${item.productId}, -1)" class="w-6 h-6 rounded-lg bg-white border border-stone-200 text-xs font-bold hover:bg-stone-100">-</button>
          <span class="text-xs font-extrabold w-5 text-center">${item.qty}</span>
          <button onclick="updateCartQty(${item.productId}, 1)" class="w-6 h-6 rounded-lg bg-white border border-stone-200 text-xs font-bold hover:bg-stone-100">+</button>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('cart-subtotal').textContent = formatRupiah(subtotal);
  document.getElementById('cart-total').textContent = formatRupiah(subtotal);
  updateChangeDisplay();
}

function updateChangeDisplay() {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cash = Number(document.getElementById('cash-received').value || 0);
  const change = Math.max(0, cash - total);
  document.getElementById('cash-change').textContent = formatRupiah(change);
}

function handleCheckout() {
  if (cart.length === 0) {
    showToast('Keranjang transaksi masih kosong!', 'error');
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cashInput = document.getElementById('cash-received').value;
  const cash = cashInput ? Number(cashInput) : total;

  if (cash < total) {
    showToast('Nominal pembayaran kurang dari total tagihan.', 'error');
    return;
  }

  let totalCOGS = 0;
  const itemSummaries = [];

  cart.forEach(item => {
    const product = appState.products.find(p => p.id === item.productId);
    const unitCOGS = calculateProductCOGS(item.productId);
    totalCOGS += unitCOGS * item.qty;
    itemSummaries.push(`${item.name} (${item.qty}x)`);

    if (orderType === 'ready') {
      if (product && !product.isCustomPO) {
        product.stock = Math.max(0, product.stock - item.qty);
      }
      deductIngredientsByBOM(item.productId, item.qty);
    } else {
      deductIngredientsByBOM(item.productId, item.qty);
    }
  });

  const txId = 'TRX-' + Math.floor(1000 + Math.random() * 9000);
  const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  appState.transactions.unshift({
    id: txId,
    date: nowTime,
    type: orderType === 'ready' ? 'Ready-Stock' : 'Pre-Order',
    summary: itemSummaries.join(', '),
    total: total,
    cogs: totalCOGS
  });

  if (orderType === 'preorder') {
    const customer = document.getElementById('po-customer').value.trim() || 'Pelanggan Toko';
    const dueDate = document.getElementById('po-date').value || getFutureDate(1);
    const note = document.getElementById('po-note').value.trim() || '-';

    appState.kitchenOrders.unshift({
      id: 'PO-' + Math.floor(100 + Math.random() * 900),
      customer,
      dueDate,
      note,
      items: cart.map(c => ({ name: c.name, qty: c.qty })),
      status: 'received',
      createdAt: nowTime
    });
  }

  prepareReceipt(txId, nowTime, cart, total, cash, cash - total);

  cart = [];
  document.getElementById('cash-received').value = '';
  document.getElementById('po-customer').value = '';
  document.getElementById('po-note').value = '';

  saveState();
  refreshAllViews();
  showToast(`Transaksi ${txId} sukses! Stok bahan baku otomatis terpotong.`, 'success');

  setTimeout(() => window.print(), 300);
}

function prepareReceipt(txId, time, items, total, cash, change) {
  document.getElementById('receipt-meta').textContent = `${txId} | ${new Date().toLocaleDateString('id-ID')} ${time} | ${orderType.toUpperCase()}`;
  document.getElementById('receipt-items').innerHTML = items.map(i => `
    <div class="flex justify-between">
      <span>${i.name} x${i.qty}</span>
      <span>${formatRupiah(i.price * i.qty)}</span>
    </div>
  `).join('');
  document.getElementById('receipt-totals').innerHTML = `
    <div class="flex justify-between font-bold"><span>TOTAL</span><span>${formatRupiah(total)}</span></div>
    <div class="flex justify-between"><span>BAYAR</span><span>${formatRupiah(cash)}</span></div>
    <div class="flex justify-between"><span>KEMBALI</span><span>${formatRupiah(change)}</span></div>
  `;
}
