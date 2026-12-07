/**
 * Render ulang seluruh KPI & bagian UI yang sedang aktif
 */
function renderAll() {
  const metrics = calculateFinancialMetrics();

  const kpiIncome = document.getElementById('kpiIncome');
  if (kpiIncome) {
    kpiIncome.textContent = formatRupiah(metrics.totalIncome);
    document.getElementById('kpiIncomeCount').textContent = `${metrics.incomeCount} catatan pemasukan`;

    document.getElementById('kpiExpense').textContent = formatRupiah(metrics.totalExpense);
    document.getElementById('kpiExpenseCount').textContent = `${metrics.expenseCount} catatan pengeluaran`;

    const cashEl = document.getElementById('kpiCashOnHand');
    const cashStatusEl = document.getElementById('kpiCashStatus');
    cashEl.textContent = formatRupiah(metrics.cashOnHand);
    if (metrics.cashOnHand > 0) {
      cashEl.className = 'text-xl sm:text-2xl font-extrabold text-slate-900 mt-2';
      cashStatusEl.textContent = '✅ Arus kas surplus';
      cashStatusEl.className = 'text-xs font-semibold text-emerald-700 mt-1';
    } else if (metrics.cashOnHand < 0) {
      cashEl.className = 'text-xl sm:text-2xl font-extrabold text-rose-600 mt-2';
      cashStatusEl.textContent = '⚠️ Arus kas defisit';
      cashStatusEl.className = 'text-xs font-semibold text-rose-600 mt-1';
    } else {
      cashEl.className = 'text-xl sm:text-2xl font-extrabold text-slate-900 mt-2';
      cashStatusEl.textContent = 'Pemasukan - Pengeluaran';
      cashStatusEl.className = 'text-xs text-slate-500 mt-1';
    }

    document.getElementById('kpiTotalInvestment').textContent = formatRupiah(metrics.totalPortfolioValue);
    document.getElementById('kpiInvestmentCount').textContent = `${metrics.portfolioRows.length} aset di portofolio`;

    const savingRateEl = document.getElementById('kpiSavingRate');
    const savingBadgeEl = document.getElementById('kpiSavingBadge');
    savingRateEl.textContent = formatPercent(metrics.savingRate);
    if (metrics.totalIncome <= 0) {
      savingRateEl.className = 'text-xl sm:text-2xl font-extrabold text-slate-900 mt-2';
      savingBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-600';
      savingBadgeEl.textContent = '0%';
    } else if (metrics.savingRate >= 20) {
      savingRateEl.className = 'text-xl sm:text-2xl font-extrabold text-emerald-700 mt-2';
      savingBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-700';
      savingBadgeEl.textContent = 'SANGAT SEHAT';
    } else if (metrics.savingRate >= 0) {
      savingRateEl.className = 'text-xl sm:text-2xl font-extrabold text-amber-600 mt-2';
      savingBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800';
      savingBadgeEl.textContent = 'CUKUP';
    } else {
      savingRateEl.className = 'text-xl sm:text-2xl font-extrabold text-rose-600 mt-2';
      savingBadgeEl.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700';
      savingBadgeEl.textContent = 'DEFISIT';
    }
  }

  renderCashFlowTable(metrics.orderedCashFlow);
  renderBudgetSection(metrics);
  renderPortfolioTable(metrics);
  renderHealthSection(metrics);
}

/**
 * Render tabel Catatan Arus Kas (Cash Flow) lengkap dengan Running Balance, Edit & Delete
 */
function renderCashFlowTable(orderedCashFlow) {
  const tbody = document.getElementById('cashFlowTableBody');
  if (!tbody) return;

  const filterType = document.getElementById('cfFilterType')?.value || 'ALL';
  const search = (document.getElementById('cfSearchInput')?.value || '').trim().toLowerCase();

  const filtered = orderedCashFlow.filter((row) => {
    const matchType = filterType === 'ALL' || row.type === filterType;
    const matchText =
      !search ||
      row.description.toLowerCase().includes(search) ||
      row.category.toLowerCase().includes(search) ||
      row.date.includes(search);
    return matchType && matchText;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 px-4 text-center text-slate-400">
          Belum ada catatan arus kas / tidak ada data yang sesuai dengan filter (Saldo 0).
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered
    .map((row) => {
      const isIncome = row.type === 'Pemasukan';
      return `
        <tr class="hover:bg-slate-50/90 transition">
          <td class="py-3 px-2.5 sm:px-3 whitespace-nowrap font-medium text-slate-700">${formatDateIndo(row.date)}</td>
          <td class="py-3 px-2 sm:px-3 text-center whitespace-nowrap">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
              isIncome
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }">
              ${isIncome ? 'Pemasukan' : 'Pengeluaran'}
            </span>
          </td>
          <td class="py-3 px-2 sm:px-3 font-semibold text-slate-700">${escapeHtml(row.category)}</td>
          <td class="py-3 px-2 sm:px-3 text-slate-800">${escapeHtml(row.description)}</td>
          <td class="py-3 px-2 sm:px-3 text-right font-extrabold whitespace-nowrap ${
            isIncome ? 'text-emerald-700' : 'text-rose-600'
          }">
            ${isIncome ? '+' : '-'} ${formatRupiah(row.amount)}
          </td>
          <td class="py-3 px-2 sm:px-3 text-right font-extrabold whitespace-nowrap ${
            row.runningBalance >= 0 ? 'text-slate-900' : 'text-rose-700'
          }">
            ${formatRupiah(row.runningBalance)}
          </td>
          <td class="py-3 px-2.5 sm:px-3 text-center whitespace-nowrap">
            <div class="flex items-center justify-center gap-1.5">
              <button type="button" data-edit-cf="${row.id}" class="edit-cf-btn px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition cursor-pointer">
                Edit
              </button>
              <button type="button" data-delete-cf="${row.id}" class="delete-cf-btn px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer">
                Hapus
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('.edit-cf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEditCashFlowModal(btn.getAttribute('data-edit-cf'));
    });
  });

  tbody.querySelectorAll('.delete-cf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleDeleteCashFlow(btn.getAttribute('data-delete-cf'));
    });
  });
}

/**
 * Render Tab 2: Anggaran vs Realisasi (Pemasukan & Pengeluaran Bulanan)
 */
function renderBudgetSection(metrics) {
  const incTbody = document.getElementById('incomeBudgetTableBody');
  const incTfoot = document.getElementById('incomeBudgetTableFoot');
  const expTbody = document.getElementById('expenseBudgetTableBody');
  const expTfoot = document.getElementById('expenseBudgetTableFoot');
  if (!incTbody || !incTfoot || !expTbody || !expTfoot) return;

  let totalIncTarget = 0;
  let totalIncRealisasi = 0;

  if (appState.incomeTargets.length === 0) {
    incTbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 px-4 text-center text-slate-400">
          Belum ada data rincian pemasukan bulanan. Tambahkan melalui form di atas.
        </td>
      </tr>
    `;
  } else {
    incTbody.innerHTML = appState.incomeTargets
      .map((item) => {
        const realisasi = getIncomeCategoryRealization(item.category, metrics.totalIncome);
        const target = Number(item.target) || 0;
        const diff = realisasi - target;
        const achievementPct = target > 0 ? (realisasi / target) * 100 : (realisasi > 0 ? 100 : 0);
        totalIncTarget += target;
        totalIncRealisasi += realisasi;

        let statusHtml = '';
        if (target === 0 && realisasi === 0) {
          statusHtml = '<span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-bold text-xs">0 / Belum</span>';
        } else if (item.mode === 'REMAINDER') {
          statusHtml = realisasi > 0
            ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">✅ Ada</span>'
            : '<span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-bold text-xs">-</span>';
        } else {
          statusHtml = realisasi >= target
            ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">✅ Tercapai</span>'
            : '<span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs">❌ Belum</span>';
        }

        return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-3 px-3.5 font-bold text-slate-900">${escapeHtml(item.label)}</td>
            <td class="py-3 px-3 text-slate-600">${escapeHtml(item.category)}</td>
            <td class="py-3 px-3 text-right font-semibold text-slate-700 whitespace-nowrap">${formatRupiah(target)}</td>
            <td class="py-3 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">${formatRupiah(realisasi)}</td>
            <td class="py-3 px-3 text-right whitespace-nowrap">
              <div class="font-bold ${diff >= 0 ? 'text-emerald-700' : 'text-rose-600'}">
                ${diff >= 0 ? '+' : ''}${formatRupiah(diff)}
              </div>
              <div class="text-[11px] font-semibold text-slate-500">${formatPercent(achievementPct)} tercapai</div>
            </td>
            <td class="py-3 px-3 text-center whitespace-nowrap">${statusHtml}</td>
            <td class="py-3 px-3.5 text-center whitespace-nowrap">
              <div class="flex items-center justify-center gap-1.5">
                <button type="button" data-budget-type="income" data-budget-id="${item.id}" class="edit-budget-btn px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition cursor-pointer">
                  Edit
                </button>
                <button type="button" data-delete-budget-type="income" data-delete-budget-id="${item.id}" class="delete-budget-btn px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  const incDiffTotal = totalIncRealisasi - totalIncTarget;
  const incPct = totalIncTarget > 0 ? (totalIncRealisasi / totalIncTarget) * 100 : (totalIncRealisasi > 0 ? 100 : 0);
  incTfoot.innerHTML = `
    <tr>
      <td colspan="2" class="py-3.5 px-3.5">TOTAL PENDAPATAN BULANAN</td>
      <td class="py-3.5 px-3 text-right whitespace-nowrap">${formatRupiah(totalIncTarget)}</td>
      <td class="py-3.5 px-3 text-right text-emerald-400 whitespace-nowrap">${formatRupiah(totalIncRealisasi)}</td>
      <td class="py-3.5 px-3 text-right whitespace-nowrap">
        <div class="${incDiffTotal >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${incDiffTotal >= 0 ? '+' : ''}${formatRupiah(incDiffTotal)}</div>
        <div class="text-[11px] font-semibold text-slate-300">${formatPercent(incPct)} capaian total</div>
      </td>
      <td class="py-3.5 px-3 text-center whitespace-nowrap">
        <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs">${formatPercent(incPct)}</span>
      </td>
      <td></td>
    </tr>
  `;

  let totalExpBudget = 0;
  let totalExpRealisasi = 0;

  if (appState.expenseBudgets.length === 0) {
    expTbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 px-4 text-center text-slate-400">
          Belum ada data rincian pengeluaran bulanan. Tambahkan melalui form di atas.
        </td>
      </tr>
    `;
  } else {
    expTbody.innerHTML = appState.expenseBudgets
      .map((item) => {
        const realisasi = getExpenseCategoryRealization(item.category, metrics.totalExpense);
        const budget = Number(item.budget) || 0;
        const sisa = budget - realisasi;
        const usagePct = budget > 0 ? (realisasi / budget) * 100 : (realisasi > 0 ? 100 : 0);
        totalExpBudget += budget;
        totalExpRealisasi += realisasi;

        let statusHtml = '';
        if (budget === 0 && realisasi === 0) {
          statusHtml = '<span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-bold text-xs">0 / Aman</span>';
        } else if (item.mode === 'REMAINDER') {
          statusHtml = realisasi <= budget
            ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">✅ Aman</span>'
            : '<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold text-xs">⚠️ Over Budget</span>';
        } else {
          statusHtml = realisasi > 0
            ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">✅ Sudah</span>'
            : '<span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs">❌ Belum</span>';
        }

        return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-3 px-3.5 font-bold text-slate-900">${escapeHtml(item.label)}</td>
            <td class="py-3 px-3 text-slate-600">${escapeHtml(item.category)}</td>
            <td class="py-3 px-3 text-right font-semibold text-slate-700 whitespace-nowrap">${formatRupiah(budget)}</td>
            <td class="py-3 px-3 text-right font-extrabold text-rose-600 whitespace-nowrap">${formatRupiah(realisasi)}</td>
            <td class="py-3 px-3 text-right whitespace-nowrap">
              <div class="font-bold ${sisa >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${formatRupiah(sisa)}</div>
              <div class="text-[11px] font-semibold ${usagePct > 100 ? 'text-rose-600' : 'text-slate-500'}">${formatPercent(usagePct)} terpakai</div>
            </td>
            <td class="py-3 px-3 text-center whitespace-nowrap">${statusHtml}</td>
            <td class="py-3 px-3.5 text-center whitespace-nowrap">
              <div class="flex items-center justify-center gap-1.5">
                <button type="button" data-budget-type="expense" data-budget-id="${item.id}" class="edit-budget-btn px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition cursor-pointer">
                  Edit
                </button>
                <button type="button" data-delete-budget-type="expense" data-delete-budget-id="${item.id}" class="delete-budget-btn px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  const expSisaTotal = totalExpBudget - totalExpRealisasi;
  const expPct = totalExpBudget > 0 ? (totalExpRealisasi / totalExpBudget) * 100 : (totalExpRealisasi > 0 ? 100 : 0);
  expTfoot.innerHTML = `
    <tr>
      <td colspan="2" class="py-3.5 px-3.5">TOTAL PENGELUARAN BULANAN</td>
      <td class="py-3.5 px-3 text-right whitespace-nowrap">${formatRupiah(totalExpBudget)}</td>
      <td class="py-3.5 px-3 text-right text-rose-300 whitespace-nowrap">${formatRupiah(totalExpRealisasi)}</td>
      <td class="py-3.5 px-3 text-right whitespace-nowrap">
        <div class="${expSisaTotal >= 0 ? 'text-emerald-300' : 'text-rose-300'}">${formatRupiah(expSisaTotal)}</div>
        <div class="text-[11px] font-semibold text-slate-300">${formatPercent(expPct)} terpakai</div>
      </td>
      <td class="py-3.5 px-3 text-center whitespace-nowrap">
        <span class="px-2.5 py-0.5 rounded-full bg-sky-500/25 text-sky-200 text-xs">${formatPercent(expPct)} terpakai</span>
      </td>
      <td></td>
    </tr>
  `;

  document.querySelectorAll('.edit-budget-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEditBudgetModal(
        btn.getAttribute('data-budget-type'),
        btn.getAttribute('data-budget-id')
      );
    });
  });

  document.querySelectorAll('.delete-budget-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleDeleteBudgetItem(
        btn.getAttribute('data-delete-budget-type'),
        btn.getAttribute('data-delete-budget-id')
      );
    });
  });
}

/**
 * Render Tab 3: Portofolio Investasi & Aset lengkap dengan tombol Edit & Delete serta Chart Lingkaran
 */
function renderPortfolioTable(metrics) {
  const tbody = document.getElementById('portfolioTableBody');
  const tfoot = document.getElementById('portfolioTableFoot');
  const totalBadge = document.getElementById('portfolioTotalBadge');
  if (!tbody || !tfoot) return;

  if (totalBadge) {
    totalBadge.textContent = `Total Nilai: ${formatRupiah(metrics.totalPortfolioValue)}`;
  }

  if (metrics.portfolioRows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="py-8 px-4 text-center text-slate-400">
          Portofolio kosong (Rp 0). Tambahkan aset melalui form di sebelah kiri.
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = metrics.portfolioRows
      .map((asset) => {
        return `
          <tr class="hover:bg-slate-50/80 transition">
            <td class="py-3 px-3.5 font-bold text-slate-900">${escapeHtml(asset.name)}</td>
            <td class="py-3 px-3 text-right font-semibold text-slate-800 whitespace-nowrap">${formatRupiah(asset.value)}</td>
            <td class="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">${formatRupiah(asset.paid)}</td>
            <td class="py-3 px-3 text-right font-bold ${asset.remaining > 0 ? 'text-amber-700' : 'text-slate-400'} whitespace-nowrap">
              ${formatRupiah(asset.remaining)}
            </td>
            <td class="py-3 px-3">
              <div class="flex items-center gap-2">
                <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div class="h-2 rounded-full ${asset.isPaidOff ? 'bg-emerald-500' : 'bg-amber-500'}" style="width: ${asset.percent.toFixed(1)}%"></div>
                </div>
                <span class="text-xs font-bold text-slate-700 w-12 text-right">${asset.percent.toFixed(0)}%</span>
              </div>
            </td>
            <td class="py-3 px-3 text-center whitespace-nowrap">
              ${
                asset.isPaidOff
                  ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">✅ Lunas</span>'
                  : '<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">⏳ Cicil</span>'
              }
            </td>
            <td class="py-3 px-3.5 text-center whitespace-nowrap">
              <div class="flex items-center justify-center gap-1.5">
                <button type="button" data-edit-asset="${asset.id}" class="edit-asset-btn px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs transition cursor-pointer">
                  Edit
                </button>
                <button type="button" data-delete-asset="${asset.id}" class="delete-asset-btn px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer">
                  Hapus
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  const allPaidOff = metrics.totalPortfolioRemaining === 0 && metrics.portfolioRows.length > 0;
  tfoot.innerHTML = `
    <tr>
      <td class="py-3.5 px-3.5">TOTAL PORTOFOLIO</td>
      <td class="py-3.5 px-3 text-right whitespace-nowrap">${formatRupiah(metrics.totalPortfolioValue)}</td>
      <td class="py-3.5 px-3 text-right text-emerald-400 whitespace-nowrap">${formatRupiah(metrics.totalPortfolioPaid)}</td>
      <td class="py-3.5 px-3 text-right text-amber-300 whitespace-nowrap">${formatRupiah(metrics.totalPortfolioRemaining)}</td>
      <td class="py-3.5 px-3 text-center">${metrics.totalPortfolioPercent.toFixed(0)}%</td>
      <td class="py-3.5 px-3 text-center whitespace-nowrap">
        ${
          metrics.portfolioRows.length === 0
            ? '<span class="px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300 text-xs">Rp 0</span>'
            : allPaidOff
              ? '<span class="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 text-xs">✅ Lunas Semua</span>'
              : '<span class="px-2.5 py-0.5 rounded-full bg-amber-500/25 text-amber-300 text-xs">⏳ Berjalan</span>'
        }
      </td>
      <td></td>
    </tr>
  `;

  tbody.querySelectorAll('.edit-asset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openEditAssetModal(btn.getAttribute('data-edit-asset'));
    });
  });

  tbody.querySelectorAll('.delete-asset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      handleDeleteAsset(btn.getAttribute('data-delete-asset'));
    });
  });

  renderPortfolioDoughnutChart(metrics);
}

/**
 * Render Tab 4: Ringkasan Kategori Pengeluaran & Indikator Kesehatan Keuangan
 */
function renderHealthSection(metrics) {
  const catTbody = document.getElementById('expenseCategoryTableBody');
  const catTfoot = document.getElementById('expenseCategoryTableFoot');
  const container = document.getElementById('healthIndicatorsContainer');
  if (!catTbody || !catTfoot || !container) return;

  const categoryTotals = EXPENSE_CATEGORIES.map((cat) => {
    const total = appState.cashFlow
      .filter((t) => t.type === 'Pengeluaran' && t.category === cat)
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
    const share = metrics.totalExpense > 0 ? (total / metrics.totalExpense) * 100 : 0;
    return { category: cat, total, share };
  });

  catTbody.innerHTML = categoryTotals
    .map(
      (row) => `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3 px-3.5 font-bold text-slate-800">${escapeHtml(row.category)}</td>
          <td class="py-3 px-3 text-right font-extrabold text-slate-900 whitespace-nowrap">${formatRupiah(row.total)}</td>
          <td class="py-3 px-3 text-right font-bold text-sky-700">${formatPercent(row.share)}</td>
          <td class="py-3 px-3.5">
            <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div class="bg-sky-600 h-2 rounded-full" style="width: ${Math.min(100, row.share).toFixed(1)}%"></div>
            </div>
          </td>
        </tr>
      `
    )
    .join('');

  catTfoot.innerHTML = `
    <tr>
      <td class="py-3.5 px-3.5">TOTAL PENGELUARAN</td>
      <td class="py-3.5 px-3 text-right text-rose-300 whitespace-nowrap">${formatRupiah(metrics.totalExpense)}</td>
      <td class="py-3.5 px-3 text-right">100.0%</td>
      <td></td>
    </tr>
  `;

  const isSurplus = metrics.cashOnHand >= 0;

  const indicators = [
    {
      title: '1. Rasio Pengeluaran (Expense Ratio)',
      formula: 'Total Pengeluaran ÷ Total Pemasukan',
      value: formatPercent(metrics.expenseRatio),
      badge: metrics.expenseRatio <= 70 ? '✅ Ideal (≤ 70%)' : '⚠️ Tinggi (> 70%)',
      badgeClass: metrics.expenseRatio <= 70 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
    },
    {
      title: '2. Rasio Tabungan (Saving Rate)',
      formula: '(Total Pemasukan - Total Pengeluaran) ÷ Total Pemasukan',
      value: formatPercent(metrics.savingRate),
      badge: metrics.savingRate >= 20 ? '✅ Sehat (≥ 20%)' : '⚠️ Perlu Ditingkatkan',
      badgeClass: metrics.savingRate >= 20 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
    },
    {
      title: '3. Ketahanan Dana Darurat (Emergency Fund)',
      formula: `Liquid Cash (${formatRupiah(metrics.liquidCashValue)}) ÷ Total Pengeluaran`,
      value: `${metrics.emergencyFundMonths.toFixed(1)}x Bulan`,
      badge: metrics.emergencyFundMonths >= 6 ? '✅ Sangat Aman (≥ 6x)' : '⏳ Bertahap',
      badgeClass: metrics.emergencyFundMonths >= 6 ? 'bg-emerald-100 text-emerald-800' : 'bg-sky-100 text-sky-800'
    },
    {
      title: '4. Status Arus Kas (Cash Flow Status)',
      formula: 'Cash on Hand = Total Pemasukan - Total Pengeluaran',
      value: formatRupiah(metrics.cashOnHand),
      badge: isSurplus ? '✅ Surplus' : '⚠️ Defisit',
      badgeClass: isSurplus ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
    },
    {
      title: '5. Kekayaan Bersih (Net Worth)',
      formula: 'Cash on Hand + Total Portofolio Investasi & Aset',
      value: formatRupiah(metrics.netWorth),
      badge: '💎 Total Aset Bersih',
      badgeClass: 'bg-indigo-100 text-indigo-800'
    }
  ];

  container.innerHTML = indicators
    .map(
      (ind) => `
        <div class="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div class="font-extrabold text-sm text-slate-900">${escapeHtml(ind.title)}</div>
            <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(ind.formula)}</div>
          </div>
          <div class="flex items-center sm:flex-col sm:items-end justify-between gap-1.5 shrink-0">
            <span class="text-base sm:text-lg font-extrabold text-slate-900">${escapeHtml(ind.value)}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${ind.badgeClass}">${escapeHtml(ind.badge)}</span>
          </div>
        </div>
      `
    )
    .join('');
}

/**
 * Navigasi antar 4 Tab (menggunakan TabLoader bila tersedia)
 */
function switchTab(tabName) {
  if (window.TabLoader && typeof window.TabLoader.loadView === 'function') {
    window.TabLoader.loadView(tabName);
    return;
  }

  document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.add('hidden'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.remove('hidden');

  if (tabName === 'portfolio') {
    renderPortfolioDoughnutChart(calculateFinancialMetrics());
  }
}

/**
 * Modal Edit Transaksi Cash Flow
 */
function openEditCashFlowModal(id) {
  const tx = appState.cashFlow.find((t) => t.id === id);
  const modal = document.getElementById('editCashFlowModal');
  if (!tx || !modal) return;

  document.getElementById('editCfId').value = tx.id;
  document.getElementById('editCfDate').value = tx.date;
  document.getElementById('editCfType').value = tx.type;
  syncCategoryDropdown('editCfType', 'editCfCategory', tx.category);
  document.getElementById('editCfDesc').value = tx.description;
  document.getElementById('editCfAmount').value = tx.amount;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditCashFlowModal() {
  const modal = document.getElementById('editCashFlowModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

/**
 * Menghapus transaksi arus kas dengan konfirmasi
 */
async function handleDeleteCashFlow(id) {
  const tx = appState.cashFlow.find((t) => t.id === id);
  if (!tx) return;

  const confirmed = await showConfirm({
    title: 'Hapus Transaksi Arus Kas?',
    message: `Catatan "${tx.description}" (${tx.type} sebesar ${formatRupiah(tx.amount)}) pada ${formatDateIndo(tx.date)} akan dihapus permanen.`,
    okText: 'Ya, Hapus',
    danger: true
  });

  if (!confirmed) return;

  appState.cashFlow = appState.cashFlow.filter((t) => t.id !== id);
  saveState();
  renderAll();
  showToast('Transaksi arus kas berhasil dihapus.', 'info');
}

/**
 * Modal Edit Target Pemasukan / Anggaran Pengeluaran
 */
function openEditBudgetModal(type, id) {
  const isIncome = type === 'income';
  const list = isIncome ? appState.incomeTargets : appState.expenseBudgets;
  const item = list.find((b) => b.id === id);
  const modal = document.getElementById('editBudgetModal');
  if (!item || !modal) return;

  const catSelect = document.getElementById('editBudgetCategory');
  const catOptions = isIncome ? INCOME_CATEGORIES : EXPENSE_BUDGET_CATEGORIES;
  catSelect.innerHTML = catOptions
    .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
    .join('');
  if (catOptions.includes(item.category)) {
    catSelect.value = item.category;
  }

  document.getElementById('editBudgetType').value = type;
  document.getElementById('editBudgetId').value = id;
  document.getElementById('editBudgetModalTitle').textContent = isIncome
    ? 'Edit Target Pemasukan Bulanan'
    : 'Edit Anggaran Pengeluaran Bulanan';
  document.getElementById('editBudgetAmountLabel').textContent = isIncome
    ? 'Nominal Target Pemasukan (Rp)'
    : 'Nominal Pagu Anggaran (Rp)';
  document.getElementById('editBudgetLabel').value = item.label;
  document.getElementById('editBudgetAmount').value = isIncome ? item.target : item.budget;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditBudgetModal() {
  const modal = document.getElementById('editBudgetModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

/**
 * Menghapus baris Target Pemasukan atau Anggaran Pengeluaran
 */
async function handleDeleteBudgetItem(type, id) {
  const isIncome = type === 'income';
  const list = isIncome ? appState.incomeTargets : appState.expenseBudgets;
  const item = list.find((b) => b.id === id);
  if (!item) return;

  const confirmed = await showConfirm({
    title: isIncome ? 'Hapus Target Pemasukan?' : 'Hapus Pos Anggaran?',
    message: `"${item.label}" (${item.category}) akan dihapus permanen dari tabel ${
      isIncome ? 'Rincian Pemasukan Bulanan' : 'Rincian Pengeluaran Bulanan'
    }.`,
    okText: 'Ya, Hapus',
    danger: true
  });

  if (!confirmed) return;

  if (isIncome) {
    appState.incomeTargets = appState.incomeTargets.filter((b) => b.id !== id);
  } else {
    appState.expenseBudgets = appState.expenseBudgets.filter((b) => b.id !== id);
  }

  saveState();
  renderAll();
  showToast(`"${item.label}" berhasil dihapus.`, 'info');
}

/**
 * Modal Edit Portofolio Investasi & Aset
 */
function openEditAssetModal(id) {
  const asset = appState.portfolio.find((a) => a.id === id);
  const modal = document.getElementById('editAssetModal');
  if (!asset || !modal) return;

  document.getElementById('editAssetId').value = asset.id;
  document.getElementById('editAssetName').value = asset.name;
  document.getElementById('editAssetValue').value = asset.value;
  document.getElementById('editAssetPaid').value = asset.paid;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeEditAssetModal() {
  const modal = document.getElementById('editAssetModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

/**
 * Menghapus aset dari Portofolio Investasi & Aset dengan konfirmasi
 */
async function handleDeleteAsset(id) {
  const asset = appState.portfolio.find((a) => a.id === id);
  if (!asset) return;

  const confirmed = await showConfirm({
    title: 'Hapus Aset dari Portofolio?',
    message: `Aset "${asset.name}" senilai ${formatRupiah(asset.value)} akan dihapus permanen dari daftar portofolio investasi Anda.`,
    okText: 'Ya, Hapus Aset',
    danger: true
  });

  if (!confirmed) return;

  appState.portfolio = appState.portfolio.filter((a) => a.id !== id);
  saveState();
  renderAll();
  showToast(`Aset "${asset.name}" dihapus dari portofolio.`, 'info');
}

/**
 * Bind event untuk tombol aksi cepat di Header (selalu ada di index.html)
 */
function bindHeaderEvents() {
  document.getElementById('exportCsvBtn')?.addEventListener('click', exportToCsv);
  document.getElementById('exportJsonBtn')?.addEventListener('click', exportToJson);
  document.getElementById('copyJsonBtn')?.addEventListener('click', copyJsonToClipboard);

  document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) {
      importFromJson(file);
      e.target.value = '';
    }
  });

  document.getElementById('resetExcelSeedBtn')?.addEventListener('click', async () => {
    const confirmed = await showConfirm({
      title: 'Reset Arus Kas & Anggaran Menjadi 0?',
      message: 'Seluruh arus kas dan target/anggaran (serta realisasi) akan direset menjadi 0 / kosong. Data portofolio aset tidak akan diubah.',
      okText: 'Ya, Reset ke 0',
      danger: true
    });
    if (!confirmed) return;

    const currentPortfolio = Array.isArray(appState.portfolio) ? [...appState.portfolio] : [];
    const resetDraft = createZeroResetData();
    appState = {
      ...resetDraft,
      portfolio: currentPortfolio
    };
    saveState();
    renderAll();
    showToast('Arus kas & anggaran berhasil direset menjadi 0. Portofolio tetap aman.', 'info');
  });
}

/**
 * Bind event untuk Modal (dipanggil saat views/modals.html selesai dimuat)
 */
function bindModalEvents() {
  document.getElementById('editCfType')?.addEventListener('change', () => {
    syncCategoryDropdown('editCfType', 'editCfCategory');
  });

  document.getElementById('closeEditCfBtn')?.addEventListener('click', closeEditCashFlowModal);
  document.getElementById('cancelEditCfBtn')?.addEventListener('click', closeEditCashFlowModal);
  document.getElementById('editCashFlowForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editCfId').value;
    const tx = appState.cashFlow.find((t) => t.id === id);
    if (!tx) return;

    tx.date = document.getElementById('editCfDate').value;
    tx.type = document.getElementById('editCfType').value;
    tx.category = document.getElementById('editCfCategory').value;
    tx.description = document.getElementById('editCfDesc').value.trim() || tx.description;
    tx.amount = Math.max(1, Number(document.getElementById('editCfAmount').value) || tx.amount);

    saveState();
    closeEditCashFlowModal();
    renderAll();
    showToast('Perubahan transaksi arus kas disimpan.', 'success');
  });

  document.getElementById('closeEditBudgetBtn')?.addEventListener('click', closeEditBudgetModal);
  document.getElementById('cancelEditBudgetBtn')?.addEventListener('click', closeEditBudgetModal);
  document.getElementById('editBudgetForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('editBudgetType').value;
    const id = document.getElementById('editBudgetId').value;
    const label = document.getElementById('editBudgetLabel').value.trim();
    const category = document.getElementById('editBudgetCategory').value;
    const amount = Math.max(0, Number(document.getElementById('editBudgetAmount').value) || 0);

    if (type === 'income') {
      const item = appState.incomeTargets.find((b) => b.id === id);
      if (item) {
        if (label) item.label = label;
        item.category = category;
        item.target = amount;
      }
    } else {
      const item = appState.expenseBudgets.find((b) => b.id === id);
      if (item) {
        if (label) item.label = label;
        item.category = category;
        item.budget = amount;
      }
    }

    saveState();
    closeEditBudgetModal();
    renderAll();
    showToast('Perubahan target / anggaran disimpan.', 'success');
  });

  document.getElementById('closeEditAssetBtn')?.addEventListener('click', closeEditAssetModal);
  document.getElementById('cancelEditAssetBtn')?.addEventListener('click', closeEditAssetModal);
  document.getElementById('markAssetPaidOffBtn')?.addEventListener('click', () => {
    document.getElementById('editAssetPaid').value = document.getElementById('editAssetValue').value;
  });
  document.getElementById('editAssetForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editAssetId').value;
    const asset = appState.portfolio.find((a) => a.id === id);
    if (!asset) return;

    asset.name = document.getElementById('editAssetName').value.trim() || asset.name;
    asset.value = Math.max(0, Number(document.getElementById('editAssetValue').value) || 0);
    asset.paid = Math.max(0, Number(document.getElementById('editAssetPaid').value) || 0);

    saveState();
    closeEditAssetModal();
    renderAll();
    showToast(`Aset "${asset.name}" diperbarui.`, 'success');
  });
}

/**
 * Bind event khusus tiap tab saat view tab selesai dimuat
 */
function bindTabEvents(tabName) {
  if (tabName === 'cashflow') {
    const todayStr = getTodayDateString();
    const cfDateInput = document.getElementById('cfDateInput');
    if (cfDateInput) {
      cfDateInput.value = todayStr;
    }

    syncCategoryDropdown('cfTypeSelect', 'cfCategorySelect');

    document.getElementById('cfTypeSelect')?.addEventListener('change', () => {
      syncCategoryDropdown('cfTypeSelect', 'cfCategorySelect');
    });

    document.querySelectorAll('.quick-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-preset-type');
        const cat = btn.getAttribute('data-preset-cat');
        const desc = btn.getAttribute('data-preset-desc');
        document.getElementById('cfTypeSelect').value = type;
        syncCategoryDropdown('cfTypeSelect', 'cfCategorySelect', cat);
        document.getElementById('cfDescInput').value = desc;
        document.getElementById('cfAmountInput').focus();
      });
    });

    document.getElementById('addCashFlowForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const currentToday = getTodayDateString();
      const dateInputEl = document.getElementById('cfDateInput');
      const date = dateInputEl?.value || currentToday;
      const type = document.getElementById('cfTypeSelect').value;
      const category = document.getElementById('cfCategorySelect').value;
      const description = document.getElementById('cfDescInput').value.trim();
      const amount = Number(document.getElementById('cfAmountInput').value);

      if (!description || !amount || amount <= 0) {
        showToast('Lengkapi deskripsi dan nominal transaksi dengan benar.', 'warning');
        return;
      }

      appState.cashFlow.push({
        id: `CF-${Date.now().toString().slice(-6)}`,
        date,
        type,
        category,
        description,
        amount
      });

      saveState();
      document.getElementById('cfDescInput').value = '';
      document.getElementById('cfAmountInput').value = '';
      if (dateInputEl) {
        dateInputEl.value = currentToday;
      }
      renderAll();
      showToast(`${type} "${description}" (${formatRupiah(amount)}) berhasil dicatat!`, 'success');
    });

    document.getElementById('cfFilterType')?.addEventListener('change', () => {
      renderCashFlowTable(calculateFinancialMetrics().orderedCashFlow);
    });
    document.getElementById('cfSearchInput')?.addEventListener('input', () => {
      renderCashFlowTable(calculateFinancialMetrics().orderedCashFlow);
    });
  }

  if (tabName === 'budget') {
    document.getElementById('addIncomeTargetForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('newIncLabel').value.trim();
      const category = document.getElementById('newIncCategory').value;
      const target = Math.max(0, Number(document.getElementById('newIncTarget').value) || 0);
      if (!label) return;

      appState.incomeTargets.push({
        id: `INC-${Date.now().toString().slice(-6)}`,
        label,
        category,
        target,
        mode: 'CATEGORY'
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast(`Target pemasukan "${label}" ditambahkan.`, 'success');
    });

    document.getElementById('addExpenseBudgetForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('newExpLabel').value.trim();
      const category = document.getElementById('newExpCategory').value;
      const budget = Math.max(0, Number(document.getElementById('newExpBudget').value) || 0);
      if (!label) return;

      appState.expenseBudgets.push({
        id: `BUD-${Date.now().toString().slice(-6)}`,
        label,
        category,
        budget,
        mode: 'CATEGORY'
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast(`Pos anggaran "${label}" ditambahkan.`, 'success');
    });
  }

  if (tabName === 'portfolio') {
    document.getElementById('addAssetForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newAssetName').value.trim();
      const value = Math.max(0, Number(document.getElementById('newAssetValue').value) || 0);
      const paid = Math.max(0, Number(document.getElementById('newAssetPaid').value) || 0);

      if (!name) return;

      appState.portfolio.push({
        id: `AST-${Date.now().toString().slice(-6)}`,
        name,
        value,
        paid
      });

      saveState();
      e.target.reset();
      renderAll();
      showToast(`Aset "${name}" ditambahkan ke portofolio!`, 'success');
    });
  }
}

document.addEventListener('modals:loaded', () => {
  bindModalEvents();
});

document.addEventListener('tab:loaded', (e) => {
  const tabName = e.detail?.tab;
  if (tabName) {
    bindTabEvents(tabName);
  }
  renderAll();
});

document.addEventListener('DOMContentLoaded', () => {
  bindHeaderEvents();
  renderAll();
});