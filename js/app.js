// js/app.js
// Pengendali Utama: Navigasi Tab, Role-Based Access Control (RBAC), Banner Peran & Modal

const ROLE_CONFIG = {
  admin: {
    icon: '👑',
    label: 'Pemilik / Admin',
    tabs: ['pos', 'kitchen', 'inventory', 'dashboard'],
    banner: '👋 Anda masuk sebagai <strong class="text-espresso-900">Pemilik / Admin</strong> — Akses penuh ke seluruh modul operasional, BOM, dan laporan laba rugi.'
  },
  cashier: {
    icon: '🧾',
    label: 'Staf Kasir',
    tabs: ['pos', 'kitchen'],
    banner: '👋 Anda masuk sebagai <strong class="text-espresso-900">Staf Kasir</strong> — Fokus pada transaksi POS cepat (&lt; 2 detik), pesanan Pre-Order, dan cetak struk.'
  },
  kitchen: {
    icon: '👨‍🍳',
    label: 'Staf Dapur',
    tabs: ['kitchen', 'inventory'],
    banner: '👋 Anda masuk sebagai <strong class="text-espresso-900">Staf Dapur</strong> — Fokus pada antrean baking Pre-Order, produksi batch roti, dan pemantauan bahan baku.'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  // Tombol Peringatan di Header -> langsung buka tab Inventaris & BOM
  document.getElementById('btn-header-alert').addEventListener('click', () => {
    const allowed = ROLE_CONFIG[appState.currentRole].tabs;
    if (allowed.includes('inventory')) {
      switchTab('inventory');
      showToast('Menampilkan daftar bahan baku dengan stok rendah / mendekati kedaluwarsa.', 'info');
    } else {
      showToast('Beralih ke peran Pemilik/Admin atau Staf Dapur untuk melihat detail peringatan stok.', 'error');
    }
  });

  // Role Switcher
  const roleSelect = document.getElementById('role-select');
  roleSelect.value = appState.currentRole;
  roleSelect.addEventListener('change', (e) => {
    appState.currentRole = e.target.value;
    saveState();
    applyRolePermissions();
    showToast(`Peran aktif: ${ROLE_CONFIG[appState.currentRole].label}`, 'info');
  });

  // Reset Demo
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    if (confirm('Reset seluruh data demo ke kondisi awal?')) {
      resetDemoState();
      refreshAllViews();
      showToast('Data demo berhasil di-reset.', 'info');
    }
  });

  initPOS();
  initKitchen();
  initInventory();
  renderDashboard();
  applyRolePermissions();
});

function switchTab(tabId) {
  const allowed = ROLE_CONFIG[appState.currentRole]?.tabs || [];
  if (!allowed.includes(tabId)) {
    showToast('Modul ini tidak tersedia untuk peran Anda saat ini.', 'error');
    return;
  }

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  document.querySelectorAll('.tab-content').forEach(sec => {
    sec.classList.toggle('hidden', sec.id !== `tab-${tabId}`);
  });

  if (tabId === 'dashboard') {
    renderDashboard();
  }
}

function applyRolePermissions() {
  const config = ROLE_CONFIG[appState.currentRole] || ROLE_CONFIG.admin;
  document.getElementById('role-icon').textContent = config.icon;
  document.getElementById('role-banner-text').innerHTML = config.banner;

  document.querySelectorAll('.nav-btn').forEach(btn => {
    const tab = btn.dataset.tab;
    btn.classList.toggle('hidden', !config.tabs.includes(tab));
  });

  const activeBtn = document.querySelector('.nav-btn.active');
  if (!activeBtn || !config.tabs.includes(activeBtn.dataset.tab)) {
    switchTab(config.tabs[0]);
  }
}

function refreshAllViews() {
  renderPOSProducts();
  renderCart();
  renderKitchenOrders();
  renderInventoryTable();
  renderBOMCards();
  renderDashboard();
}

function openModal(id) {
  const el = document.getElementById(id);
  el.classList.remove('hidden');
  el.classList.add('flex');
}

function closeModal(id) {
  const el = document.getElementById(id);
  el.classList.add('hidden');
  el.classList.remove('flex');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const colors = {
    success: 'bg-emerald-700 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-[#2c1810] text-amber-200 border border-amber-500/30'
  };

  const toast = document.createElement('div');
  toast.className = `${colors[type] || colors.info} px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 pointer-events-auto transition-all`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
