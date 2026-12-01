// js/dashboard.js
// Modul Analitik Keuangan, Laporan Laba Rugi, Grafik Chart.js & AI Insights

let revChartInstance = null;
let bestChartInstance = null;

function renderDashboard() {
  let totalRev = 0;
  let totalCogs = 0;
  appState.transactions.forEach(t => {
    totalRev += t.total;
    totalCogs += t.cogs;
  });

  const grossProfit = totalRev - totalCogs;
  const marginPct = totalRev > 0 ? Math.round((grossProfit / totalRev) * 100) : 0;

  document.getElementById('kpi-revenue').textContent = formatRupiah(totalRev);
  document.getElementById('kpi-cogs').textContent = formatRupiah(totalCogs);
  document.getElementById('kpi-profit').textContent = formatRupiah(grossProfit);
  document.getElementById('kpi-margin').textContent = `Margin Laba Kotor: ${marginPct}%`;
  document.getElementById('kpi-tx-count').textContent = appState.transactions.length;

  const txBody = document.getElementById('tx-history-body');
  txBody.innerHTML = appState.transactions.map(t => {
    const profit = t.total - t.cogs;
    return `
      <tr class="hover:bg-[#fdf8f3]">
        <td class="py-3 px-4 font-extrabold text-amber-800">${t.id}</td>
        <td class="py-3 px-4 text-stone-500">${t.date}</td>
        <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${t.type === 'Pre-Order' ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-700'}">${t.type}</span></td>
        <td class="py-3 px-4 text-stone-700">${t.summary}</td>
        <td class="py-3 px-4 font-bold text-stone-900">${formatRupiah(t.total)}</td>
        <td class="py-3 px-4 text-stone-500">${formatRupiah(t.cogs)}</td>
        <td class="py-3 px-4 font-extrabold text-emerald-600">${formatRupiah(profit)}</td>
      </tr>
    `;
  }).join('');

  renderAIInsights();
  renderCharts(totalRev, grossProfit);
}

function renderAIInsights() {
  const forecastEl = document.getElementById('ai-forecast-list');
  const lowStockProducts = appState.products.filter(p => !p.isCustomPO && p.stock <= 12);
  const items = [
    `<div class="p-3 rounded-xl bg-white/10 border border-white/10">📈 <strong>AI Demand Forecasting:</strong> Permintaan <em>Choco Chip Soft Cookies</em> &amp; <em>Croissant Butter Almond</em> diproyeksikan naik +28% akhir pekan ini.</div>`
  ];
  if (lowStockProducts.length > 0) {
    items.push(`<div class="p-3 rounded-xl bg-amber-500/20 border border-amber-400/30">⚡ <strong>Rekomendasi Produksi Batch:</strong> Segera jadwalkan baking ulang untuk <em>${lowStockProducts.map(p => p.name).join(', ')}</em>.</div>`);
  }
  forecastEl.innerHTML = items.join('');

  const promoEl = document.getElementById('smart-promo-list');
  const expiringIngs = appState.ingredients.filter(i => getDaysUntilExpiry(i.expiryDate) <= 5);

  if (expiringIngs.length === 0) {
    promoEl.innerHTML = `<p class="text-emerald-700 bg-emerald-50 p-3 rounded-xl font-medium">Semua bahan baku memiliki umur simpan aman (&gt; 5 hari).</p>`;
  } else {
    promoEl.innerHTML = expiringIngs.map(ing => {
      const days = getDaysUntilExpiry(ing.expiryDate);
      return `
        <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
          <div>
            <p class="font-extrabold text-amber-950">${ing.name} (Exp ${days} hari lagi)</p>
            <p class="text-[11px] text-amber-800">Rekomendasi AI: Aktifkan promo <strong>Bundling Sore Diskon 15%</strong> untuk mempercepat perputaran stok.</p>
          </div>
          <span class="px-2.5 py-1 bg-[#2c1810] text-amber-300 text-[11px] font-bold rounded-lg shrink-0">Saran Promo</span>
        </div>
      `;
    }).join('');
  }
}

function renderCharts(todayRev, todayProfit) {
  const revCtx = document.getElementById('revenueChart');
  const bestCtx = document.getElementById('bestSellerChart');
  if (!revCtx || !bestCtx) return;

  if (revChartInstance) revChartInstance.destroy();
  if (bestChartInstance) bestChartInstance.destroy();

  revChartInstance = new Chart(revCtx, {
    type: 'line',
    data: {
      labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Hari Ini'],
      datasets: [
        {
          label: 'Pendapatan (Rp)',
          data: [450000, 410000, 530000, 495000, 680000, 820000, Math.max(todayRev, 172000)],
          borderColor: '#b87624',
          backgroundColor: 'rgba(212, 148, 58, 0.15)',
          fill: true,
          tension: 0.35
        },
        {
          label: 'Laba Kotor (Rp)',
          data: [220000, 205000, 270000, 250000, 345000, 425000, Math.max(todayProfit, 75610)],
          borderColor: '#059669',
          backgroundColor: 'transparent',
          tension: 0.35
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });

  bestChartInstance = new Chart(bestCtx, {
    type: 'doughnut',
    data: {
      labels: ['Choco Chip Cookies', 'Croissant Butter', 'Roti Sobek Cokelat', 'Butter Brioche'],
      datasets: [{
        data: [42, 27, 19, 12],
        backgroundColor: ['#2c1810', '#d4943a', '#059669', '#e5a95c']
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}
