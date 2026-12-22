/* ==========================================================================
   InsureSmart Platform — Interactive Demo Application
   ========================================================================== */

import {
  VIEW_META,
  PERSONAS,
  EXTRA_VERIFY_RECORDS,
  BENCHMARK_COMPARISON,
  BUNDLE_CONFIGS,
  INITIAL_PETS,
  PET_PLANS,
  TAX_RULES_TABLE,
  THAI_TAX_BRACKETS,
  GUARDRAILS_MATRIX,
  TECH_STACK
} from './data.js';

import {
  renderDonutChart,
  renderMaturityChart,
  renderComparisonBars
} from './charts.js';

/* ---------- State ---------- */
const clone = (v) => JSON.parse(JSON.stringify(v));

const state = {
  view: 'dashboard',
  personaId: 'family',
  personas: clone(PERSONAS),
  policyFilter: 'all',
  verifyQuery: 'TVI-FM-2026-01904',
  verifyResult: null,
  maturity: {
    annualPremium: 50000,
    payYears: 10,
    coverYears: 20,
    returnRate: 2.8
  },
  bundleId: 'parentChild',
  bundlePremiumA: BUNDLE_CONFIGS.parentChild.separateA.premium,
  bundlePremiumB: BUNDLE_CONFIGS.parentChild.separateB.premium,
  pets: clone(INITIAL_PETS),
  activePetId: INITIAL_PETS[0].id,
  taxInputs: { ...PERSONAS.family.taxDefaults, annualIncome: PERSONAS.family.annualIncome },
  freeLook: {
    channel: 'online',
    deliveredDate: '2026-12-14',
    hasClaimed: false
  },
  sec897: {
    named: true,
    sumInsured: 1000000,
    paidPremiums: 50000
  },
  privacy: {
    twoFA: true,
    eTaxConsent: true,
    partnerApiConsent: true,
    marketingConsent: false
  }
};

/* ---------- Formatters ---------- */
const thb = (n) => `${Math.round(n).toLocaleString('th-TH')} บาท`;
const thbShort = (n) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(Math.round(n));
};

const esc = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

function currentPersona() {
  return state.personas[state.personaId];
}

function toast(msg) {
  const region = document.getElementById('toastRegion');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  region.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

/* ---------- Tax Engine (Exact Thai Revenue Code Logic) ---------- */
function calcTaxForIncome(taxableIncome) {
  let prev = 0;
  let tax = 0;
  for (const b of THAI_TAX_BRACKETS) {
    if (taxableIncome <= prev) break;
    const chunk = Math.min(taxableIncome, b.upTo) - prev;
    tax += chunk * b.rate;
    prev = b.upTo;
  }
  return Math.max(0, Math.round(tax));
}

function marginalRate(taxableIncome) {
  for (const b of THAI_TAX_BRACKETS) {
    if (taxableIncome <= b.upTo) return Math.round(b.rate * 100);
  }
  return 35;
}

function computeTaxBreakdown(inputs) {
  const income = Math.max(0, Number(inputs.annualIncome) || 0);
  const lifeRaw = Math.max(0, Number(inputs.life) || 0);
  const healthRaw = Math.max(0, Number(inputs.health) || 0);
  const parentsRaw = inputs.parentsEligible ? Math.max(0, Number(inputs.parentsHealth) || 0) : 0;
  const spouseRaw = inputs.spouseEligible ? Math.max(0, Number(inputs.spouseLife) || 0) : 0;
  const annuityRaw = Math.max(0, Number(inputs.annuity) || 0);
  const otherRetRaw = Math.max(0, Number(inputs.otherRetirement) || 0);

  const healthUsed = Math.min(healthRaw, 25000);
  const lifeAndHealthTotal = Math.min(lifeRaw + healthUsed, 100000);
  const lifeUsed = Math.min(lifeRaw, lifeAndHealthTotal);

  const parentsUsed = Math.min(parentsRaw, 15000);
  const spouseUsed = Math.min(spouseRaw, 10000);

  const annuityCapByIncome = Math.round(income * 0.15);
  const annuityPoolLeft = Math.max(0, 500000 - otherRetRaw);
  const annuityUsed = Math.min(annuityRaw, 200000, annuityCapByIncome, annuityPoolLeft);

  const totalDeduction = lifeAndHealthTotal + parentsUsed + spouseUsed + annuityUsed;
  const standardBase = Math.max(0, income - Math.min(income * 0.5, 100000) - 60000);
  const taxBefore = calcTaxForIncome(standardBase);
  const taxAfter = calcTaxForIncome(Math.max(0, standardBase - totalDeduction));
  const taxSaved = Math.max(0, taxBefore - taxAfter);

  return {
    income,
    healthUsed,
    lifeUsed,
    lifeAndHealthTotal,
    parentsUsed,
    spouseUsed,
    annuityUsed,
    annuityCapByIncome,
    annuityPoolUsed: otherRetRaw + annuityUsed,
    childUsed: 0,
    petUsed: 0,
    totalDeduction,
    taxBefore,
    taxAfter,
    taxSaved,
    rate: marginalRate(standardBase)
  };
}

/* ---------- Navigation ---------- */
function setView(view) {
  state.view = view;
  const meta = VIEW_META[view];
  document.getElementById('pageTitle').textContent = meta.title;
  document.getElementById('pageSubtitle').textContent = meta.subtitle;

  document.querySelectorAll('.nav-item, .m-nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setPersona(id) {
  state.personaId = id;
  state.policyFilter = 'all';
  const p = currentPersona();
  state.taxInputs = { ...p.taxDefaults, annualIncome: p.annualIncome };
  document.querySelectorAll('.persona-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.persona === id);
  });
  toast(`สลับโปรไฟล์เป็น ${p.label} — ${p.holderName}`);
  render();
}

/* ---------- View 1: Smart Dashboard ---------- */
function renderDashboard() {
  const p = currentPersona();
  const totalCoverage = p.policies.reduce((s, d) => s + d.coverage, 0);
  const totalPremium = p.policies.reduce((s, d) => s + d.premiumYear, 0);
  const ratio = ((totalPremium / p.annualIncome) * 100);
  const ratioWarn = ratio > p.recommendedMaxRatio;

  const tax = computeTaxBreakdown({ ...p.taxDefaults, annualIncome: p.annualIncome });
  const petCount = p.policies.filter((d) => d.typeGroup === 'pet').length;
  const bundleSaving = p.policies.some((d) => d.typeGroup === 'bundle') ? 6300 : 0;

  const filtered = state.policyFilter === 'all'
    ? p.policies
    : p.policies.filter((d) => d.typeGroup === state.policyFilter);

  const coverageByCat = {
    ชีวิต: 0,
    สุขภาพ: 0,
    แพ็กเกจคู่: 0,
    บำนาญ: 0,
    สัตว์เลี้ยง: 0
  };
  p.policies.forEach((d) => {
    if (d.typeGroup === 'pet') coverageByCat.สัตว์เลี้ยง += d.coverage;
    else if (d.typeGroup === 'bundle') coverageByCat.แพ็กเกจคู่ += d.coverage;
    else if (d.typeGroup === 'annuity') coverageByCat.บำนาญ += d.coverage;
    else if (d.category === 'สุขภาพ') coverageByCat.สุขภาพ += d.coverage;
    else coverageByCat.ชีวิต += d.coverage;
  });

  const donutSegments = [
    { label: 'ชีวิต / มรดก', value: coverageByCat.ชีวิต, color: '#0F2922' },
    { label: 'แพ็กเกจคู่ / บิดามารดา', value: coverageByCat.แพ็กเกจคู่, color: '#B89352' },
    { label: 'บำนาญเกษียณ', value: coverageByCat.บำนาญ, color: '#2E6B56' },
    { label: 'สุขภาพ', value: coverageByCat.สุขภาพ, color: '#4E7C94' },
    { label: 'สัตว์เลี้ยง', value: coverageByCat.สัตว์เลี้ยง, color: '#D6BC88' }
  ].filter((d) => d.value > 0);

  const statusBadge = (status) => {
    if (status === 'Active') return '<span class="badge badge-success">Active</span>';
    if (status === 'Waiting Period') return '<span class="badge badge-warn">Waiting Period</span>';
    return `<span class="badge badge-danger">${esc(status)}</span>`;
  };

  const upcoming = p.installments.filter((i) => i.status !== 'paid').slice(0, 3);

  return `
    <div class="stack-lg view-enter">
      <!-- Hero Private-Wealth Card -->
      <section class="hero-card">
        <div class="hero-top">
          <div>
            <span class="hero-eyebrow">${esc(p.label)} • ${esc(p.holderName)} (อายุ ${p.age} ปี)</span>
            <p class="hero-metric-label">วงเงินความคุ้มครองรวมทั้งหมด (คน + ครอบครัว + สัตว์เลี้ยง)</p>
            <h2 class="hero-metric-val tabular">${totalCoverage.toLocaleString('th-TH')}<small>บาท</small></h2>
            <p style="margin:6px 0 0;font-size:12.8px;color:rgba(246,243,236,0.72)">${esc(p.role)}</p>
          </div>
          <div class="hero-actions">
            <button class="btn-champagne" data-nav="bundle" type="button">จำลองแพ็กเกจคู่</button>
            <button class="btn-ghost-dark" data-nav="pet" type="button">เพิ่มประกันสัตว์เลี้ยง</button>
            <button class="btn-ghost-dark" data-nav="verify" type="button">ตรวจสอบเลขกรมธรรม์</button>
          </div>
        </div>

        <div class="hero-stats">
          <div class="hero-stat">
            <span>เบี้ยประกันรวมต่อปี</span>
            <strong class="tabular">${totalPremium.toLocaleString('th-TH')} บ.</strong>
            <em>${Math.round(totalPremium / 12).toLocaleString('th-TH')} บ./เดือน</em>
          </div>
          <div class="hero-stat">
            <span>Affordability Check</span>
            <strong class="tabular">${ratio.toFixed(1)}% <small style="font-size:12px;font-weight:400;color:rgba(255,255,255,0.65)">ของรายได้</small></strong>
            <div class="afford-bar ${ratioWarn ? 'warn' : ''}">
              <span style="width:${Math.min(ratio / (p.recommendedMaxRatio * 1.4) * 100, 100)}%"></span>
            </div>
            <em>${ratioWarn ? `เกินเกณฑ์แนะนำ ${p.recommendedMaxRatio}%` : `ปลอดภัย (แนะนำ ≤ ${p.recommendedMaxRatio}%)`}</em>
          </div>
          <div class="hero-stat">
            <span>สิทธิ์ลดหย่อนภาษีที่ใช้</span>
            <strong class="tabular">${tax.totalDeduction.toLocaleString('th-TH')} บ.</strong>
            <em>ประหยัดภาษี ~${tax.taxSaved.toLocaleString('th-TH')} บ./ปี</em>
          </div>
          <div class="hero-stat">
            <span>กรมธรรม์ที่ดูแลอยู่</span>
            <strong class="tabular">${p.policies.length} ฉบับ</strong>
            <em>${petCount > 0 ? `รวมประกันสัตว์เลี้ยง ${petCount} ฉบับ` : 'ยังไม่มีประกันสัตว์เลี้ยง'}</em>
          </div>
        </div>
      </section>

      <!-- 4 KPI Cards -->
      <section class="grid-4">
        <div class="kpi-card">
          <div class="kpi-label"><span>งวดถัดไปที่ต้องชำระ</span><span class="badge badge-warn">เตือน</span></div>
          <div class="kpi-value tabular">${upcoming[0] ? upcoming[0].amount.toLocaleString('th-TH') : 0} <span style="font-size:14px;font-weight:500">บ.</span></div>
          <div class="kpi-note">${upcoming[0] ? `${esc(upcoming[0].title)} • ${esc(upcoming[0].due)}` : 'ชำระครบทุกงวดแล้ว'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>ส่วนลดแพ็กเกจคู่/ครอบครัว</span><span class="badge badge-gold">Bundle</span></div>
          <div class="kpi-value tabular">${bundleSaving.toLocaleString('th-TH')} <span style="font-size:14px;font-weight:500">บ.</span></div>
          <div class="kpi-note">${bundleSaving > 0 ? 'ประหยัดเบี้ยจริงเมื่อเทียบซื้อแยก' : 'ลองสร้างแพ็กเกจคู่เพื่อลดเบี้ย 11–14%'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>ความคุ้มครองเจ้าหนี้ (ม.897)</span><span class="badge ${p.policies.every((d) => d.beneficiarySpecific) ? 'badge-success' : 'badge-warn'}">${p.policies.every((d) => d.beneficiarySpecific) ? 'ครบ' : 'ควรแก้'}</span></div>
          <div class="kpi-value tabular">${p.policies.filter((d) => d.beneficiarySpecific).length}/${p.policies.length}</div>
          <div class="kpi-note">${p.policies.every((d) => d.beneficiarySpecific) ? 'ระบุชื่อผู้รับผลประโยชน์เฉพาะเจาะจงแล้ว' : 'พบฉบับที่ระบุ "ทายาททั้งหลาย"'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>สถานะประกันสัตว์เลี้ยง</span><span class="badge badge-info">วินาศภัย</span></div>
          <div class="kpi-value tabular">${petCount > 0 ? 'Active' : 'ยังไม่มี'}</div>
          <div class="kpi-note">ลดหย่อนภาษีไม่ได้ (0 บ.) • คุ้มครองเหมือนลูก</div>
        </div>
      </section>

      <!-- Policies + Side Charts -->
      <section class="grid-asym">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>กรมธรรม์ทั้งหมดในพอร์ต</h2>
              <p>คลิกแต่ละฉบับเพื่อดูรายละเอียด สิทธิ์ลดหย่อนภาษี และ ม.897</p>
            </div>
            <div class="tab-pills">
              ${[
                ['all', 'ทั้งหมด'],
                ['life', 'ชีวิต/สุขภาพ'],
                ['bundle', 'แพ็กเกจคู่'],
                ['annuity', 'บำนาญ'],
                ['pet', 'สัตว์เลี้ยง']
              ].map(([k, label]) => `
                <button class="tab-pill ${state.policyFilter === k ? 'active' : ''}" data-filter="${k}" type="button">${label}</button>
              `).join('')}
            </div>
          </div>

          <div class="policy-list">
            ${filtered.length === 0 ? `<div class="card-subtle" style="text-align:center;color:var(--ink-muted)">ยังไม่มีกรมธรรม์ในหมวดนี้สำหรับโปรไฟล์ ${esc(p.label)}</div>` : filtered.map((pol) => `
              <button class="policy-row" data-policy-id="${pol.id}" type="button">
                <div>
                  <div class="policy-title">${esc(pol.title)}</div>
                  <div class="policy-meta">${esc(pol.id)} • ${esc(pol.category)} • ${pol.beneficiarySpecific ? 'ระบุชื่อ ม.897 ✓' : 'ควรระบุชื่อผู้รับผลประโยชน์'}</div>
                </div>
                <div>
                  <div class="policy-val tabular">${pol.coverage.toLocaleString('th-TH')} บ.</div>
                  <div class="policy-sub">วงเงินคุ้มครอง</div>
                </div>
                <div>
                  <span class="badge ${pol.deductibleTax ? 'badge-success' : 'badge-danger'}">
                    ${pol.deductibleTax ? 'ลดหย่อนได้' : 'ลดหย่อนไม่ได้'}
                  </span>
                  <div class="policy-sub" style="margin-top:3px">${esc(pol.installment)}</div>
                </div>
                <div>${statusBadge(pol.status)}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="stack-md">
          <div class="card">
            <div class="section-head" style="margin-bottom:10px">
              <div>
                <h2>สัดส่วนความคุ้มครอง (Risk Map)</h2>
                <p>วิเคราะห์ความเสี่ยงที่ประกันช่วยรองรับ</p>
              </div>
            </div>
            ${renderDonutChart(donutSegments, 'คุ้มครองรวม', thbShort(totalCoverage))}
          </div>

          <div class="card">
            <div class="section-head" style="margin-bottom:12px">
              <div>
                <h2>กำหนดชำระเบี้ยใกล้ถึง</h2>
                <p>ป้องกันกรมธรรม์ขาดอายุ</p>
              </div>
              <button class="btn-secondary" style="padding:6px 12px;font-size:12px" data-nav="payments" type="button">ดูทั้งหมด</button>
            </div>
            <div class="stack-sm">
              ${upcoming.map((u) => `
                <div class="switch-row">
                  <div>
                    <strong style="font-size:13.2px">${esc(u.title)}</strong>
                    <small>ครบกำหนด ${esc(u.due)}</small>
                  </div>
                  <strong class="tabular" style="color:var(--forest-900)">${u.amount.toLocaleString('th-TH')} บ.</strong>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

/* ---------- View 2: Policy Verification & Comparison ---------- */
function lookupPolicy(code) {
  const clean = code.trim().toUpperCase();
  for (const p of Object.values(state.personas)) {
    const found = p.policies.find((d) => d.id.toUpperCase() === clean);
    if (found) {
      return {
        ok: true,
        status: found.status,
        id: found.id,
        title: found.title,
        insurer: found.insurer,
        effective: found.effective,
        expiry: found.expiry,
        coverage: found.coverage,
        beneficiary: found.beneficiary,
        taxNote: found.taxNote,
        integrity: 'พบข้อมูลกรมธรรม์และลายเซ็นดิจิทัลตรงกับระบบบริษัทคู่สัญญา'
      };
    }
  }
  if (EXTRA_VERIFY_RECORDS[clean]) {
    return { ok: true, ...EXTRA_VERIFY_RECORDS[clean] };
  }
  return {
    ok: false,
    id: clean || '-',
    integrity: 'ไม่พบเลขกรมธรรม์นี้ในฐานข้อมูล API คู่สัญญา โปรดตรวจสอบตัวสะกดหรือติดต่อ คปภ. 1186 เพื่อป้องกันการถูกหลอก'
  };
}

function renderVerify() {
  const res = state.verifyResult || lookupPolicy(state.verifyQuery);
  return `
    <div class="stack-lg view-enter">
      <section class="card">
        <div class="section-head">
          <div>
            <h2>Integrity Check — ตรวจสอบความถูกต้องของกรมธรรม์</h2>
            <p>จำลองการตรวจสอบเลขกรมธรรม์และสถานะปัจจุบันผ่าน API บริษัทประกันภัย</p>
          </div>
          <span class="badge badge-gold">Mock API v2.4</span>
        </div>

        <form class="verify-bar" id="verifyForm">
          <input type="text" id="verifyInput" value="${esc(state.verifyQuery)}" placeholder="กรอกเลขกรมธรรม์ เช่น TVI-FM-2026-01904" aria-label="เลขกรมธรรม์" />
          <button class="btn-primary" type="submit">ตรวจสอบทันที</button>
        </form>

        <div class="verify-samples">
          <span style="font-size:12px;color:var(--ink-muted);align-self:center">ลองกดตัวอย่าง:</span>
          ${['TVI-FM-2026-01904', 'TVI-PT-2026-04412', 'TVI-LF-2026-08421', 'EXP-2023-00419', 'FAKE-9999-XXXX'].map((code) => `
            <button class="sample-chip" data-sample="${code}" type="button">${code}</button>
          `).join('')}
        </div>

        <div class="verify-result ${res.ok && res.status !== 'Expired' ? 'ok' : 'bad'}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
            <div>
              <span class="badge ${res.ok ? (res.status === 'Expired' ? 'badge-warn' : 'badge-success') : 'badge-danger'}">
                ${res.ok ? (res.status === 'Expired' ? 'Expired — สิ้นสุดความคุ้มครอง' : `Verified • ${esc(res.status)}`) : 'Not Found — เสี่ยงไม่ถูกต้อง'}
              </span>
              <h3 style="margin:8px 0 4px;font-size:17px">${res.ok ? esc(res.title) : `ไม่พบข้อมูล ${esc(res.id)}`}</h3>
              <p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(res.integrity)}</p>
            </div>
            ${res.ok ? `<div style="text-align:right"><div style="font-size:11.5px;color:var(--ink-muted)">วงเงินคุ้มครอง</div><strong class="tabular" style="font-size:20px;color:var(--forest-900)">${thb(res.coverage)}</strong></div>` : ''}
          </div>
          ${res.ok ? `
            <div class="grid-3" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">
              <div><small style="color:var(--ink-muted)">บริษัทผู้ออกกรมธรรม์</small><div style="font-weight:600;font-size:13px">${esc(res.insurer)}</div></div>
              <div><small style="color:var(--ink-muted)">วันเริ่ม – สิ้นสุดคุ้มครอง</small><div style="font-weight:600;font-size:13px">${esc(res.effective)} – ${esc(res.expiry)}</div></div>
              <div><small style="color:var(--ink-muted)">สิทธิ์ภาษี &amp; ผู้รับผลประโยชน์</small><div style="font-weight:600;font-size:13px">${esc(res.taxNote)}</div></div>
            </div>
          ` : ''}
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2>Comparison Tool — เทียบกับแผนมาตรฐาน คปภ.</h2>
            <p>ตรวจสอบว่าความคุ้มครองและข้อยกเว้นครบถ้วนโปร่งใสตามที่ซื้อไว้หรือไม่</p>
          </div>
          <span class="badge badge-info">Family Care Bundle vs. Standard</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>หัวข้อการตรวจสอบ</th>
                <th>แผนของคุณ</th>
                <th>เกณฑ์มาตรฐานแนะนำ</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              ${BENCHMARK_COMPARISON.map((row) => `
                <tr>
                  <td><strong>${esc(row.item)}</strong></td>
                  <td>${esc(row.userVal)}</td>
                  <td style="color:var(--ink-secondary)">${esc(row.stdVal)}</td>
                  <td>
                    <span class="badge ${row.state === 'better' ? 'badge-success' : row.state === 'warn' ? 'badge-warn' : 'badge-info'}">
                      ${row.state === 'better' ? 'เหนือกว่า' : row.state === 'warn' ? 'ควรอ่านเงื่อนไข' : 'ตรงเกณฑ์'}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

/* ---------- View 3: Payments, Maturity & Break-even ---------- */
function computeMaturitySeries() {
  const { annualPremium, payYears, coverYears, returnRate } = state.maturity;
  const r = returnRate / 100;
  const series = [];
  let paid = 0;
  let value = 0;
  let breakEvenYear = null;

  for (let yr = 1; yr <= coverYears; yr++) {
    if (yr <= payYears) paid += annualPremium;
    const annualCashback = yr <= payYears ? annualPremium * 0.02 : annualPremium * 0.05;
    value = (value + (yr <= payYears ? annualPremium * 0.86 : 0)) * (1 + r) + annualCashback * 0.4;
    if (yr === coverYears) {
      value = Math.max(value, paid * Math.pow(1 + r * 0.85, Math.max(1, coverYears - payYears / 2)));
    }
    if (breakEvenYear === null && value >= paid) breakEvenYear = yr;
    series.push({ year: yr, paid: Math.round(paid), value: Math.round(value) });
  }
  return { series, breakEvenYear };
}

function renderPayments() {
  const p = currentPersona();
  const totalPremium = p.policies.reduce((s, d) => s + d.premiumYear, 0);
  const ratio = (totalPremium / p.annualIncome) * 100;
  const { series, breakEvenYear } = computeMaturitySeries();
  const last = series[series.length - 1];
  const profit = last.value - last.paid;

  return `
    <div class="stack-lg view-enter">
      <section class="grid-asym">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Maturity Projection &amp; Break-even Analysis</h2>
              <p>ปรับตัวแปรเพื่อดูจุดคุ้มทุนของเบี้ยประกันสะสมเทียบกับผลประโยชน์รวม</p>
            </div>
            <span class="badge badge-gold">${breakEvenYear ? `จุดคุ้มทุนปีที่ ${breakEvenYear}` : 'ยังไม่ถึงจุดคุ้มทุน'}</span>
          </div>

          ${renderMaturityChart(series, breakEvenYear)}

          <div class="grid-3" style="margin-top:18px">
            <div class="card-subtle">
              <small style="color:var(--ink-muted)">เบี้ยสะสมรวม</small>
              <div class="tabular" style="font-size:19px;font-weight:700;margin-top:3px">${thb(last.paid)}</div>
            </div>
            <div class="card-subtle">
              <small style="color:var(--ink-muted)">มูลค่าคาดการณ์ครบสัญญา</small>
              <div class="tabular" style="font-size:19px;font-weight:700;color:var(--forest-900);margin-top:3px">${thb(last.value)}</div>
            </div>
            <div class="card-subtle" style="background:var(--champagne-soft);border-color:rgba(184,147,82,0.3)">
              <small style="color:#6E5120">ส่วนต่างผลประโยชน์สุทธิ</small>
              <div class="tabular" style="font-size:19px;font-weight:700;color:${profit >= 0 ? 'var(--ok)' : 'var(--danger)'};margin-top:3px">${profit >= 0 ? '+' : ''}${thb(profit)}</div>
            </div>
          </div>
        </div>

        <div class="card stack-md">
          <div>
            <h2 style="margin:0;font-size:16.5px">ปรับสมมติฐานการคำนวณ</h2>
            <p style="margin:3px 0 0;font-size:12.5px;color:var(--ink-muted)">ตัวเลขนี้เป็นการประมาณการเพื่อวางแผนเบื้องต้น</p>
          </div>
          <div class="slider-field">
            <div class="slider-head"><span>เบี้ยประกันต่อปี</span><strong>${thb(state.maturity.annualPremium)}</strong></div>
            <input type="range" id="matPremium" min="10000" max="200000" step="5000" value="${state.maturity.annualPremium}" />
          </div>
          <div class="slider-field">
            <div class="slider-head"><span>ระยะเวลาชำระเบี้ย</span><strong>${state.maturity.payYears} ปี</strong></div>
            <input type="range" id="matPayYears" min="5" max="20" step="1" value="${state.maturity.payYears}" />
          </div>
          <div class="slider-field">
            <div class="slider-head"><span>ระยะเวลาความคุ้มครอง</span><strong>${state.maturity.coverYears} ปี</strong></div>
            <input type="range" id="matCoverYears" min="10" max="30" step="1" value="${state.maturity.coverYears}" />
          </div>
          <div class="slider-field">
            <div class="slider-head"><span>ผลตอบแทน/เงินปันผลจำลอง</span><strong>${state.maturity.returnRate.toFixed(1)}% / ปี</strong></div>
            <input type="range" id="matRate" min="1" max="5" step="0.2" value="${state.maturity.returnRate}" />
          </div>

          <div class="${ratio > p.recommendedMaxRatio ? 'callout-warn' : 'callout-info'}">
            <strong>Affordability Check (${esc(p.label)}):</strong><br/>
            เบี้ยปัจจุบันคิดเป็น <strong>${ratio.toFixed(1)}%</strong> ของรายได้ต่อปี
            (เกณฑ์แนะนำไม่เกิน ${p.recommendedMaxRatio}% เพื่อไม่ให้กระทบสภาพคล่องหรือทำให้กรมธรรม์ขาดอายุ)
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-head">
          <div>
            <h2>Installment Tracking — ตารางผ่อนชำระเบี้ย</h2>
            <p>กดสลับสถานะเพื่อจำลองการบันทึกจ่ายเงินจริง</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>กรมธรรม์</th>
                <th>กำหนดชำระ</th>
                <th>ยอดชำระ</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${p.installments.map((inst, idx) => `
                <tr>
                  <td><strong>${esc(inst.title)}</strong></td>
                  <td>${esc(inst.due)}</td>
                  <td class="tabular"><strong>${thb(inst.amount)}</strong></td>
                  <td>
                    <span class="badge ${inst.status === 'paid' ? 'badge-success' : inst.status === 'pending' ? 'badge-warn' : 'badge-info'}">
                      ${inst.status === 'paid' ? 'ชำระแล้ว' : inst.status === 'pending' ? 'ใกล้ครบกำหนด' : 'รอบถัดไป'}
                    </span>
                  </td>
                  <td>
                    <button class="btn-secondary" style="padding:5px 11px;font-size:12px" data-toggle-inst="${idx}" type="button">
                      ${inst.status === 'paid' ? 'ตั้งเป็นรอชำระ' : 'ทำเครื่องหมายว่าจ่ายแล้ว'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

/* ---------- View 4: Paired & Family Bundle (NEW) ---------- */
function renderBundle() {
  const cfg = BUNDLE_CONFIGS[state.bundleId];
  const sepRaw = state.bundlePremiumA + state.bundlePremiumB;
  const sepTotal = sepRaw + cfg.adminFeeSaved;
  const discountVal = Math.round(sepRaw * (cfg.discountPct / 100));
  const bundleTotal = sepRaw - discountVal;
  const savedTotal = sepTotal - bundleTotal;

  return `
    <div class="stack-lg view-enter">
      <!-- Tax & Terminology Guardrail Banner -->
      <div class="callout-luxury" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
        <div>
          <strong>เกราะป้องกันด้านภาษีและคำศัพท์ (Tax &amp; Terminology Guardrail):</strong>
          ในระบบประกัน เงินที่จ่ายคือ <strong>“เบี้ยประกันภัย (Premium)”</strong> ไม่ใช่ “ดอกเบี้ย” •
          แพ็กเกจคู่ช่วย <strong>ลดค่าเบี้ยประกันจริง</strong> ผ่านส่วนลดกลุ่ม แต่ <strong>ไม่ขยายเพดานลดหย่อนภาษีเกินกรมสรรพากร</strong> และเบี้ยประกันบุตรลดหย่อนภาษีไม่ได้
        </div>
        <button class="btn-secondary" id="bundleTermsBtn" type="button">เทียบคำศัพท์</button>
      </div>

      <!-- Bundle Type Selector -->
      <section class="bundle-type-grid">
        ${Object.values(BUNDLE_CONFIGS).map((b) => `
          <button class="selectable-card ${state.bundleId === b.id ? 'active' : ''}" data-bundle="${b.id}" type="button">
            <span class="badge badge-gold">ลดเบี้ย ${b.discountPct}%</span>
            <h3>${esc(b.label)}</h3>
            <p>${esc(b.tagline)}</p>
          </button>
        `).join('')}
      </section>

      <!-- Bundle Cost-Saving Calculator -->
      <section class="grid-asym">
        <div class="card stack-md">
          <div class="section-head" style="margin-bottom:0">
            <div>
              <h2>Bundle Cost-Saving Calculator</h2>
              <p>เปรียบเทียบค่าเบี้ยสุทธิระหว่าง "ซื้อแยกทีละคน" กับ "แพ็กเกจคู่/ครอบครัว"</p>
            </div>
          </div>

          <div class="slider-field">
            <div class="slider-head"><span>${esc(cfg.separateA.name)}</span><strong>${thb(state.bundlePremiumA)}/ปี</strong></div>
            <input type="range" id="bunA" min="10000" max="80000" step="1000" value="${state.bundlePremiumA}" />
            <small style="font-size:11.6px;color:var(--ok)">${esc(cfg.separateA.capNote)}</small>
          </div>

          <div class="slider-field">
            <div class="slider-head"><span>${esc(cfg.separateB.name)}</span><strong>${thb(state.bundlePremiumB)}/ปี</strong></div>
            <input type="range" id="bunB" min="8000" max="60000" step="1000" value="${state.bundlePremiumB}" />
            <small style="font-size:11.6px;color:${cfg.separateB.taxEligible ? 'var(--info)' : 'var(--danger)'}">${esc(cfg.separateB.capNote)}</small>
          </div>

          ${renderComparisonBars(sepTotal, bundleTotal)}

          <div class="savings-highlight">
            <div>
              <div style="font-size:12px;opacity:0.75">ประหยัดค่าใช้จ่ายจริงต่อปี (ส่วนลดเบี้ย + ค่าดำเนินการ)</div>
              <div class="big tabular">${thb(savedTotal)}</div>
            </div>
            <div style="text-align:right;font-size:12.4px;opacity:0.86">
              <div>ส่วนลดแพ็กเกจ ${cfg.discountPct}%: <strong>${thb(discountVal)}</strong></div>
              <div>ค่าบริหารจัดการที่ลดได้: <strong>${thb(cfg.adminFeeSaved)}</strong></div>
            </div>
          </div>
        </div>

        <div class="stack-md">
          <div class="card">
            <span class="eyebrow">Tax Optimization Engine</span>
            <h3 style="margin:6px 0 8px;font-size:16.5px">คำแนะนำจัดสรรสิทธิ์ลดหย่อนอย่างถูกกฎหมาย</h3>
            <p style="margin:0;font-size:13.2px;color:var(--ink-secondary);line-height:1.6">${esc(cfg.taxAdvice)}</p>
            <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-primary" data-nav="tax" type="button">เปิดเครื่องคำนวณภาษี</button>
              <button class="btn-secondary" id="addBundleDemoBtn" type="button">จำลองเพิ่มลงพอร์ต</button>
            </div>
          </div>

          <div class="card">
            <span class="eyebrow">Decoupling Readiness</span>
            <h3 style="margin:6px 0 10px;font-size:16px">รองรับการแยกกรมธรรม์เมื่อสถานะเปลี่ยน</h3>
            <div class="stack-sm">
              ${cfg.decoupling.map((d, idx) => `
                <details class="luxury-acc" ${idx === 0 ? 'open' : ''}>
                  <summary>${esc(d.stage)}</summary>
                  <div class="acc-body">${esc(d.detail)}</div>
                </details>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

/* ---------- View 5: Pet Insurance (NEW) ---------- */
function renderPet() {
  const pet = state.pets.find((x) => x.id === state.activePetId) || state.pets[0];
  const verifyScore = (pet.microchip ? 1 : 0) + (pet.vaccineReady ? 1 : 0) + (pet.photoReady ? 1 : 0);

  return `
    <div class="stack-lg view-enter">
      <!-- Tax Guardrail Banner -->
      <div class="callout-danger" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <strong>เกราะป้องกันเฉพาะประกันสัตว์เลี้ยง:</strong>
          ประกันสัตว์เลี้ยงจัดเป็น <strong>ประกันวินาศภัย</strong> — <strong>ไม่สามารถนำไปลดหย่อนภาษีเงินได้บุคคลธรรมดาได้ (0 บาท)</strong>
          กรุณาตรวจสอบระยะรอคอย ช่วงอายุรับประกัน และข้อยกเว้นโรคที่เป็นมาก่อนตัดสินใจซื้อ
        </div>
        <span class="badge badge-danger">ลดหย่อนภาษี 0 บ.</span>
      </div>

      <!-- Pet Profile Selector + Anti-Fraud Identity -->
      <section class="grid-asym">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Pet Profile — เลือกสัตว์เลี้ยงที่ต้องการดูแล</h2>
              <p>Gateway สำหรับ First Jobber &amp; Pet Parents ที่ดูแลสัตว์เลี้ยงเหมือนลูก</p>
            </div>
            <button class="btn-secondary" id="openAddPetBtn" type="button">+ เพิ่มสัตว์เลี้ยง</button>
          </div>
          <div class="grid-2">
            ${state.pets.map((item) => `
              <button class="selectable-card ${item.id === pet.id ? 'active' : ''}" data-pet-id="${item.id}" type="button">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="badge badge-gold">${esc(item.species)}</span>
                  <span style="font-size:11.5px;opacity:0.75">${item.age} ปี</span>
                </div>
                <h3>${esc(item.name)}</h3>
                <p>${esc(item.breed)}</p>
              </button>
            `).join('')}
          </div>

          <div style="margin-top:20px">
            <span class="eyebrow">Waiting Period Timeline</span>
            <div class="timeline-steps" style="margin-top:10px">
              <div class="t-step"><strong>15 วัน</strong><span>อุบัติเหตุทั่วไป (นับจากวันเริ่มคุ้มครอง)</span></div>
              <div class="t-step"><strong>60 วัน</strong><span>อาการเจ็บป่วยทั่วไปและติดเชื้อ</span></div>
              <div class="t-step"><strong>120 วัน</strong><span>โรคเฉพาะทาง / เนื้องอก / ข้อเสื่อม</span></div>
            </div>
          </div>
        </div>

        <div class="card stack-md">
          <div>
            <span class="eyebrow">Anti-Fraud &amp; Pre-Screening</span>
            <h3 style="margin:4px 0 4px;font-size:16.5px">ยืนยันอัตลักษณ์ของ ${esc(pet.name)}</h3>
            <p style="margin:0;font-size:12.5px;color:var(--ink-muted)">ลดปัญหาการสวมสิทธิ์และช่วยให้เคลมค่ารักษาได้รวดเร็วขึ้น</p>
          </div>

          <div class="prog-item">
            <div class="prog-head">
              <span>ความพร้อมยืนยันตัวตน</span>
              <strong class="tabular">${verifyScore}/3 ขั้นตอน</strong>
            </div>
            <div class="prog-track">
              <div class="prog-fill ${verifyScore === 3 ? 'ok' : 'gold'}" style="width:${(verifyScore / 3) * 100}%"></div>
            </div>
          </div>

          <div class="switch-row">
            <div>
              <strong>เลขไมโครชิป (Microchip ID)</strong>
              <small>${pet.microchip ? esc(pet.microchip) : 'ยังไม่ระบุ — กดเพื่อจำลองลงทะเบียน'}</small>
            </div>
            <label class="toggle">
              <input type="checkbox" id="petChipToggle" ${pet.microchip ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>

          <div class="switch-row">
            <div>
              <strong>สมุดวัคซีนประจำปี</strong>
              <small>${pet.vaccineReady ? 'อัปโหลดและตรวจเรียบร้อยแล้ว' : 'ยังไม่อัปโหลดสมุดวัคซีน'}</small>
            </div>
            <label class="toggle">
              <input type="checkbox" id="petVacToggle" ${pet.vaccineReady ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>

          <div class="switch-row">
            <div>
              <strong>รูปถ่ายยืนยันตัวตน (หน้า/ด้านข้าง)</strong>
              <small>${pet.photoReady ? 'ยืนยันลายขนและลักษณะเฉพาะแล้ว' : 'รอดำเนินการอัปโหลดรูปถ่าย'}</small>
            </div>
            <label class="toggle">
              <input type="checkbox" id="petPhotoToggle" ${pet.photoReady ? 'checked' : ''} />
              <span class="toggle-track"></span>
            </label>
          </div>
        </div>
      </section>

      <!-- Pet Plans -->
      <section>
        <div class="section-head">
          <div>
            <h2>เลือกแผนความคุ้มครองสำหรับ ${esc(pet.name)}</h2>
            <p>เปิดเผย Sub-limit, Co-pay และข้อยกเว้นชัดเจนก่อนตัดสินใจ</p>
          </div>
        </div>
        <div class="grid-3">
          ${PET_PLANS.map((plan) => `
            <div class="pet-plan ${plan.featured ? 'featured' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="badge ${plan.featured ? 'badge-gold' : 'badge-info'}">${plan.featured ? 'แนะนำ' : 'Pet Care'}</span>
                <span class="badge badge-danger" style="font-size:10.5px">ลดหย่อน 0 บ.</span>
              </div>
              <div>
                <h3 style="margin:4px 0 2px;font-size:18px">${esc(plan.name)}</h3>
                <div class="plan-sub">${esc(plan.subtitle)}</div>
              </div>
              <div>
                <span class="pet-price tabular">${plan.priceYear.toLocaleString('th-TH')}</span>
                <span class="plan-sub"> บาท/ปี (${Math.round(plan.priceYear / 12).toLocaleString('th-TH')} บ./เดือน)</span>
              </div>
              <ul class="pet-feat">
                ${plan.features.map((f) => `<li>${esc(f)}</li>`).join('')}
              </ul>
              <button class="${plan.featured ? 'btn-champagne' : 'btn-primary'}" data-buy-pet-plan="${plan.id}" type="button">
                จำลองเพิ่มลง Dashboard
              </button>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Exclusions Transparency -->
      <section class="stack-sm">
        <details class="luxury-acc">
          <summary>ข้อยกเว้นสำคัญที่ควรรู้ก่อนซื้อประกันสัตว์เลี้ยง (Transparency Guardrail)</summary>
          <div class="acc-body">
            • <strong>โรคที่เป็นมาก่อนทำประกัน (Pre-existing Conditions):</strong> อาการเจ็บป่วยหรือบาดเจ็บที่เกิดขึ้นก่อนวันเริ่มความคุ้มครองจะไม่ได้รับความคุ้มครอง<br/>
            • <strong>โรคทางพันธุกรรม/ตามสายพันธุ์:</strong> บางแผนอาจมีข้อยกเว้นหรือวงเงินย่อยเฉพาะสำหรับสายพันธุ์ที่มีความเสี่ยงสูง<br/>
            • <strong>ช่วงอายุรับประกัน:</strong> โดยทั่วไปรับประกันตั้งแต่อายุ 3 เดือน – 7 ปี และต่ออายุได้ถึง 9–10 ปีตามเงื่อนไขกรมธรรม์ที่ คปภ. อนุมัติ<br/>
            • <strong>การฉีดวัคซีน:</strong> กรณีติดเชื้อโรคที่ป้องกันได้ด้วยวัคซีนแต่ไม่มีประวัติวัคซีนครบตามกำหนด อาจไม่สามารถเบิกเคลมได้
          </div>
        </details>
      </section>
    </div>
  `;
}

/* ---------- View 6: Tax & Legal Insights ---------- */
function calcFreeLookInfo() {
  const days = state.freeLook.channel === 'telesales' ? 30 : 15;
  const start = new Date(state.freeLook.deliveredDate + 'T00:00:00');
  const end = new Date(start.getTime() + days * 86400000);
  const fmt = (d) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  const refundRule = state.freeLook.hasClaimed
    ? 'ไม่สามารถใช้สิทธิ์ Free-look ได้ เนื่องจากเคยแจ้งเคลมสินไหมแล้ว'
    : state.freeLook.channel === 'telesales'
      ? 'คืนเบี้ยประกันภัยเต็มจำนวน 100% โดยไม่หักค่าใช้จ่ายใดๆ'
      : 'คืนเบี้ยประกันภัยโดยบริษัทอาจหักค่าดำเนินการตามระเบียบ (ไม่เกิน 500 บ.) และค่าตรวจสุขภาพตามจริง (ถ้ามี)';
  return { days, endText: Number.isNaN(end.getTime()) ? '-' : fmt(end), refundRule };
}

function renderTax() {
  const t = computeTaxBreakdown(state.taxInputs);
  const fl = calcFreeLookInfo();
  const s = state.sec897;
  const creditorAmt = s.named ? Math.min(s.paidPremiums, s.sumInsured) : s.sumInsured;
  const beneficiaryAmt = Math.max(0, s.sumInsured - creditorAmt);
  const benPct = Math.round((beneficiaryAmt / Math.max(s.sumInsured, 1)) * 100);

  return `
    <div class="stack-lg view-enter">
      <!-- Tax Deduction Calculator -->
      <section class="grid-asym">
        <div class="card stack-md">
          <div class="section-head" style="margin-bottom:0">
            <div>
              <h2>Tax Deduction Engine — คำนวณสิทธิ์ลดหย่อนจริง</h2>
              <p>บังคับใช้เพดานและเงื่อนไขตามกรมสรรพากรแบบอัตโนมัติ</p>
            </div>
            <button class="btn-champagne" id="openCertBtn" type="button">ดูตัวอย่างใบรับรองภาษี</button>
          </div>

          <div class="form-grid">
            <label class="field">
              <span>รายได้ทั้งปี (บาท)</span>
              <input type="number" id="txIncome" min="0" step="10000" value="${state.taxInputs.annualIncome}" />
            </label>
            <label class="field">
              <span>กองทุนเกษียณอื่น (RMF/PVD/กบข.)</span>
              <input type="number" id="txOtherRet" min="0" step="5000" value="${state.taxInputs.otherRetirement}" />
            </label>
            <label class="field">
              <span>เบี้ยประกันชีวิตทั่วไป (≥ 10 ปี)</span>
              <input type="number" id="txLife" min="0" step="1000" value="${state.taxInputs.life}" />
            </label>
            <label class="field">
              <span>เบี้ยประกันสุขภาพตนเอง (≤ 25,000)</span>
              <input type="number" id="txHealth" min="0" step="1000" value="${state.taxInputs.health}" />
            </label>
            <label class="field">
              <span>ประกันสุขภาพบิดามารดา (≤ 15,000)</span>
              <input type="number" id="txParents" min="0" step="1000" value="${state.taxInputs.parentsHealth}" />
            </label>
            <label class="field">
              <span>ประกันชีวิตคู่สมรสไม่มีรายได้ (≤ 10,000)</span>
              <input type="number" id="txSpouse" min="0" step="1000" value="${state.taxInputs.spouseLife}" />
            </label>
            <label class="field">
              <span>ประกันบำนาญ (≤ 15% &amp; ≤ 200,000)</span>
              <input type="number" id="txAnnuity" min="0" step="5000" value="${state.taxInputs.annuity}" />
            </label>
            <label class="field">
              <span>ประกันบุตร &amp; สัตว์เลี้ยง (กรอกเทียบ)</span>
              <input type="number" id="txNonDed" min="0" step="1000" value="${state.taxInputs.childIns + state.taxInputs.petIns}" />
            </label>
          </div>

          <div class="grid-2">
            <div class="switch-row">
              <div><strong>บิดามารดารายได้ ≤ 30,000 บ./ปี</strong><small>เงื่อนไขใช้สิทธิ์สุขภาพบิดามารดา</small></div>
              <label class="toggle"><input type="checkbox" id="txParentsOk" ${state.taxInputs.parentsEligible ? 'checked' : ''} /><span class="toggle-track"></span></label>
            </div>
            <div class="switch-row">
              <div><strong>คู่สมรสจดทะเบียน &amp; ไม่มีรายได้</strong><small>เฉพาะประกันชีวิต (สุขภาพคู่สมรสไม่ได้)</small></div>
              <label class="toggle"><input type="checkbox" id="txSpouseOk" ${state.taxInputs.spouseEligible ? 'checked' : ''} /><span class="toggle-track"></span></label>
            </div>
          </div>
        </div>

        <div class="card stack-md">
          <div class="savings-highlight">
            <div>
              <div style="font-size:12px;opacity:0.75">ยอดภาษีที่ประหยัดได้โดยประมาณ</div>
              <div class="big tabular">${thb(t.taxSaved)}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:11.5px;opacity:0.7">ฐานภาษีสูงสุด</div>
              <strong style="font-size:20px">${t.rate}%</strong>
            </div>
          </div>

          <div class="stack-sm">
            ${[
              ['ชีวิต + สุขภาพตนเอง', t.lifeAndHealthTotal, 100000, 'gold'],
              ['สุขภาพตนเอง (ย่อย)', t.healthUsed, 25000, 'ok'],
              ['สุขภาพบิดามารดา', t.parentsUsed, 15000, 'ok'],
              ['ชีวิตคู่สมรสไม่มีรายได้', t.spouseUsed, 10000, 'ok'],
              ['ประกันบำนาญ (รวมเกษียณ ≤ 500k)', t.annuityUsed, Math.min(200000, t.annuityCapByIncome || 1), 'gold'],
              ['ประกันบุตร / สัตว์เลี้ยง (ห้ามนำมาหัก)', 0, 1, 'danger']
            ].map(([label, val, max, cls]) => `
              <div class="prog-item">
                <div class="prog-head">
                  <span>${label}</span>
                  <strong class="tabular">${val.toLocaleString('th-TH')} / ${label.includes('ห้าม') ? '0' : max.toLocaleString('th-TH')} บ.</strong>
                </div>
                <div class="prog-track"><div class="prog-fill ${cls}" style="width:${label.includes('ห้าม') ? 0 : Math.min((val / Math.max(max, 1)) * 100, 100)}%"></div></div>
              </div>
            `).join('')}
          </div>

          <div class="card-subtle" style="font-size:12.6px;color:var(--ink-secondary)">
            รวมยอดลดหย่อนหมวดประกันที่ใช้ได้จริง: <strong class="tabular" style="color:var(--forest-900)">${thb(t.totalDeduction)}</strong><br/>
            (หลังหักค่าใช้จ่ายและค่าลดหย่อนส่วนตัวพื้นฐานแล้ว • ไม่รวมค่าลดหย่อนบุตร 30,000 / 60,000 บ.)
          </div>
        </div>
      </section>

      <!-- Legal Interactive Tools -->
      <section class="grid-2">
        <div class="card stack-md">
          <div>
            <span class="eyebrow">ป.พ.พ. มาตรา 897</span>
            <h2 style="margin:4px 0 0;font-size:17px">จำลองความคุ้มครองเงินประกันจากเจ้าหนี้</h2>
            <p style="margin:3px 0 0;font-size:12.5px;color:var(--ink-muted)">กรณีทุนประกัน ${thb(s.sumInsured)} • ชำระเบี้ยสะสมแล้ว ${thb(s.paidPremiums)}</p>
          </div>
          <div class="tab-pills">
            <button class="tab-pill ${s.named ? 'active' : ''}" data-s897="named" type="button">ระบุชื่อผู้รับผลประโยชน์เฉพาะเจาะจง</button>
            <button class="tab-pill ${!s.named ? 'active' : ''}" data-s897="heirs" type="button">ไม่ระบุชื่อ / "ทายาททั้งหลาย"</button>
          </div>
          <div class="split-bar">
            ${benPct > 0 ? `<div class="split-beneficiary" style="width:${benPct}%">${benPct}% ผู้รับผลประโยชน์</div>` : ''}
            <div class="split-creditor" style="width:${100 - benPct}%">${100 - benPct}% เจ้าหนี้</div>
          </div>
          <div class="grid-2">
            <div class="card-subtle" style="background:var(--ok-bg);border-color:rgba(27,107,79,0.2)">
              <small style="color:var(--ok)">ตกแก่ผู้รับผลประโยชน์โดยตรง</small>
              <strong class="tabular" style="display:block;font-size:18px;color:var(--ok)">${thb(beneficiaryAmt)}</strong>
            </div>
            <div class="card-subtle" style="background:var(--danger-bg);border-color:rgba(155,58,58,0.2)">
              <small style="color:var(--danger)">เป็นกองมรดกที่เจ้าหนี้ยึดได้</small>
              <strong class="tabular" style="display:block;font-size:18px;color:var(--danger)">${thb(creditorAmt)}</strong>
            </div>
          </div>
        </div>

        <div class="card stack-md">
          <div>
            <span class="eyebrow">OIC Free-look Period</span>
            <h2 style="margin:4px 0 0;font-size:17px">คำนวณสิทธิ์ขอยกเลิกกรมธรรม์</h2>
            <p style="margin:3px 0 0;font-size:12.5px;color:var(--ink-muted)">เงื่อนไขแตกต่างตามช่องทางการขายตามประกาศ คปภ.</p>
          </div>
          <div class="form-grid">
            <label class="field">
              <span>ช่องทางการซื้อ</span>
              <select id="flChannel">
                <option value="online" ${state.freeLook.channel === 'online' ? 'selected' : ''}>ตัวแทน / นายหน้า / ธนาคาร / ออนไลน์ (15 วัน)</option>
                <option value="telesales" ${state.freeLook.channel === 'telesales' ? 'selected' : ''}>ทางโทรศัพท์ Telesales (30 วัน)</option>
              </select>
            </label>
            <label class="field">
              <span>วันที่ได้รับเล่มกรมธรรม์</span>
              <input type="date" id="flDate" value="${state.freeLook.deliveredDate}" />
            </label>
          </div>
          <div class="switch-row">
            <div><strong>เคยมีการเคลมสินไหมในช่วงนี้แล้ว?</strong><small>หากเคยเคลม จะใช้สิทธิ์ Free-look ไม่ได้</small></div>
            <label class="toggle"><input type="checkbox" id="flClaimed" ${state.freeLook.hasClaimed ? 'checked' : ''} /><span class="toggle-track"></span></label>
          </div>
          <div class="${state.freeLook.hasClaimed ? 'callout-danger' : 'callout-info'}">
            <strong>กรอบเวลา: ${fl.days} วัน</strong> • วันสุดท้ายที่ขอยกเลิกได้: <strong>${esc(fl.endText)}</strong><br/>
            ${esc(fl.refundRule)}
          </div>
        </div>
      </section>

      <!-- Tax Reference Table -->
      <section class="card">
        <div class="section-head">
          <div>
            <h2>ตารางอ้างอิงสิทธิ์ลดหย่อนภาษีตามกรมสรรพากร</h2>
            <p>ครบทั้งประกันชีวิต สุขภาพ บิดามารดา คู่สมรส บำนาญ บุตร และสัตว์เลี้ยง</p>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>ประเภทประกัน</th><th>วงเงินลดหย่อนสูงสุด</th><th>เงื่อนไขสำคัญ</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              ${TAX_RULES_TABLE.map((r) => `
                <tr>
                  <td><strong>${esc(r.type)}</strong></td>
                  <td class="tabular" style="font-weight:600;color:${r.eligible ? 'var(--forest-900)' : 'var(--danger)'}">${esc(r.max)}</td>
                  <td style="color:var(--ink-secondary)">${esc(r.note)}</td>
                  <td><span class="badge ${r.eligible ? 'badge-success' : 'badge-danger'}">${r.eligible ? 'ลดหย่อนได้' : 'ไม่ได้'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

/* ---------- View 7: Insights & Platform Guardrails ---------- */
function renderGuardrails() {
  return `
    <div class="stack-lg view-enter">
      <!-- Insight Story -->
      <section class="card">
        <div class="section-head">
          <div>
            <span class="eyebrow">Market Insight &amp; Thesis</span>
            <h2 style="margin-top:4px">ทำไมคนซื้อประกันส่วนใหญ่อายุมาก ไม่ใช่ First Jobber?</h2>
            <p>และ InsureSmart เปลี่ยนช่องว่างนี้เป็นโอกาสได้อย่างไร</p>
          </div>
        </div>
        <div class="grid-3">
          <div class="insight-card">
            <div class="insight-num">01</div>
            <h3>มีคนข้างหลังให้นึกถึง</h3>
            <p>ผู้ที่มีครอบครัวแล้วกังวลว่าหากตนเป็นอะไรไป ลูกหลานจะอยู่อย่างลำบาก จึงมีแรงจูงใจในการถือประกันชีวิตมากกว่าคนโสด</p>
          </div>
          <div class="insight-card">
            <div class="insight-num">02</div>
            <h3>กำลังทรัพย์สะสมสูงกว่า</h3>
            <p>รายได้และเงินออมเพียงพอสำหรับการซื้อหลายฉบับพร้อมกัน ขณะที่ First Jobber ต้องระวังไม่ให้เบี้ยเกินสัดส่วนรายได้</p>
          </div>
          <div class="insight-card" style="background:linear-gradient(135deg,#0F2922,#173B32);color:#F6F3EC;border-color:rgba(200,165,99,0.4)">
            <div class="insight-num" style="color:#EBD3A3">03</div>
            <h3 style="color:#FFFFFF">คำตอบของเรา: ทางเข้าใหม่</h3>
            <p style="color:rgba(246,243,236,0.78)">เปิดประตูด้วย <strong>ประกันสัตว์เลี้ยง</strong> สำหรับ Pet Parents และ <strong>แพ็กเกจคู่/ครอบครัว</strong> ที่ลดเบี้ยจริง พร้อมเกราะป้องกันภาษีครบวงจร</p>
          </div>
        </div>
      </section>

      <!-- Life Stage Guide -->
      <section class="grid-3">
        <div class="card">
          <span class="badge badge-info">Age 22–28</span>
          <h3 style="margin:10px 0 6px">First Jobber</h3>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)">เน้นเบี้ยเข้าถึงง่าย ความเสี่ยงฉุกเฉิน (สุขภาพ/อุบัติเหตุ/ประกันสัตว์เลี้ยง) และ Affordability Check ไม่เกิน 10% ของรายได้</p>
        </div>
        <div class="card">
          <span class="badge badge-gold">Age 29–45</span>
          <h3 style="margin:10px 0 6px">Family &amp; Sandwich Gen</h3>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)">เน้นแพ็กเกจคู่ผู้ปกครอง–บุตร, สุขภาพบิดามารดา (ลดหย่อน ≤ 15,000 บ.), ประกันรายได้หลัก และระบุชื่อ ม.897</p>
        </div>
        <div class="card">
          <span class="badge badge-success">Age 46+</span>
          <h3 style="margin:10px 0 6px">Pre-Retirement</h3>
          <p style="margin:0;font-size:13px;color:var(--ink-secondary)">เน้นประกันบำนาญ (รวมเกษียณ ≤ 500,000 บ.) สุขภาพระยะยาว และการส่งต่อมรดกอย่างปลอดภัยจากเจ้าหนี้</p>
        </div>
      </section>

      <!-- 7 Platform Guardrails Matrix -->
      <section class="card">
        <div class="section-head">
          <div>
            <h2>เกราะป้องกันความเสี่ยงของแพลตฟอร์ม (7 Dimensions)</h2>
            <p>ฝังอยู่ในสถาปัตยกรรมและการออกแบบ UX เพื่อความโปร่งใสและถูกกฎหมาย</p>
          </div>
          <span class="badge badge-dark">OIC &amp; PDPA Ready</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>มิติความเสี่ยง</th><th>ความเสี่ยงที่อาจเกิดขึ้น</th><th>เกราะป้องกันที่ฝังในระบบ</th></tr>
            </thead>
            <tbody>
              ${GUARDRAILS_MATRIX.map((g) => `
                <tr>
                  <td><strong>${esc(g.dim)}</strong></td>
                  <td style="color:var(--ink-secondary)">${esc(g.risk)}</td>
                  <td style="color:var(--forest-900);font-weight:500">${esc(g.shield)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Technical Architecture -->
      <section class="card">
        <div class="section-head">
          <div>
            <h2>Technical Stack &amp; Architecture</h2>
            <p>โครงสร้างระบบสำหรับการขยายจาก Demo ไปสู่ Production</p>
          </div>
        </div>
        <div class="grid-3">
          ${TECH_STACK.map((s) => `
            <div class="card-subtle">
              <span class="eyebrow">${esc(s.layer)}</span>
              <div style="font-weight:700;margin:5px 0 3px;font-size:14px">${esc(s.tech)}</div>
              <div style="font-size:12.2px;color:var(--ink-secondary)">${esc(s.note)}</div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

/* ---------- Main Render & Event Binding ---------- */
function render() {
  const container = document.getElementById('viewContainer');
  if (state.view === 'dashboard') container.innerHTML = renderDashboard();
  else if (state.view === 'verify') container.innerHTML = renderVerify();
  else if (state.view === 'payments') container.innerHTML = renderPayments();
  else if (state.view === 'bundle') container.innerHTML = renderBundle();
  else if (state.view === 'pet') container.innerHTML = renderPet();
  else if (state.view === 'tax') container.innerHTML = renderTax();
  else if (state.view === 'guardrails') container.innerHTML = renderGuardrails();
  bindViewEvents();
}

function openPolicyDialog(id) {
  const p = currentPersona();
  const pol = p.policies.find((d) => d.id === id);
  if (!pol) return;
  document.getElementById('policyDialogEyebrow').textContent = `${pol.id} • ${pol.category}`;
  document.getElementById('policyDialogTitle').textContent = pol.title;
  document.getElementById('policyDialogBody').innerHTML = `
    <div class="stack-md">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <span class="badge ${pol.status === 'Active' ? 'badge-success' : 'badge-warn'}">${esc(pol.status)}</span>
        <span class="badge ${pol.deductibleTax ? 'badge-success' : 'badge-danger'}">${pol.deductibleTax ? 'ลดหย่อนภาษีได้' : 'ลดหย่อนภาษีไม่ได้'}</span>
        <span class="badge ${pol.beneficiarySpecific ? 'badge-info' : 'badge-warn'}">${pol.beneficiarySpecific ? 'ระบุชื่อ ม.897 ✓' : 'ควรระบุชื่อผู้รับผลประโยชน์'}</span>
      </div>
      <div class="grid-2">
        <div class="card-subtle"><small style="color:var(--ink-muted)">วงเงินคุ้มครอง</small><strong class="tabular" style="display:block;font-size:19px">${thb(pol.coverage)}</strong></div>
        <div class="card-subtle"><small style="color:var(--ink-muted)">เบี้ยประกันต่อปี</small><strong class="tabular" style="display:block;font-size:19px">${thb(pol.premiumYear)}</strong></div>
      </div>
      <div class="card-subtle stack-sm" style="font-size:13px">
        <div><strong>ผู้ออกกรมธรรม์:</strong> ${esc(pol.insurer)}</div>
        <div><strong>ระยะคุ้มครอง:</strong> ${esc(pol.effective)} – ${esc(pol.expiry)}</div>
        <div><strong>ผู้รับผลประโยชน์:</strong> ${esc(pol.beneficiary)}</div>
        <div><strong>รายละเอียด / Sub-limit:</strong> ${esc(pol.subLimit)}</div>
        <div><strong>Co-pay / Deductible:</strong> ${esc(pol.copay)}</div>
        <div><strong>ระยะรอคอย:</strong> ${esc(pol.waiting)}</div>
      </div>
      <div class="${pol.deductibleTax ? 'callout-info' : 'callout-danger'}">
        <strong>สิทธิ์ภาษี:</strong> ${esc(pol.taxNote)}
      </div>
    </div>`;
  document.getElementById('policyDialog').showModal();
}

function openCertDialog() {
  const p = currentPersona();
  const t = computeTaxBreakdown(state.taxInputs);
  document.getElementById('certDialogBody').innerHTML = `
    <div class="cert-sheet">
      <div class="cert-top">
        <div>
          <div style="font-family:var(--font-serif);font-size:24px;font-weight:600;color:var(--forest-900)">InsureSmart E-Tax Summary</div>
          <div style="font-size:12px;color:var(--ink-muted)">เอกสารสรุปจำลองเพื่อประกอบการยื่นภาษีเงินได้บุคคลธรรมดา (ภ.ง.ด. 90/91)</div>
        </div>
        <span class="badge badge-gold">ปีภาษี 2569</span>
      </div>
      <div class="cert-grid">
        <div><span>ผู้มีเงินได้</span><strong>${esc(p.holderName)}</strong></div>
        <div><span>สถานะการนำส่งข้อมูลสรรพากร</span><strong style="color:var(--ok)">Electronic Consent เปิดใช้งาน</strong></div>
        <div><span>ประกันชีวิต + สุขภาพตนเอง (≤ 100,000)</span><strong class="tabular">${thb(t.lifeAndHealthTotal)}</strong></div>
        <div><span>ประกันสุขภาพบิดามารดา (≤ 15,000)</span><strong class="tabular">${thb(t.parentsUsed)}</strong></div>
        <div><span>ประกันชีวิตคู่สมรสไม่มีรายได้ (≤ 10,000)</span><strong class="tabular">${thb(t.spouseUsed)}</strong></div>
        <div><span>ประกันบำนาญ (รวมเกษียณ ≤ 500,000)</span><strong class="tabular">${thb(t.annuityUsed)}</strong></div>
        <div><span>ประกันบุตร &amp; สัตว์เลี้ยง</span><strong style="color:var(--danger)">0 บาท (ไม่นำมาคำนวณ)</strong></div>
        <div><span>รวมลดหย่อนหมวดประกันทั้งหมด</span><strong class="tabular" style="font-size:17px;color:var(--forest-900)">${thb(t.totalDeduction)}</strong></div>
      </div>
      <div style="margin-top:18px;padding-top:12px;border-top:1px dashed var(--line-strong);font-size:11.5px;color:var(--ink-muted)">
        หมายเหตุ: เอกสารนี้เป็นตัวอย่างจำลองจากระบบ Demo การยื่นภาษีจริงต้องใช้หนังสือรับรองการชำระเบี้ยที่ออกโดยบริษัทประกันภัยโดยตรง
      </div>
    </div>`;
  document.getElementById('certDialog').showModal();
}

function openPrivacyDialog() {
  document.getElementById('privacyDialogBody').innerHTML = `
    <div class="stack-sm">
      ${[
        ['twoFA', 'ยืนยันตัวตนแบบ 2 ขั้นตอน (2FA)', 'ป้องกันการเข้าถึงข้อมูลกรมธรรม์และเลขประจำตัวโดยไม่ได้รับอนุญาต'],
        ['eTaxConsent', 'ความยินยอมส่งข้อมูลลดหย่อนให้กรมสรรพากร', 'อนุญาตให้บริษัทประกันส่งยอดเบี้ยสุขภาพ/ชีวิตแบบอิเล็กทรอนิกส์'],
        ['partnerApiConsent', 'ความยินยอมดึงสถานะกรมธรรม์ผ่าน API', 'ใช้เฉพาะฟีเจอร์ Integrity Check และ Smart Dashboard'],
        ['marketingConsent', 'รับข้อเสนอส่วนลดแพ็กเกจคู่และประกันสัตว์เลี้ยง', 'ไม่บังคับ สามารถถอนความยินยอมได้ตลอดเวลา']
      ].map(([key, title, desc]) => `
        <div class="switch-row">
          <div><strong>${title}</strong><small>${desc}</small></div>
          <label class="toggle">
            <input type="checkbox" data-priv="${key}" ${state.privacy[key] ? 'checked' : ''} />
            <span class="toggle-track"></span>
          </label>
        </div>
      `).join('')}
    </div>`;
  document.querySelectorAll('[data-priv]').forEach((el) => {
    el.addEventListener('change', (e) => {
      state.privacy[e.target.dataset.priv] = e.target.checked;
      toast('อัปเดตการตั้งค่าความเป็นส่วนตัวแล้ว');
    });
  });
  document.getElementById('privacyDialog').showModal();
}

function bindViewEvents() {
  document.querySelectorAll('[data-nav]').forEach((btn) =>
    btn.addEventListener('click', () => setView(btn.dataset.nav))
  );

  // Dashboard
  document.querySelectorAll('[data-filter]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.policyFilter = btn.dataset.filter;
      render();
    })
  );
  document.querySelectorAll('[data-policy-id]').forEach((btn) =>
    btn.addEventListener('click', () => openPolicyDialog(btn.dataset.policyId))
  );

  // Verify
  const verifyForm = document.getElementById('verifyForm');
  if (verifyForm) {
    verifyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      state.verifyQuery = document.getElementById('verifyInput').value;
      state.verifyResult = lookupPolicy(state.verifyQuery);
      render();
    });
  }
  document.querySelectorAll('[data-sample]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.verifyQuery = btn.dataset.sample;
      state.verifyResult = lookupPolicy(btn.dataset.sample);
      render();
    })
  );

  // Payments & Maturity (smooth drag without destroying range focus)
  const matIds = { matPremium: 'annualPremium', matPayYears: 'payYears', matCoverYears: 'coverYears', matRate: 'returnRate' };
  Object.entries(matIds).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el) {
      el.addEventListener('change', () => {
        state.maturity[key] = Number(el.value);
        if (state.maturity.coverYears < state.maturity.payYears) {
          state.maturity.coverYears = state.maturity.payYears;
        }
        render();
      });
      el.addEventListener('input', () => {
        const strong = el.closest('.slider-field')?.querySelector('.slider-head strong');
        if (!strong) return;
        const v = Number(el.value);
        if (key === 'annualPremium') strong.textContent = thb(v);
        else if (key === 'returnRate') strong.textContent = `${v.toFixed(1)}% / ปี`;
        else strong.textContent = `${v} ปี`;
      });
    }
  });
  document.querySelectorAll('[data-toggle-inst]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.toggleInst);
      const inst = currentPersona().installments[idx];
      inst.status = inst.status === 'paid' ? 'pending' : 'paid';
      toast(`${inst.title}: ${inst.status === 'paid' ? 'บันทึกชำระแล้ว' : 'เปลี่ยนเป็นรอชำระ'}`);
      render();
    })
  );

  // Bundle
  document.querySelectorAll('[data-bundle]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.bundleId = btn.dataset.bundle;
      const cfg = BUNDLE_CONFIGS[state.bundleId];
      state.bundlePremiumA = cfg.separateA.premium;
      state.bundlePremiumB = cfg.separateB.premium;
      render();
    })
  );
  const bunA = document.getElementById('bunA');
  const bunB = document.getElementById('bunB');
  if (bunA) {
    bunA.addEventListener('input', () => {
      const strong = bunA.closest('.slider-field')?.querySelector('.slider-head strong');
      if (strong) strong.textContent = `${thb(Number(bunA.value))}/ปี`;
    });
    bunA.addEventListener('change', () => { state.bundlePremiumA = Number(bunA.value); render(); });
  }
  if (bunB) {
    bunB.addEventListener('input', () => {
      const strong = bunB.closest('.slider-field')?.querySelector('.slider-head strong');
      if (strong) strong.textContent = `${thb(Number(bunB.value))}/ปี`;
    });
    bunB.addEventListener('change', () => { state.bundlePremiumB = Number(bunB.value); render(); });
  }
  const bundleTermsBtn = document.getElementById('bundleTermsBtn');
  if (bundleTermsBtn) bundleTermsBtn.addEventListener('click', () => document.getElementById('termsDialog').showModal());
  const addBundleDemoBtn = document.getElementById('addBundleDemoBtn');
  if (addBundleDemoBtn) {
    addBundleDemoBtn.addEventListener('click', () => {
      const cfg = BUNDLE_CONFIGS[state.bundleId];
      const sepRaw = state.bundlePremiumA + state.bundlePremiumB;
      const bunPrice = sepRaw - Math.round(sepRaw * (cfg.discountPct / 100));
      currentPersona().policies.unshift({
        id: `TVI-FM-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        title: `InsureSmart Bundle (${cfg.label})`,
        insurer: 'ไทยวิวัฒน์ & พาร์ทเนอร์ (Demo)',
        category: 'แพ็กเกจคู่',
        typeGroup: 'bundle',
        status: 'Active',
        coverage: 4500000,
        premiumYear: bunPrice,
        installment: `รายปี ${bunPrice.toLocaleString('th-TH')} บ. (ลด ${cfg.discountPct}%)`,
        effective: '22 ธ.ค. 2569',
        expiry: '21 ธ.ค. 2570',
        beneficiary: 'ระบุชื่อเฉพาะเจาะจงรายบุคคล',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: cfg.taxAdvice,
        paidTotal: bunPrice,
        freeLookChannel: 'online',
        deliveredDate: '2026-12-22',
        subLimit: 'คุ้มครองทั้งคู่ • มีเงื่อนไข Decoupling ชัดเจน',
        copay: 'ตามแผนย่อยของสมาชิก',
        waiting: 'เจ็บป่วย 30 วัน / โรคเฉพาะ 120 วัน'
      });
      toast(`เพิ่มแพ็กเกจคู่ (${cfg.label}) ลงใน Dashboard แล้ว`);
    });
  }

  // Pet
  document.querySelectorAll('[data-pet-id]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.activePetId = btn.dataset.petId;
      render();
    })
  );
  const openAddPetBtn = document.getElementById('openAddPetBtn');
  if (openAddPetBtn) openAddPetBtn.addEventListener('click', () => document.getElementById('addPetDialog').showModal());
  const pet = state.pets.find((x) => x.id === state.activePetId);
  const chipT = document.getElementById('petChipToggle');
  const vacT = document.getElementById('petVacToggle');
  const phoT = document.getElementById('petPhotoToggle');
  if (chipT && pet) chipT.addEventListener('change', () => { pet.microchip = chipT.checked ? `900-182-004-${Math.floor(100000 + Math.random() * 899999)}` : ''; render(); });
  if (vacT && pet) vacT.addEventListener('change', () => { pet.vaccineReady = vacT.checked; render(); });
  if (phoT && pet) phoT.addEventListener('change', () => { pet.photoReady = phoT.checked; render(); });
  document.querySelectorAll('[data-buy-pet-plan]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const plan = PET_PLANS.find((pl) => pl.id === btn.dataset.buyPetPlan);
      if (!plan || !pet) return;
      currentPersona().policies.unshift({
        id: `TVI-PT-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        title: `Pet ${plan.name} — ${pet.name}`,
        insurer: 'ไทยวิวัฒน์ ประกันภัย (Partner Demo)',
        category: 'สัตว์เลี้ยง',
        typeGroup: 'pet',
        status: 'Waiting Period',
        coverage: plan.coverage,
        premiumYear: plan.priceYear,
        installment: `รายปี ${plan.priceYear.toLocaleString('th-TH')} บ.`,
        effective: '22 ธ.ค. 2569',
        expiry: '21 ธ.ค. 2570',
        beneficiary: `${currentPersona().holderName} (เจ้าของ)`,
        beneficiarySpecific: true,
        deductibleTax: false,
        taxNote: 'ประกันวินาศภัย • ลดหย่อนภาษีไม่ได้ (0 บ.)',
        paidTotal: plan.priceYear,
        freeLookChannel: 'online',
        deliveredDate: '2026-12-22',
        subLimit: `วงเงินรวม ${thb(plan.coverage)}/ปี • ยืนยันตัวตน ${pet.microchip ? 'ไมโครชิปแล้ว' : 'ยังไม่ครบ'}`,
        copay: plan.id === 'royal' ? 'ไม่มี Co-pay (หากยืนยันไมโครชิป)' : 'Co-pay 10–15% กรณีเจ็บป่วย',
        waiting: 'อุบัติเหตุ 15 วัน • เจ็บป่วย 60 วัน • โรคเฉพาะ 120 วัน'
      });
      toast(`เพิ่ม ${plan.name} ของ ${pet.name} ลง Dashboard แล้ว (ลดหย่อนภาษี 0 บ.)`);
    })
  );

  // Tax & Legal
  const txMap = {
    txIncome: 'annualIncome',
    txOtherRet: 'otherRetirement',
    txLife: 'life',
    txHealth: 'health',
    txParents: 'parentsHealth',
    txSpouse: 'spouseLife',
    txAnnuity: 'annuity'
  };
  Object.entries(txMap).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el) el.addEventListener('change', () => { state.taxInputs[key] = Number(el.value) || 0; render(); });
  });
  const txNonDed = document.getElementById('txNonDed');
  if (txNonDed) txNonDed.addEventListener('change', () => { state.taxInputs.childIns = Number(txNonDed.value) || 0; state.taxInputs.petIns = 0; render(); });
  const txParentsOk = document.getElementById('txParentsOk');
  if (txParentsOk) txParentsOk.addEventListener('change', () => { state.taxInputs.parentsEligible = txParentsOk.checked; render(); });
  const txSpouseOk = document.getElementById('txSpouseOk');
  if (txSpouseOk) txSpouseOk.addEventListener('change', () => { state.taxInputs.spouseEligible = txSpouseOk.checked; render(); });
  const openCertBtn = document.getElementById('openCertBtn');
  if (openCertBtn) openCertBtn.addEventListener('click', openCertDialog);

  document.querySelectorAll('[data-s897]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.sec897.named = btn.dataset.s897 === 'named';
      render();
    })
  );
  const flChannel = document.getElementById('flChannel');
  const flDate = document.getElementById('flDate');
  const flClaimed = document.getElementById('flClaimed');
  if (flChannel) flChannel.addEventListener('change', () => { state.freeLook.channel = flChannel.value; render(); });
  if (flDate) flDate.addEventListener('change', () => { state.freeLook.deliveredDate = flDate.value; render(); });
  if (flClaimed) flClaimed.addEventListener('change', () => { state.freeLook.hasClaimed = flClaimed.checked; render(); });
}

/* ---------- Global Bootstrap ---------- */
function init() {
  // Nav bindings
  document.querySelectorAll('.nav-item, .m-nav-item').forEach((btn) =>
    btn.addEventListener('click', () => setView(btn.dataset.view))
  );

  // Persona switch
  document.querySelectorAll('.persona-pill').forEach((btn) =>
    btn.addEventListener('click', () => setPersona(btn.dataset.persona))
  );

  // Header & Sidebar dialogs
  document.getElementById('openTermsBtn').addEventListener('click', () =>
    document.getElementById('termsDialog').showModal()
  );
  document.getElementById('securityChip').addEventListener('click', openPrivacyDialog);
  document.getElementById('printCertBtn').addEventListener('click', () => window.print());

  // Add Pet Form
  document.getElementById('addPetForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newPet = {
      id: `pet-${Date.now()}`,
      name: String(fd.get('name') || 'สัตว์เลี้ยงใหม่').trim(),
      species: String(fd.get('species')),
      breed: String(fd.get('breed') || 'ผสม').trim(),
      age: Number(fd.get('age')) || 1,
      microchip: String(fd.get('microchip') || '').trim(),
      vaccineReady: false,
      photoReady: false,
      color: '#B89352'
    };
    state.pets.push(newPet);
    state.activePetId = newPet.id;
    e.target.reset();
    document.getElementById('addPetDialog').close();
    toast(`เพิ่มโปรไฟล์ "${newPet.name}" เรียบร้อยแล้ว`);
    render();
  });

  // Dialog close buttons & light dismiss (backdrop click)
  document.querySelectorAll('[data-close-dialog]').forEach((btn) =>
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeDialog).close())
  );
  document.querySelectorAll('dialog.modal').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  render();
}

init();
