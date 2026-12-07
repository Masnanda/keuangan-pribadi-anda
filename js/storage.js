const STORAGE_KEY = 'manajemen_keuangan_pribadi_v2';

function createExcelSeedData() {
  return {
    cashFlow: [],
    incomeTargets: [],
    expenseBudgets: [],
    portfolio: []
  };
}

function createZeroResetData() {
  return {
    cashFlow: [],
    incomeTargets: [
      { id: 'INC-01', label: 'Gaji Kerja', category: 'Gaji', target: 0, mode: 'CATEGORY' },
      { id: 'INC-02', label: 'Penghasilan dari Game', category: 'Game', target: 0, mode: 'CATEGORY' },
      { id: 'INC-03', label: 'Pemasukan Lainnya', category: 'Lainnya', target: 0, mode: 'REMAINDER' }
    ],
    expenseBudgets: [
      { id: 'BUD-01', label: 'Internet & WiFi', category: 'Internet', budget: 0, mode: 'CATEGORY' },
      { id: 'BUD-02', label: 'Uang untuk Keluarga', category: 'Keluarga', budget: 0, mode: 'CATEGORY' },
      { id: 'BUD-03', label: 'Makan Harian', category: 'Makan', budget: 0, mode: 'REMAINDER' }
    ]
  };
}

let appState = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createExcelSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    const seed = createExcelSeedData();
    return {
      cashFlow: Array.isArray(parsed.cashFlow) ? parsed.cashFlow : seed.cashFlow,
      incomeTargets: Array.isArray(parsed.incomeTargets) ? parsed.incomeTargets : seed.incomeTargets,
      expenseBudgets: Array.isArray(parsed.expenseBudgets) ? parsed.expenseBudgets : seed.expenseBudgets,
      portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : seed.portfolio
    };
  } catch (err) {
    console.error('Gagal memuat data localStorage:', err);
    return createExcelSeedData();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.error('Gagal menyimpan data ke localStorage:', err);
    showToast('Gagal menyimpan data ke penyimpanan browser!', 'error');
  }
}

function getChronologicalCashFlowWithBalance() {
  const indexed = appState.cashFlow.map((item, idx) => ({ ...item, _origIndex: idx }));
  indexed.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a._origIndex - b._origIndex;
  });

  let runningBalance = 0;
  return indexed.map((item) => {
    const amt = Number(item.amount) || 0;
    if (item.type === 'Pemasukan') {
      runningBalance += amt;
    } else {
      runningBalance -= amt;
    }
    return {
      ...item,
      runningBalance
    };
  });
}

function calculateFinancialMetrics() {
  const orderedCashFlow = getChronologicalCashFlowWithBalance();

  const incomeEntries = orderedCashFlow.filter((t) => t.type === 'Pemasukan');
  const expenseEntries = orderedCashFlow.filter((t) => t.type === 'Pengeluaran');

  const totalIncome = incomeEntries.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalExpense = expenseEntries.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const cashOnHand = totalIncome - totalExpense;

  const portfolioRows = appState.portfolio.map((asset) => {
    const value = Number(asset.value) || 0;
    const paid = Number(asset.paid) || 0;
    const remaining = Math.max(0, value - paid);
    const percent = value > 0 ? Math.min(100, (paid / value) * 100) : 100;
    const isPaidOff = remaining === 0;
    return {
      ...asset,
      value,
      paid,
      remaining,
      percent,
      isPaidOff
    };
  });

  const totalPortfolioValue = portfolioRows.reduce((sum, a) => sum + a.value, 0);
  const totalPortfolioPaid = portfolioRows.reduce((sum, a) => sum + a.paid, 0);
  const totalPortfolioRemaining = portfolioRows.reduce((sum, a) => sum + a.remaining, 0);
  const totalPortfolioPercent = totalPortfolioValue > 0
    ? Math.min(100, (totalPortfolioPaid / totalPortfolioValue) * 100)
    : 0;

  const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
  const savingRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const liquidCashAsset = portfolioRows.find((a) =>
    a.name.toLowerCase().includes('liquid cash')
  );
  const liquidCashValue = liquidCashAsset ? liquidCashAsset.value : 0;
  const emergencyFundMonths = totalExpense > 0 ? liquidCashValue / totalExpense : 0;

  const netWorth = cashOnHand + totalPortfolioValue;

  return {
    orderedCashFlow,
    incomeCount: incomeEntries.length,
    expenseCount: expenseEntries.length,
    totalIncome,
    totalExpense,
    cashOnHand,
    portfolioRows,
    totalPortfolioValue,
    totalPortfolioPaid,
    totalPortfolioRemaining,
    totalPortfolioPercent,
    expenseRatio,
    savingRate,
    liquidCashValue,
    emergencyFundMonths,
    netWorth
  };
}

function getIncomeCategoryRealization(category) {
  return appState.cashFlow
    .filter((t) => t.type === 'Pemasukan' && t.category === category)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

function getExpenseCategoryRealization(category) {
  return appState.cashFlow
    .filter((t) => t.type === 'Pengeluaran' && t.category === category)
    .reduce((s, t) => s + (Number(t.amount) || 0), 0);
}

function exportToCsv() {
  const metrics = calculateFinancialMetrics();
  const rows = [
    ['Bagian', 'Tanggal / Kategori', 'Tipe / Status', 'Keterangan / Nama', 'Nominal 1 (Rp)', 'Nominal 2 / Saldo (Rp)']
  ];

  metrics.orderedCashFlow.forEach((cf) => {
    rows.push([
      'ARUS_KAS',
      cf.date,
      cf.type,
      `${cf.category} - ${cf.description}`,
      cf.amount,
      cf.runningBalance
    ]);
  });

  metrics.portfolioRows.forEach((ast) => {
    rows.push([
      'PORTOFOLIO_ASET',
      ast.isPaidOff ? 'Lunas' : 'Cicil',
      `${ast.percent.toFixed(1)}%`,
      ast.name,
      ast.value,
      ast.paid
    ]);
  });

  rows.push(['RINGKASAN', '2026-12', 'Cash on Hand', 'Total Pemasukan - Pengeluaran', metrics.cashOnHand, metrics.netWorth]);

  const csvContent = rows
    .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'manajemen-keuangan-pribadi-2026-12.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('File CSV berhasil diunduh.', 'success');
}

function exportToJson() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  const jsonStr = JSON.stringify(appState, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-keuangan-pribadi-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup JSON berhasil diunduh. Kirim file .json ke WA lalu Impor di HP.', 'success');
}

async function copyJsonToClipboard() {
  const jsonStr = JSON.stringify(appState);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(jsonStr);
      showToast('Data JSON berhasil disalin ke clipboard.', 'success');
      return;
    }
  } catch (_) {
    // Fallback di bawah
  }
  const ta = document.createElement('textarea');
  ta.value = jsonStr;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  showToast('Data JSON berhasil disalin ke clipboard.', 'success');
}

async function importFromJson(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed.cashFlow) || !Array.isArray(parsed.portfolio)) {
      showToast('Format file JSON tidak sesuai struktur aplikasi.', 'error');
      return;
    }

    const confirmed = await showConfirm({
      title: 'Impor Backup JSON?',
      message: 'Seluruh data saat ini akan diganti dengan data dari file backup JSON yang dipilih.',
      okText: 'Ya, Pulihkan Data',
      danger: true
    });

    if (!confirmed) return;

    const zeroData = createZeroResetData();
    appState = {
      cashFlow: parsed.cashFlow,
      incomeTargets: Array.isArray(parsed.incomeTargets) ? parsed.incomeTargets : zeroData.incomeTargets,
      expenseBudgets: Array.isArray(parsed.expenseBudgets) ? parsed.expenseBudgets : zeroData.expenseBudgets,
      portfolio: parsed.portfolio
    };
    saveState();
    renderAll();
    showToast('Data backup JSON berhasil dipulihkan!', 'success');
  } catch (err) {
    console.error(err);
    showToast('File JSON rusak atau tidak dapat dibaca.', 'error');
  }
}

async function loadMockDataFromFile() {
  try {
    const res = await fetch('data/mock-data.json');
    if (!res.ok) throw new Error('Gagal membaca data/mock-data.json');
    const mock = await res.json();

    appState = {
      cashFlow: Array.isArray(mock.cashFlow) ? mock.cashFlow : [],
      incomeTargets: Array.isArray(mock.incomeTargets) ? mock.incomeTargets : [],
      expenseBudgets: Array.isArray(mock.expenseBudgets) ? mock.expenseBudgets : [],
      portfolio: Array.isArray(mock.portfolio) ? mock.portfolio : []
    };

    saveState();
    if (typeof renderAll === 'function') renderAll();
    showToast('Contoh data (mock-data.json) berhasil dimuat!', 'success');
  } catch (err) {
    console.error(err);
    showToast('Gagal memuat mock-data.json (pastikan dijalankan lewat Live Server / HTTP).', 'error');
  }
}

document.getElementById('loadMockDataBtn')?.addEventListener('click', async () => {
    const confirmed = await showConfirm({
      title: 'Muat Mock Data?',
      message: 'Data arus kas, target/anggaran, dan portofolio saat ini akan diganti dengan contoh data dari data/mock-data.json.',
      okText: 'Ya, Muat Mock Data',
      danger: false
    });
    if (!confirmed) return;

    if (typeof loadMockDataFromFile === 'function') {
      await loadMockDataFromFile();
    }
  });