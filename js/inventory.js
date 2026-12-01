// js/inventory.js
// Modul Inventaris Bahan Baku, Peringatan Shelf-Life, dan Otomatisasi BOM

function initInventory() {
  document.getElementById('btn-open-ing-modal').addEventListener('click', () => {
    document.getElementById('new-ing-expiry').value = getFutureDate(14);
    openModal('ing-modal');
  });

  document.getElementById('btn-save-ing').addEventListener('click', () => {
    const name = document.getElementById('new-ing-name').value.trim();
    const stock = Number(document.getElementById('new-ing-stock').value);
    const unit = document.getElementById('new-ing-unit').value;
    const minStock = Number(document.getElementById('new-ing-min').value);
    const cost = Number(document.getElementById('new-ing-cost').value);
    const expiryDate = document.getElementById('new-ing-expiry').value;

    if (!name || stock <= 0) {
      showToast('Lengkapi nama bahan dan jumlah stok.', 'error');
      return;
    }

    appState.ingredients.push({
      id: Date.now(),
      name,
      unit,
      stock,
      minStock: minStock || 500,
      cost: cost || 20,
      expiryDate: expiryDate || getFutureDate(14)
    });

    document.getElementById('new-ing-name').value = '';
    document.getElementById('new-ing-stock').value = '';
    saveState();
    refreshAllViews();
    closeModal('ing-modal');
    showToast(`Bahan baku "${name}" berhasil ditambahkan.`, 'success');
  });

  renderInventoryTable();
  renderBOMCards();
}

function quickRestock(ingId, addAmount) {
  const ing = appState.ingredients.find(i => i.id === ingId);
  if (!ing) return;
  ing.stock += addAmount;
  saveState();
  refreshAllViews();
  showToast(`Stok ${ing.name} ditambah +${addAmount} ${ing.unit}.`, 'success');
}

function getDaysUntilExpiry(expiryStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryStr);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

function renderInventoryTable() {
  const tbody = document.getElementById('inventory-table-body');
  const alertBox = document.getElementById('inventory-alert-box');
  const alertList = document.getElementById('inventory-alert-list');
  const alerts = [];

  tbody.innerHTML = appState.ingredients.map(ing => {
    const isLow = ing.stock <= ing.minStock;
    const daysLeft = getDaysUntilExpiry(ing.expiryDate);
    const isNearExpiry = daysLeft <= 5;

    if (isLow) alerts.push(`<strong>${ing.name}</strong> menipis (sisa ${ing.stock} ${ing.unit}, batas min ${ing.minStock} ${ing.unit}).`);
    if (isNearExpiry) alerts.push(`<strong>${ing.name}</strong> mendekati kedaluwarsa (${daysLeft <= 0 ? 'Hari ini!' : daysLeft + ' hari lagi'}).`);

    let statusBadge = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">Aman</span>`;
    if (isLow && isNearExpiry) {
      statusBadge = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700">Low Stock &amp; Exp</span>`;
    } else if (isLow) {
      statusBadge = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700">Low Stock</span>`;
    } else if (isNearExpiry) {
      statusBadge = `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">Exp ${daysLeft} Hari</span>`;
    }

    const restockStep = ing.unit === 'butir' ? 30 : 1000;

    return `
      <tr class="hover:bg-[#fdf8f3] transition">
        <td class="py-3.5 px-4 font-bold text-stone-900">${ing.name}</td>
        <td class="py-3.5 px-4 font-bold ${isLow ? 'text-red-600' : 'text-stone-700'}">${ing.stock.toLocaleString('id-ID')} ${ing.unit}</td>
        <td class="py-3.5 px-4 text-stone-500">${ing.minStock.toLocaleString('id-ID')} ${ing.unit}</td>
        <td class="py-3.5 px-4 text-stone-600">${formatRupiah(ing.cost)}/${ing.unit}</td>
        <td class="py-3.5 px-4 text-stone-600">${ing.expiryDate}</td>
        <td class="py-3.5 px-4">${statusBadge}</td>
        <td class="py-3.5 px-4 text-right">
          <button onclick="quickRestock(${ing.id}, ${restockStep})" class="px-2.5 py-1 bg-[#f7efe4] hover:bg-amber-200 text-espresso-900 text-xs font-bold rounded-lg transition">
            +${restockStep} ${ing.unit}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  // Update badge Peringatan di Header
  const headerBadge = document.getElementById('header-alert-badge');
  if (alerts.length > 0) {
    alertBox.classList.remove('hidden');
    alertList.innerHTML = alerts.map(a => `<li>${a}</li>`).join('');
    headerBadge.textContent = alerts.length;
    headerBadge.classList.remove('hidden');
  } else {
    alertBox.classList.add('hidden');
    headerBadge.classList.add('hidden');
  }
}

function renderBOMCards() {
  const grid = document.getElementById('bom-cards-grid');
  grid.innerHTML = appState.products.map(prod => {
    const bomItems = appState.recipesBom.filter(r => r.productId === prod.id);
    const hpp = calculateProductCOGS(prod.id);
    const profit = prod.price - hpp;
    const margin = prod.price > 0 ? Math.round((profit / prod.price) * 100) : 0;

    const rows = bomItems.map(item => {
      const ing = appState.ingredients.find(i => i.id === item.ingredientId);
      if (!ing) return '';
      const subCost = ing.cost * item.qty;
      return `
        <div class="flex justify-between text-xs py-1 border-b border-amber-900/5 last:border-0">
          <span class="text-stone-600">${ing.name} (${item.qty} ${ing.unit})</span>
          <span class="font-bold text-stone-800">${formatRupiah(subCost)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="bg-white p-5 rounded-2xl border border-amber-900/10 shadow-sm space-y-3 flex flex-col justify-between">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <span class="text-2xl">${prod.emoji}</span>
              <div>
                <h4 class="font-extrabold text-sm text-stone-900">${prod.name}</h4>
                <span class="text-[11px] text-stone-500">${prod.category}</span>
              </div>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold">Margin ${margin}%</span>
          </div>

          <div class="bg-[#fdf8f3] p-3 rounded-xl space-y-1 border border-amber-900/5">
            <p class="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-1">Komposisi Resep (1 Unit):</p>
            ${rows}
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 pt-1 text-center">
          <div class="bg-stone-50 p-2 rounded-xl">
            <p class="text-[10px] text-stone-500">HPP BOM</p>
            <p class="text-xs font-extrabold text-stone-800">${formatRupiah(hpp)}</p>
          </div>
          <div class="bg-stone-50 p-2 rounded-xl">
            <p class="text-[10px] text-stone-500">Harga Jual</p>
            <p class="text-xs font-extrabold text-amber-700">${formatRupiah(prod.price)}</p>
          </div>
          <div class="bg-emerald-50 p-2 rounded-xl">
            <p class="text-[10px] text-emerald-700">Laba / Unit</p>
            <p class="text-xs font-extrabold text-emerald-700">${formatRupiah(profit)}</p>
          </div>
        </div>
      </div>
    `;
  }).join('');
}
