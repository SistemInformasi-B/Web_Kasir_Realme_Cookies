// js/kitchen.js
// Modul Antrean Produksi Dapur (KDS) & Produksi Batch Ready-Stock

function initKitchen() {
  document.getElementById('btn-open-batch-modal').addEventListener('click', () => {
    const select = document.getElementById('batch-product-select');
    select.innerHTML = appState.products
      .filter(p => !p.isCustomPO)
      .map(p => `<option value="${p.id}">${p.emoji} ${p.name} (Stok etalase: ${p.stock})</option>`)
      .join('');
    openModal('batch-modal');
  });

  document.getElementById('btn-confirm-batch').addEventListener('click', () => {
    const productId = Number(document.getElementById('batch-product-select').value);
    const qty = Number(document.getElementById('batch-qty').value);
    if (!productId || qty <= 0) return;

    const product = appState.products.find(p => p.id === productId);
    if (product) {
      product.stock += qty;
      deductIngredientsByBOM(productId, qty);
      saveState();
      refreshAllViews();
      closeModal('batch-modal');
      showToast(`Produksi ${qty} pcs ${product.name} selesai! Stok etalase bertambah & bahan baku terpotong.`, 'success');
    }
  });

  renderKitchenOrders();
}

function advanceOrderStatus(orderId, nextStatus) {
  const order = appState.kitchenOrders.find(o => o.id === orderId);
  if (!order) return;
  order.status = nextStatus;
  saveState();
  refreshAllViews();
  showToast(`Status antrean ${order.id} diperbarui.`, 'info');
}

function renderKitchenOrders() {
  const cols = {
    received: document.getElementById('col-received'),
    baking: document.getElementById('col-baking'),
    ready: document.getElementById('col-ready')
  };

  Object.values(cols).forEach(el => el.innerHTML = '');
  let counts = { received: 0, baking: 0, ready: 0 };

  appState.kitchenOrders.forEach(order => {
    counts[order.status]++;
    const itemsHtml = order.items.map(i => `<li>• <strong>${i.qty}x</strong> ${i.name}</li>`).join('');

    let actionBtn = '';
    if (order.status === 'received') {
      actionBtn = `<button onclick="advanceOrderStatus('${order.id}', 'baking')" class="w-full py-2 bg-[#2c1810] hover:bg-[#3d2217] text-amber-300 text-xs font-bold rounded-xl transition">Mulai Proses Baking →</button>`;
    } else if (order.status === 'baking') {
      actionBtn = `<button onclick="advanceOrderStatus('${order.id}', 'ready')" class="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition">Tandai Siap Diambil ✓</button>`;
    } else {
      actionBtn = `<div class="text-center text-[11px] font-bold text-emerald-700 bg-emerald-50 py-1.5 rounded-lg">Siap diserahkan ke pelanggan</div>`;
    }

    const card = `
      <div class="bg-[#fffdf9] p-4 rounded-xl border border-amber-900/10 shadow-sm space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-xs font-extrabold text-amber-800">${order.id}</span>
          <span class="text-[11px] text-stone-500 font-semibold">Ambil: ${order.dueDate}</span>
        </div>
        <div>
          <p class="text-sm font-extrabold text-stone-900">${order.customer}</p>
          <p class="text-[11px] text-amber-900 bg-amber-100/70 px-2 py-1 rounded mt-1">Catatan: ${order.note}</p>
        </div>
        <ul class="text-xs text-stone-700 space-y-0.5 border-t border-stone-100 pt-2">
          ${itemsHtml}
        </ul>
        <div class="pt-1">${actionBtn}</div>
      </div>
    `;
    cols[order.status].innerHTML += card;
  });

  document.getElementById('count-received').textContent = counts.received;
  document.getElementById('count-baking').textContent = counts.baking;
  document.getElementById('count-ready').textContent = counts.ready;

  const activeCount = counts.received + counts.baking;
  const badge = document.getElementById('kitchen-badge');
  if (activeCount > 0) {
    badge.textContent = activeCount;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}
