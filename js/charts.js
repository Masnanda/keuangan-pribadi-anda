let portfolioChartInstance = null;

function renderPortfolioDoughnutChart(metrics) {
  const canvas = document.getElementById('portfolioDoughnutChart');
  const legendEl = document.getElementById('portfolioChartLegend');
  if (!canvas || !legendEl) return;

  const validAssets = metrics.portfolioRows.filter((a) => Number(a.value) > 0);
  const totalVal = validAssets.reduce((sum, a) => sum + Number(a.value), 0);

  if (portfolioChartInstance) {
    portfolioChartInstance.destroy();
    portfolioChartInstance = null;
  }

  if (validAssets.length === 0 || totalVal <= 0) {
    legendEl.innerHTML = `
      <div class="text-center text-slate-400 py-2">
        Belum ada nilai aset positif untuk ditampilkan pada chart lingkaran (Nilai Rp 0).
      </div>
    `;
    return;
  }

  const labels = validAssets.map((a) => a.name);
  const dataValues = validAssets.map((a) => Number(a.value));
  const bgColors = validAssets.map((_, idx) => PORTFOLIO_CHART_COLORS[idx % PORTFOLIO_CHART_COLORS.length]);

  if (typeof Chart !== 'undefined') {
    try {
      portfolioChartInstance = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data: dataValues,
              backgroundColor: bgColors,
              borderColor: '#ffffff',
              borderWidth: 2,
              hoverOffset: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '58%',
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const val = Number(ctx.raw) || 0;
                  const pct = totalVal > 0 ? ((val / totalVal) * 100).toFixed(1) : '0.0';
                  return ` ${ctx.label}: ${formatRupiah(val)} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    } catch (err) {
      console.warn('Chart.js gagal merender canvas, beralih ke fallback visual:', err);
    }
  }

  legendEl.innerHTML = validAssets
    .map((a, idx) => {
      const color = PORTFOLIO_CHART_COLORS[idx % PORTFOLIO_CHART_COLORS.length];
      const pct = ((Number(a.value) / totalVal) * 100).toFixed(1);
      return `
        <div class="flex items-center justify-between gap-2 py-1">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-3 h-3 rounded-full shrink-0" style="background-color: ${color}"></span>
            <span class="font-semibold text-slate-800 truncate">${escapeHtml(a.name)}</span>
          </div>
          <div class="text-right shrink-0">
            <span class="font-extrabold text-slate-900">${formatRupiah(a.value)}</span>
            <span class="text-slate-500 font-semibold ml-1">(${pct}%)</span>
          </div>
        </div>
      `;
    })
    .join('');
}