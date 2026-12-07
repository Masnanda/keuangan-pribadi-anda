function sortCategoriesAsc(categories) {
  return [...categories].sort((a, b) => {
    const aIsOther = a.trim().toLowerCase() === 'lainnya';
    const bIsOther = b.trim().toLowerCase() === 'lainnya';
    if (aIsOther && !bIsOther) return 1;
    if (!aIsOther && bIsOther) return -1;
    return a.localeCompare(b, 'id');
  });
}

const INCOME_CATEGORIES = sortCategoriesAsc([
  'Bonus / THR',
  'Freelance / Jasa',
  'Gaji',
  'Game',
  'Hadiah',
  'Lainnya',
  'Saldo Awal',
  'Sampingan'
]);

const EXPENSE_CATEGORIES = sortCategoriesAsc([
  'Belanja',
  'Internet',
  'Jajan',
  'Kebutuhan',
  'Keluarga',
  'Kesehatan',
  'Lainnya',
  'Liburan',
  'Makan',
  'Pendidikan',
  'Tabungan & Investasi',
  'Tagihan',
  'Transport'
]);

const EXPENSE_BUDGET_CATEGORIES = sortCategoriesAsc([...EXPENSE_CATEGORIES]);

const PORTFOLIO_CHART_COLORS = [
  '#0284c7', // sky-600
  '#10b981', // emerald-500
  '#6366f1', // indigo-500
  '#f59e0b', // amber-500
  '#ec4899', // pink-500
  '#8b5cf6', // violet-500
  '#14b8a6', // teal-500
  '#ef4444'  // red-500
];

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? '- ' : '';
  return sign + 'Rp ' + Math.abs(Math.round(num)).toLocaleString('id-ID');
}

function formatPercent(value) {
  const num = Number(value) || 0;
  return `${num.toFixed(1)}%`;
}

function formatDateIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const styles = {
    success: 'bg-emerald-700 text-white border-emerald-500',
    error: 'bg-rose-700 text-white border-rose-500',
    warning: 'bg-amber-500 text-slate-950 border-amber-400',
    info: 'bg-sky-800 text-white border-sky-600'
  };
  const toast = document.createElement('div');
  toast.className = `pointer-events-auto border rounded-xl px-4 py-3 shadow-lg text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 transition-all ${styles[type] || styles.info}`;
  toast.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="font-bold opacity-80 hover:opacity-100 cursor-pointer">&times;</button>`;
  toast.querySelector('button').addEventListener('click', () => toast.remove());
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  }, 3600);
}

function showConfirm({ title = 'Konfirmasi', message = '', okText = 'Lanjutkan', danger = false }) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmTitle');
    const msgEl = document.getElementById('confirmMessage');
    const okBtn = document.getElementById('confirmOkBtn');
    const cancelBtn = document.getElementById('confirmCancelBtn');
    const iconEl = document.getElementById('confirmIcon');

    if (!modal || !okBtn || !cancelBtn) {
      resolve(window.confirm(message || title));
      return;
    }

    titleEl.textContent = title;
    msgEl.textContent = message;
    okBtn.textContent = okText;

    if (danger) {
      okBtn.className = 'px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition cursor-pointer';
      iconEl.className = 'w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 font-bold text-lg';
      iconEl.textContent = '!';
    } else {
      okBtn.className = 'px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition cursor-pointer';
      iconEl.className = 'w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0 font-bold text-lg';
      iconEl.textContent = '?';
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');

    function cleanup(result) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      resolve(result);
    }
    function onOk() { cleanup(true); }
    function onCancel() { cleanup(false); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
  });
}

function syncCategoryDropdown(typeSelectId, categorySelectId, preferredCategory = '') {
  const typeEl = document.getElementById(typeSelectId);
  const catSelect = document.getElementById(categorySelectId);
  if (!typeEl || !catSelect) return;

  const list = typeEl.value === 'Pemasukan' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  catSelect.innerHTML = list
    .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
    .join('');

  if (preferredCategory && list.includes(preferredCategory)) {
    catSelect.value = preferredCategory;
  }
}