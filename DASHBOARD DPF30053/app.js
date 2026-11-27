/* ======================================================
   DPF30053 Financial Mathematics Dashboard — app.js
   ====================================================== */

'use strict';

// ─── State ──────────────────────────────────────────────
let chartInstance = null;

// ─── Preset Data ────────────────────────────────────────
const PRESETS = {
  bakery: {
    label: 'Sweet Treats Bakery',
    p: 50, vc: 20, fc: 3000, q: 150
  },
  software: {
    label: 'Software License',
    p: 200, vc: 80, fc: 6000, q: 80
  },
  coffee: {
    label: 'Coffee Shop',
    p: 10, vc: 5, fc: 2000, q: 300
  }
};

// ─── DOM References ──────────────────────────────────────
const inputP  = document.getElementById('inputP');
const inputVC = document.getElementById('inputVC');
const inputFC = document.getElementById('inputFC');
const inputQ  = document.getElementById('inputQ');
const inputError = document.getElementById('inputError');

// ─── Helpers ─────────────────────────────────────────────
function fmt(n) {
  return 'RM ' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fmtUnits(n) {
  return Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' units';
}

function fmtRaw(n) {
  return Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function setClass(id, cls) {
  const el = document.getElementById(id);
  if (el) { el.className = el.className.replace(/\b(profit|loss|breakeven)\b/g, '').trim() + ' ' + cls; }
}

// ─── Load Preset ─────────────────────────────────────────
function loadPreset(key) {
  const p = PRESETS[key];
  if (!p) return;
  inputP.value  = p.p;
  inputVC.value = p.vc;
  inputFC.value = p.fc;
  inputQ.value  = p.q;
  calculateAll();
}

// ─── Main Calculation ────────────────────────────────────
function calculateAll() {
  const P  = parseFloat(inputP.value)  || 0;
  const VC = parseFloat(inputVC.value) || 0;
  const FC = parseFloat(inputFC.value) || 0;
  const q  = parseFloat(inputQ.value)  || 0;

  // Validate
  const CM = P - VC;
  if (CM <= 0) {
    inputError.textContent = '⚠ Selling price must be greater than variable cost.';
    clearResults();
    return;
  }
  inputError.textContent = '';

  // Calculations
  const CMR       = (CM / P) * 100;
  const TC        = FC + VC * q;
  const TR        = P * q;
  const profit    = TR - TC;
  const bepUnits  = FC / CM;
  const bepRM     = bepUnits * P;

  // ── Calculator Results Panel ──
  setText('resCM',       fmt(CM));
  setText('resCMR',      CMR.toFixed(2) + '%');
  setText('resTC',       fmt(TC));
  setText('resTR',       fmt(TR));
  setText('resProfit',   (profit >= 0 ? '+' : '') + fmt(profit));
  setText('resBEPUnits', fmtUnits(bepUnits));
  setText('resBEPRM',    fmt(bepRM));

  // Profit/Loss colour on result-highlight item
  const resProfit = document.getElementById('resProfit');
  if (resProfit) {
    resProfit.style.color = profit > 0 ? 'var(--profit)' : profit < 0 ? 'var(--loss)' : 'var(--accent)';
  }

  // ── Summary Cards ──
  setText('cardTR',      fmt(TR));
  setText('cardTC',      fmt(TC));

  const cardProfit = document.getElementById('cardProfit');
  const cardStatus = document.getElementById('cardStatus');

  if (cardProfit) {
    cardProfit.textContent = (profit >= 0 ? '+' : '') + fmt(profit);
    cardProfit.className = 'card-value ' + (profit > 0 ? 'profit' : profit < 0 ? 'loss' : 'breakeven');
  }

  if (cardStatus) {
    if (Math.abs(profit) < 0.01) {
      cardStatus.textContent = '⚖ Break-Even';
      cardStatus.className   = 'card-status breakeven';
    } else if (profit > 0) {
      cardStatus.textContent = '📈 Profit';
      cardStatus.className   = 'card-status profit';
    } else {
      cardStatus.textContent = '📉 Loss';
      cardStatus.className   = 'card-status loss';
    }
  }

  setText('cardBEPUnits', fmtUnits(bepUnits));
  setText('cardBEPRM',    fmt(bepRM));

  // ── Table & Chart ──
  renderTable(P, VC, FC, bepUnits);
  renderChart(P, VC, FC, bepUnits);
}

// ─── Clear Results (validation error state) ──────────────
function clearResults() {
  const ids = ['resCM','resCMR','resTC','resTR','resProfit','resBEPUnits','resBEPRM',
               'cardTR','cardTC','cardProfit','cardBEPUnits','cardBEPRM'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.textContent = '—'; });
  const tableBody = document.getElementById('tableBody');
  if (tableBody) tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem;">Enter valid values to generate the table.</td></tr>';
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
}

// ─── Render Data Table ───────────────────────────────────
function renderTable(P, VC, FC, bepUnits) {
  const tableBody = document.getElementById('tableBody');
  if (!tableBody) return;

  const maxQ      = Math.ceil(bepUnits * 2);
  const rawStep   = Math.ceil(bepUnits / 5);
  const step      = Math.max(1, rawStep);
  const rows      = [];

  // Always include q=0 and the BEP row
  for (let q = 0; q <= maxQ; q += step) {
    rows.push(q);
  }
  // Ensure BEP row is included (rounded to nearest integer)
  const bepRow = Math.round(bepUnits);
  if (!rows.includes(bepRow)) {
    rows.push(bepRow);
    rows.sort((a, b) => a - b);
  }

  // Cap at 20 rows for very large BEP
  const displayRows = rows.length > 20 ? rows.slice(0, 20) : rows;

  let html = '';
  displayRows.forEach(q => {
    const vc_total = VC * q;
    const tc       = FC + vc_total;
    const tr       = P * q;
    const pl       = tr - tc;
    const isBEP    = Math.abs(q - bepUnits) < 0.5;
    const cls      = isBEP ? 'row-bep' : pl < 0 ? 'row-loss' : 'row-profit';
    const plSign   = pl >= 0 ? '+' : '';

    html += `<tr class="${cls}">
      <td>${q.toLocaleString()}${isBEP ? ' ⚖' : ''}</td>
      <td>${fmtRaw(FC)}</td>
      <td>${fmtRaw(vc_total)}</td>
      <td>${fmtRaw(tc)}</td>
      <td>${fmtRaw(tr)}</td>
      <td>${plSign}${fmtRaw(pl)}</td>
    </tr>`;
  });

  tableBody.innerHTML = html;
}

// ─── Render Chart ────────────────────────────────────────
function renderChart(P, VC, FC, bepUnits) {
  const canvas = document.getElementById('bepChart');
  if (!canvas) return;

  // Destroy existing chart
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const maxQ    = Math.ceil(bepUnits * 2);
  const points  = 60;
  const step    = maxQ / points;
  const labels  = [];
  const dataTR  = [];
  const dataTC  = [];
  const dataVC  = [];
  const dataFC  = [];

  for (let i = 0; i <= points; i++) {
    const q = i * step;
    labels.push(Math.round(q));
    dataTR.push({ x: Math.round(q), y: parseFloat((P * q).toFixed(2)) });
    dataTC.push({ x: Math.round(q), y: parseFloat((FC + VC * q).toFixed(2)) });
    dataVC.push({ x: Math.round(q), y: parseFloat((VC * q).toFixed(2)) });
    dataFC.push({ x: Math.round(q), y: FC });
  }

  const bepValue = parseFloat((bepUnits * P).toFixed(2));

  chartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      datasets: [
        {
          label: 'Total Revenue (TR)',
          data: dataTR,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.08)',
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0,
          fill: false
        },
        {
          label: 'Total Cost (TC)',
          data: dataTC,
          borderColor: '#dc2626',
          backgroundColor: 'rgba(220,38,38,0.08)',
          borderWidth: 2.5,
          pointRadius: 0,
          tension: 0,
          fill: false
        },
        {
          label: 'Variable Cost (VC)',
          data: dataVC,
          borderColor: '#ea580c',
          backgroundColor: 'transparent',
          borderWidth: 1.8,
          borderDash: [6, 3],
          pointRadius: 0,
          tension: 0,
          fill: false
        },
        {
          label: 'Fixed Cost (FC)',
          data: dataFC,
          borderColor: '#6b7280',
          backgroundColor: 'transparent',
          borderWidth: 1.8,
          borderDash: [4, 4],
          pointRadius: 0,
          tension: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Break-Even Analysis Graph',
          font: { size: 15, weight: '700' },
          color: '#1a3a5c',
          padding: { bottom: 16 }
        },
        tooltip: {
          callbacks: {
            label: function(ctx) {
              return ctx.dataset.label + ': RM ' + ctx.parsed.y.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            }
          }
        },
        annotation: {
          annotations: {
            bepLine: {
              type: 'line',
              xMin: Math.round(bepUnits),
              xMax: Math.round(bepUnits),
              borderColor: '#d97706',
              borderWidth: 2,
              borderDash: [6, 3],
              label: {
                display: true,
                content: 'BEP (' + Math.round(bepUnits) + ' units, RM ' + bepValue.toFixed(0) + ')',
                position: 'start',
                backgroundColor: '#fef3c7',
                color: '#92400e',
                font: { size: 11, weight: '600' },
                padding: { x: 6, y: 4 },
                borderRadius: 4
              }
            }
          }
        }
      },
      scales: {
        x: {
          type: 'linear',
          title: {
            display: true,
            text: 'Units Sold (q)',
            font: { size: 12, weight: '600' },
            color: '#5a6b7d'
          },
          grid: {
            color: 'rgba(0,0,0,0.05)'
          },
          ticks: {
            color: '#5a6b7d',
            maxTicksLimit: 10
          }
        },
        y: {
          title: {
            display: true,
            text: 'Amount (RM)',
            font: { size: 12, weight: '600' },
            color: '#5a6b7d'
          },
          grid: {
            color: 'rgba(0,0,0,0.05)'
          },
          ticks: {
            color: '#5a6b7d',
            callback: function(value) {
              return 'RM ' + value.toLocaleString();
            }
          }
        }
      }
    }
  });
}

// ─── Active Nav Highlighting (IntersectionObserver) ──────
function setupNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, {
    rootMargin: '-50% 0px -50% 0px'
  });

  sections.forEach(section => observer.observe(section));
}

// ─── Init ────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Wire up all inputs to calculateAll
  [inputP, inputVC, inputFC, inputQ].forEach(input => {
    input.addEventListener('input', calculateAll);
  });

  // Setup nav highlighting
  setupNavHighlight();

  // Run initial calculation with bakery preset defaults
  calculateAll();
});
