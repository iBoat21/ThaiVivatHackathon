/* ==========================================================================
   InsureSmart — Bespoke Inline SVG Data Visualizations
   Zero external CDN dependency • Crisp retina rendering
   ========================================================================== */

const fmtCompact = (n) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(Math.round(n));
};

export function renderDonutChart(segments, centerLabel, centerValue) {
  const total = segments.reduce((s, d) => s + d.value, 0) || 1;
  const radius = 64;
  const stroke = 16;
  const circ = 2 * Math.PI * radius;
  let offset = 0;

  const arcs = segments
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = s.value / total;
      const len = frac * circ;
      const dashArray = `${Math.max(len - 3, 1)} ${circ}`;
      const el = `<circle cx="88" cy="88" r="${radius}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${dashArray}" stroke-dashoffset="${-offset}" stroke-linecap="round" transform="rotate(-90 88 88)" />`;
      offset += len;
      return el;
    })
    .join('');

  const legend = segments
    .map((s) => {
      const pct = Math.round((s.value / total) * 100);
      return `
        <div class="legend-row">
          <div class="legend-left">
            <span class="legend-swatch" style="background:${s.color}"></span>
            <span>${s.label}</span>
          </div>
          <strong class="tabular">${fmtCompact(s.value)} <span style="color:var(--ink-muted);font-weight:400">(${pct}%)</span></strong>
        </div>`;
    })
    .join('');

  return `
    <div class="donut-layout">
      <svg viewBox="0 0 176 176" width="176" height="176" role="img" aria-label="สัดส่วนวงเงินความคุ้มครอง" style="flex-shrink:0;margin:0 auto">
        <circle cx="88" cy="88" r="${radius}" fill="none" stroke="#EFECE5" stroke-width="${stroke}" />
        ${arcs}
        <text x="88" y="83" text-anchor="middle" font-size="11" fill="#76847E">${centerLabel}</text>
        <text x="88" y="103" text-anchor="middle" font-size="18" font-weight="700" fill="#0F2922" font-family="Plus Jakarta Sans, sans-serif">${centerValue}</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>`;
}

export function renderMaturityChart(series, breakEvenYear) {
  const W = 680;
  const H = 260;
  const padL = 58;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const maxY = Math.max(
    ...series.map((d) => Math.max(d.paid, d.value)),
    10000
  ) * 1.12;
  const maxX = series.length - 1 || 1;

  const xOf = (i) => padL + (i / maxX) * innerW;
  const yOf = (v) => padT + innerH - (v / maxY) * innerH;

  const pathOf = (key) =>
    series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(d[key]).toFixed(1)}`).join(' ');

  const areaValue = `${pathOf('value')} L ${xOf(maxX).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${padL} ${(padT + innerH).toFixed(1)} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = padT + innerH * (1 - f);
      const val = maxY * f;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(19,27,25,0.08)" stroke-dasharray="${f === 0 ? '' : '4 4'}" />
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#76847E">${fmtCompact(val)}</text>`;
    })
    .join('');

  const xTicks = series
    .filter((_, i) => i === 0 || i === series.length - 1 || i % Math.ceil(series.length / 5) === 0)
    .map((d) => {
      const idx = series.indexOf(d);
      return `<text x="${xOf(idx).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#76847E">ปี ${d.year}</text>`;
    })
    .join('');

  let beMarker = '';
  if (breakEvenYear !== null) {
    const idx = series.findIndex((d) => d.year === breakEvenYear);
    if (idx >= 0) {
      const bx = xOf(idx);
      const by = yOf(series[idx].value);
      beMarker = `
        <line x1="${bx}" y1="${padT}" x2="${bx}" y2="${padT + innerH}" stroke="#B89352" stroke-width="1.2" stroke-dasharray="3 3" />
        <circle cx="${bx}" cy="${by}" r="6" fill="#0F2922" stroke="#D6BC88" stroke-width="2.5" />
        <g transform="translate(${Math.min(Math.max(bx - 52, padL), W - 130)}, ${Math.max(by - 32, 6)})">
          <rect width="106" height="22" rx="11" fill="#0F2922" />
          <text x="53" y="14.5" text-anchor="middle" font-size="10.5" font-weight="600" fill="#EBD3A3">คุ้มทุนปีที่ ${breakEvenYear}</text>
        </g>`;
    }
  }

  return `
    <div class="chart-box">
      <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="กราฟคาดการณ์ผลตอบแทนและจุดคุ้มทุน">
        <defs>
          <linearGradient id="valGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0F2922" stop-opacity="0.22" />
            <stop offset="100%" stop-color="#0F2922" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaValue}" fill="url(#valGrad)" />
        <path d="${pathOf('paid')}" fill="none" stroke="#B89352" stroke-width="2.2" stroke-dasharray="5 4" />
        <path d="${pathOf('value')}" fill="none" stroke="#0F2922" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
        ${beMarker}
        ${xTicks}
      </svg>
      <div style="display:flex;gap:18px;justify-content:center;font-size:12px;color:var(--ink-secondary);margin-top:4px">
        <span><span style="display:inline-block;width:14px;height:3px;background:#0F2922;vertical-align:middle;margin-right:6px;border-radius:2px"></span>มูลค่าผลประโยชน์รวม (เงินคืน + เวนคืน)</span>
        <span><span style="display:inline-block;width:14px;border-top:2.5px dashed #B89352;vertical-align:middle;margin-right:6px"></span>เบี้ยประกันสะสมที่จ่าย</span>
      </div>
    </div>`;
}

export function renderComparisonBars(separateTotal, bundleTotal) {
  const max = Math.max(separateTotal, bundleTotal, 1);
  const sepPct = Math.round((separateTotal / max) * 100);
  const bunPct = Math.round((bundleTotal / max) * 100);

  return `
    <div class="stack-md">
      <div class="prog-item">
        <div class="prog-head">
          <span style="color:var(--ink-secondary)">ซื้อแยกทีละคน (รวมค่าดำเนินการ)</span>
          <strong class="tabular">${separateTotal.toLocaleString('th-TH')} บาท/ปี</strong>
        </div>
        <div class="prog-track" style="height:14px">
          <div class="prog-fill warn" style="width:${sepPct}%;opacity:0.75"></div>
        </div>
      </div>
      <div class="prog-item">
        <div class="prog-head">
          <span style="font-weight:600;color:var(--forest-900)">แพ็กเกจคู่/ครอบครัว InsureSmart</span>
          <strong class="tabular" style="color:var(--ok)">${bundleTotal.toLocaleString('th-TH')} บาท/ปี</strong>
        </div>
        <div class="prog-track" style="height:14px">
          <div class="prog-fill gold" style="width:${bunPct}%"></div>
        </div>
      </div>
    </div>`;
}
