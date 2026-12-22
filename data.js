/* ==========================================================================
   InsureSmart — Domain Data, Personas, Tax Rules & Guardrails
   Grounded 100% in function.md + Thai Revenue Code & OIC guidelines
   ========================================================================== */

export const VIEW_META = {
  dashboard: {
    title: 'ภาพรวมกรมธรรม์',
    subtitle: 'จัดการความคุ้มครอง แพ็กเกจคู่ ประกันสัตว์เลี้ยง และสิทธิ์ทางกฎหมายในมุมมองเดียว'
  },
  verify: {
    title: 'ตรวจสอบความถูกต้อง & เทียบแผน',
    subtitle: 'Integrity Check ผ่าน API จำลอง พร้อมเทียบกับแผนมาตรฐาน คปภ.'
  },
  payments: {
    title: 'ผ่อนชำระ & จุดคุ้มทุน',
    subtitle: 'ติดตามตารางจ่ายเบี้ย ตรวจความเหมาะสมต่อรายได้ และจำลองผลตอบแทนครบสัญญา'
  },
  bundle: {
    title: 'แพ็กเกจประกันคู่ & ครอบครัว',
    subtitle: 'ลดค่าเบี้ยประกันรวมได้จริง พร้อม Tax Optimization ตามกฎหมายสรรพากร'
  },
  pet: {
    title: 'ประกันสัตว์เลี้ยง (Pet Parents)',
    subtitle: 'ทางเข้าสู่การบริหารความเสี่ยงสำหรับ First Jobber และคนรักสัตว์เลี้ยง'
  },
  tax: {
    title: 'ภาษี & กฎหมายที่ควรรู้',
    subtitle: 'คำนวณเพดานลดหย่อนจริง, Free-look Period และ ป.พ.พ. มาตรา 897'
  },
  guardrails: {
    title: 'อินไซต์ช่วงวัย & เกราะป้องกัน',
    subtitle: 'วิเคราะห์ปัญหา First Jobber และ Platform Guardrails ครบ 7 มิติ'
  }
};

export const PERSONAS = {
  firstjobber: {
    id: 'firstjobber',
    label: 'First Jobber',
    holderName: 'ธนัท วัฒนากูล',
    age: 24,
    role: 'UX Designer • โสด • เลี้ยงแมว 1 ตัว',
    monthlyIncome: 28000,
    annualIncome: 336000,
    recommendedMaxRatio: 10,
    taxDefaults: {
      life: 12000,
      health: 9600,
      parentsHealth: 0,
      parentsEligible: false,
      spouseLife: 0,
      spouseEligible: false,
      annuity: 0,
      otherRetirement: 0,
      childIns: 0,
      petIns: 4800
    },
    policies: [
      {
        id: 'TVI-HL-2026-10214',
        title: 'Health Flex Starter',
        insurer: 'ไทยวิวัฒน์ ประกันภัย (Partner Demo)',
        category: 'สุขภาพ',
        typeGroup: 'life',
        status: 'Active',
        coverage: 1500000,
        premiumYear: 9600,
        installment: 'รายเดือน 800 บ.',
        effective: '15 ม.ค. 2569',
        expiry: '14 ม.ค. 2570',
        beneficiary: 'นางสมศรี วัฒนากูล (มารดา)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนได้กลุ่มสุขภาพ (สูงสุด 25,000 บ.)',
        paidTotal: 19200,
        freeLookChannel: 'online',
        deliveredDate: '2026-12-12',
        subLimit: 'ค่าห้อง 3,000 บ./คืน • OPD 1,500 บ./ครั้ง',
        copay: 'ไม่มี Co-pay (เครือข่าย รพ.)',
        waiting: 'เจ็บป่วย 30 วัน / โรคเฉพาะ 120 วัน'
      },
      {
        id: 'TVI-PA-2026-30811',
        title: 'Term Life Shield 10/10',
        insurer: 'พาร์ทเนอร์ประกันชีวิต (Demo)',
        category: 'ชีวิต',
        typeGroup: 'life',
        status: 'Active',
        coverage: 1000000,
        premiumYear: 12000,
        installment: 'รายปี 12,000 บ.',
        effective: '01 ก.พ. 2569',
        expiry: '31 ม.ค. 2579',
        beneficiary: 'นางสมศรี วัฒนากูล (มารดา)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนได้กลุ่มชีวิตทั่วไป (คุ้มครอง 10 ปี)',
        paidTotal: 24000,
        freeLookChannel: 'agent',
        deliveredDate: '2026-02-05',
        subLimit: 'คุ้มครองชีวิตและทุพพลภาพถาวรสิ้นเชิง',
        copay: 'ไม่มี',
        waiting: 'คุ้มครองทันทีหลังอนุมัติ'
      },
      {
        id: 'TVI-PT-2026-04412',
        title: 'Pet Signature Plus — น้องโมจิ',
        insurer: 'ไทยวิวัฒน์ ประกันภัย (Partner Demo)',
        category: 'สัตว์เลี้ยง',
        typeGroup: 'pet',
        status: 'Waiting Period',
        coverage: 120000,
        premiumYear: 4800,
        installment: 'รายเดือน 400 บ.',
        effective: '10 ธ.ค. 2569',
        expiry: '09 ธ.ค. 2570',
        beneficiary: 'ธนัท วัฒนากูล (เจ้าของ)',
        beneficiarySpecific: true,
        deductibleTax: false,
        taxNote: 'ประกันวินาศภัย • ลดหย่อนภาษีไม่ได้ (0 บ.)',
        paidTotal: 4800,
        freeLookChannel: 'online',
        deliveredDate: '2026-12-10',
        subLimit: 'ผ่าตัด 40,000 บ./ครั้ง • ความรับผิดภายนอก 50,000 บ.',
        copay: 'Co-pay 10% กรณีเจ็บป่วย',
        waiting: 'อุบัติเหตุ 15 วัน • เจ็บป่วย 60 วัน'
      }
    ],
    installments: [
      { title: 'Health Flex Starter', due: '28 ธ.ค. 2569', amount: 800, status: 'pending' },
      { title: 'Pet Signature Plus (โมจิ)', due: '10 ม.ค. 2570', amount: 400, status: 'upcoming' },
      { title: 'Term Life Shield 10/10', due: '01 ก.พ. 2570', amount: 12000, status: 'upcoming' },
      { title: 'Health Flex Starter (งวดก่อน)', due: '28 พ.ย. 2569', amount: 800, status: 'paid' }
    ]
  },

  family: {
    id: 'family',
    label: 'Family',
    holderName: 'ณัฐพล & ปวีณา ภัทรพงศ์',
    age: 34,
    role: 'Product Lead • สมรส • บุตร 1 + บิดามารดา + สุนัข',
    monthlyIncome: 75000,
    annualIncome: 900000,
    recommendedMaxRatio: 15,
    taxDefaults: {
      life: 55000,
      health: 24000,
      parentsHealth: 15000,
      parentsEligible: true,
      spouseLife: 10000,
      spouseEligible: true,
      annuity: 36000,
      otherRetirement: 60000,
      childIns: 18500,
      petIns: 6200
    },
    policies: [
      {
        id: 'TVI-LF-2026-08421',
        title: 'Premier Whole Life 99/20',
        insurer: 'พาร์ทเนอร์ประกันชีวิต (Demo)',
        category: 'ชีวิต',
        typeGroup: 'life',
        status: 'Active',
        coverage: 5000000,
        premiumYear: 55000,
        installment: 'รายไตรมาส 13,750 บ.',
        effective: '12 มี.ค. 2567',
        expiry: '11 มี.ค. 2632',
        beneficiary: 'นางปวีณา ภัทรพงศ์ (คู่สมรส 60%), ด.ช.ปภังกร (40%)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนได้กลุ่มชีวิตทั่วไป (คุ้มครอง ≥ 10 ปี)',
        paidTotal: 165000,
        freeLookChannel: 'agent',
        deliveredDate: '2024-03-18',
        subLimit: 'มรดกคุ้มครองรายได้หลัก • ป้องกันเจ้าหนี้ตาม ม.897',
        copay: 'ไม่มี',
        waiting: 'คุ้มครองทันทีหลังอนุมัติ'
      },
      {
        id: 'TVI-FM-2026-01904',
        title: 'Family Care Bundle (ผู้ปกครอง–บุตร)',
        insurer: 'ไทยวิวัฒน์ & พาร์ทเนอร์ (Demo)',
        category: 'แพ็กเกจคู่',
        typeGroup: 'bundle',
        status: 'Active',
        coverage: 6000000,
        premiumYear: 42500,
        installment: 'รายปี 42,500 บ. (ประหยัด 6,300 บ.)',
        effective: '01 มิ.ย. 2569',
        expiry: '31 พ.ค. 2570',
        beneficiary: 'ระบุเฉพาะเจาะจงรายบุคคลในสัญญาแนบท้าย',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนได้เฉพาะส่วนผู้ปกครอง 24,000 บ. • ส่วนบุตร 18,500 บ. ลดไม่ได้',
        paidTotal: 42500,
        freeLookChannel: 'online',
        deliveredDate: '2026-12-14',
        subLimit: 'ผู้ปกครอง IPD 4M • บุตร IPD 2M • แยกกรมธรรม์เมื่ออายุ 20',
        copay: 'Deductible 10,000 บ. เฉพาะแผนเด็ก',
        waiting: 'เจ็บป่วย 30 วัน • โรคเฉพาะ 120 วัน'
      },
      {
        id: 'TVI-PR-2026-05290',
        title: 'Senior Health Shield (มารดา)',
        insurer: 'พาร์ทเนอร์ประกันภัย (Demo)',
        category: 'สุขภาพบิดามารดา',
        typeGroup: 'bundle',
        status: 'Active',
        coverage: 1000000,
        premiumYear: 15000,
        installment: 'รายปี 15,000 บ.',
        effective: '10 ก.ค. 2569',
        expiry: '09 ก.ค. 2570',
        beneficiary: 'นางมาลี ภัทรพงศ์ (มารดา)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนสุขภาพบิดามารดาได้ 15,000 บ. (รายได้ ≤ 30,000/ปี)',
        paidTotal: 15000,
        freeLookChannel: 'telesales',
        deliveredDate: '2026-12-05',
        subLimit: 'IPD 1,000,000 บ./ปี • อุบัติเหตุฉุกเฉิน 24 ชม.',
        copay: 'Co-pay 15% นอกเครือข่าย',
        waiting: 'โรคเรื้อรังเดิมไม่คุ้มครอง / รอคอย 120 วัน'
      },
      {
        id: 'TVI-AN-2026-07718',
        title: 'Annuity Legacy 85/60',
        insurer: 'พาร์ทเนอร์ประกันชีวิต (Demo)',
        category: 'บำนาญ',
        typeGroup: 'annuity',
        status: 'Active',
        coverage: 1800000,
        premiumYear: 36000,
        installment: 'รายเดือน 3,000 บ.',
        effective: '01 ม.ค. 2569',
        expiry: '31 ธ.ค. 2594',
        beneficiary: 'ทายาททั้งหลาย (แนะนำเปลี่ยนเป็นระบุชื่อ)',
        beneficiarySpecific: false,
        deductibleTax: true,
        taxNote: 'ลดหย่อนบำนาญ (≤ 15% ของรายได้ & รวมเกษียณ ≤ 500,000 บ.)',
        paidTotal: 72000,
        freeLookChannel: 'agent',
        deliveredDate: '2026-01-05',
        subLimit: 'รับเงินบำนาญปีละ 12% ของทุนตั้งแต่อายุ 60–85 ปี',
        copay: 'ไม่มี',
        waiting: 'ไม่มี'
      },
      {
        id: 'TVI-PT-2026-04412',
        title: 'Pet Royal Shield — น้องโคบี้',
        insurer: 'ไทยวิวัฒน์ ประกันภัย (Partner Demo)',
        category: 'สัตว์เลี้ยง',
        typeGroup: 'pet',
        status: 'Active',
        coverage: 200000,
        premiumYear: 6200,
        installment: 'รายปี 6,200 บ.',
        effective: '01 ส.ค. 2569',
        expiry: '31 ก.ค. 2570',
        beneficiary: 'ณัฐพล ภัทรพงศ์ (เจ้าของ)',
        beneficiarySpecific: true,
        deductibleTax: false,
        taxNote: 'ประกันวินาศภัย • ลดหย่อนภาษีไม่ได้ (0 บ.)',
        paidTotal: 6200,
        freeLookChannel: 'online',
        deliveredDate: '2026-08-03',
        subLimit: 'ค่ารักษา 200,000 บ./ปี • ความรับผิดภายนอก 100,000 บ.',
        copay: 'ไม่มี Co-pay (ยืนยันไมโครชิปแล้ว)',
        waiting: 'ผ่านระยะรอคอยแล้ว'
      }
    ],
    installments: [
      { title: 'Annuity Legacy 85/60', due: '01 ม.ค. 2570', amount: 3000, status: 'pending' },
      { title: 'Premier Whole Life 99/20 (Q1)', due: '12 มี.ค. 2570', amount: 13750, status: 'upcoming' },
      { title: 'Family Care Bundle', due: '01 มิ.ย. 2570', amount: 42500, status: 'upcoming' },
      { title: 'Pet Royal Shield (โคบี้)', due: '01 ส.ค. 2569', amount: 6200, status: 'paid' }
    ]
  },

  retirement: {
    id: 'retirement',
    label: 'Retirement',
    holderName: 'สุรศักดิ์ เกียรติสกุล',
    age: 52,
    role: 'Managing Director • วางแผนเกษียณและส่งต่อมรดก',
    monthlyIncome: 130000,
    annualIncome: 1560000,
    recommendedMaxRatio: 20,
    taxDefaults: {
      life: 75000,
      health: 25000,
      parentsHealth: 15000,
      parentsEligible: true,
      spouseLife: 0,
      spouseEligible: false,
      annuity: 180000,
      otherRetirement: 220000,
      childIns: 0,
      petIns: 0
    },
    policies: [
      {
        id: 'TVI-AN-2026-99012',
        title: 'Heritage Annuity 90/55',
        insurer: 'พาร์ทเนอร์ประกันชีวิต (Demo)',
        category: 'บำนาญ',
        typeGroup: 'annuity',
        status: 'Active',
        coverage: 8000000,
        premiumYear: 180000,
        installment: 'รายปี 180,000 บ.',
        effective: '01 พ.ย. 2565',
        expiry: '31 ต.ค. 2607',
        beneficiary: 'บุตรทั้ง 2 คน (ระบุชื่อคนละ 50%)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนบำนาญ (รวม RMF/PVD 400,000 / 500,000 บ.)',
        paidTotal: 720000,
        freeLookChannel: 'agent',
        deliveredDate: '2022-11-08',
        subLimit: 'การันตีบำนาญตั้งแต่อายุ 55 ปี ต่อเนื่องถึงอายุ 90 ปี',
        copay: 'ไม่มี',
        waiting: 'ไม่มี'
      },
      {
        id: 'TVI-HL-2026-88120',
        title: 'Executive Elite Health 10M',
        insurer: 'ไทยวิวัฒน์ & พาร์ทเนอร์ (Demo)',
        category: 'สุขภาพ',
        typeGroup: 'life',
        status: 'Active',
        coverage: 10000000,
        premiumYear: 52000,
        installment: 'รายปี 52,000 บ.',
        effective: '01 ม.ค. 2569',
        expiry: '31 ธ.ค. 2569',
        beneficiary: 'นางรัชนี เกียรติสกุล (คู่สมรส)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนสุขภาพตนเองได้สูงสุด 25,000 บ. (รวมชีวิต ≤ 100,000)',
        paidTotal: 52000,
        freeLookChannel: 'agent',
        deliveredDate: '2026-01-03',
        subLimit: 'IPD เหมาจ่าย 10M • ครอบคลุมทั่วโลกยกเว้นสหรัฐฯ',
        copay: 'ไม่มี Co-pay',
        waiting: 'ผ่านระยะรอคอยแล้ว'
      },
      {
        id: 'TVI-LF-2026-54001',
        title: 'Estate Shield Whole Life',
        insurer: 'พาร์ทเนอร์ประกันชีวิต (Demo)',
        category: 'ชีวิต',
        typeGroup: 'life',
        status: 'Active',
        coverage: 12000000,
        premiumYear: 75000,
        installment: 'รายครึ่งปี 37,500 บ.',
        effective: '01 ก.ค. 2564',
        expiry: '30 มิ.ย. 2614',
        beneficiary: 'นางรัชนี เกียรติสกุล (คู่สมรส)',
        beneficiarySpecific: true,
        deductibleTax: true,
        taxNote: 'ลดหย่อนกลุ่มชีวิตทั่วไป (เต็มเพดานเมื่อรวมสุขภาพ)',
        paidTotal: 375000,
        freeLookChannel: 'agent',
        deliveredDate: '2021-07-08',
        subLimit: 'วางแผนมรดก • ระบุชื่อผู้รับผลประโยชน์เฉพาะเจาะจง',
        copay: 'ไม่มี',
        waiting: 'คุ้มครองเต็มรูปแบบ'
      }
    ],
    installments: [
      { title: 'Estate Shield Whole Life', due: '01 ม.ค. 2570', amount: 37500, status: 'pending' },
      { title: 'Executive Elite Health 10M', due: '01 ม.ค. 2570', amount: 52000, status: 'upcoming' },
      { title: 'Heritage Annuity 90/55', due: '01 พ.ย. 2569', amount: 180000, status: 'paid' }
    ]
  }
};

export const EXTRA_VERIFY_RECORDS = {
  'EXP-2023-00419': {
    id: 'EXP-2023-00419',
    title: 'Travel Flex Micro 7 Days',
    insurer: 'พาร์ทเนอร์ประกันภัย (Demo)',
    status: 'Expired',
    effective: '04 พ.ค. 2566',
    expiry: '11 พ.ค. 2566',
    coverage: 1000000,
    beneficiary: 'ระบุชื่อเฉพาะเจาะจง',
    taxNote: 'ไม่สามารถลดหย่อนภาษีได้ (ประกันเดินทาง)',
    integrity: 'เลขกรมธรรม์ถูกต้อง แต่สิ้นสุดความคุ้มครองแล้ว'
  }
};

export const BENCHMARK_COMPARISON = [
  { item: 'วงเงินรักษาผู้ป่วยใน (IPD)', userVal: '4,000,000 บ./ปี', stdVal: '1,000,000 บ./ปี', state: 'better' },
  { item: 'ค่าห้องพักผู้ป่วยต่อคืน', userVal: 'เหมาจ่ายตามจริง', stdVal: '3,000 บ./คืน', state: 'better' },
  { item: 'ความรับผิดส่วนแรก (Deductible)', userVal: '0 บ. (ผู้ปกครอง) / 10,000 บ. (บุตร)', stdVal: '0 บ. (เบี้ยสูงกว่า)', state: 'warn' },
  { item: 'ระยะรอคอยโรคทั่วไป', userVal: '30 วัน', stdVal: '30 วัน', state: 'match' },
  { item: 'ข้อยกเว้นโรคที่เป็นมาก่อน', userVal: 'ไม่คุ้มครอง (แจ้งชัด)', stdVal: 'ไม่คุ้มครอง', state: 'match' },
  { item: 'สิทธิ์ Free-look Period', userVal: '15 วัน (ออนไลน์) / 30 วัน (โทร)', stdVal: '15–30 วัน ตาม คปภ.', state: 'match' },
  { item: 'ระบุผู้รับผลประโยชน์ (ม.897)', userVal: 'ระบุชื่อเฉพาะเจาะจงแล้ว', stdVal: 'แนะนำให้ระบุชื่อทุกฉบับ', state: 'better' },
  { item: 'สิทธิ์ลดหย่อนภาษี', userVal: 'แยกชัด: ผู้ปกครองได้ / บุตรไม่ได้', stdVal: 'ตามเกณฑ์กรมสรรพากร', state: 'match' }
];

export const BUNDLE_CONFIGS = {
  parentChild: {
    id: 'parentChild',
    label: 'ผู้ปกครอง – บุตร',
    tagline: 'คุ้มครองทั้งบ้าน ลดเบี้ยจริง 14%',
    discountPct: 14,
    adminFeeSaved: 1200,
    separateA: { name: 'ผู้ปกครอง (สุขภาพ+ชีวิต)', premium: 29500, taxEligible: true, capNote: 'ลดหย่อนได้สูงสุด 100,000 บ. (ส่วนสุขภาพ ≤ 25,000)' },
    separateB: { name: 'บุตร (สุขภาพเด็ก)', premium: 21500, taxEligible: false, capNote: 'เบี้ยบุตรลดหย่อนไม่ได้ • ใช้ได้เฉพาะค่าลดหย่อนบุตร 30,000 / 60,000 บ.' },
    decoupling: [
      { stage: 'ระหว่างอายุ 0–19 ปี', detail: 'ถือกรมธรรม์ภายใต้แพ็กเกจครอบครัวเดียวกัน ผู้ปกครองเป็นผู้ชำระเบี้ยหลักและจัดการเคลมได้จาก Dashboard เดียว' },
      { stage: 'เมื่อบุตรอายุครบ 20 ปี', detail: 'สามารถแยก (Decouple) เป็นกรมธรรม์เดี่ยวของบุตรได้ทันที โดยไม่ต้องนับระยะรอคอยโรคทั่วไปใหม่ หากไม่มีการขาดชำระเบี้ย' },
      { stage: 'กรณีต้องการยกเลิกเฉพาะฝ่าย', detail: 'สามารถถอดความคุ้มครองของฝ่ายใดฝ่ายหนึ่งออกได้ ณ วันครบรอบปี โดยส่วนลดแพ็กเกจจะปรับกลับเป็นอัตราปกติสำหรับอีกฉบับ' }
    ],
    taxAdvice: 'ควรจัดสรรให้ผู้ปกครองที่ฐานภาษีสูงกว่าเป็นผู้ถือสิทธิ์ประกันสุขภาพตนเอง (≤ 25,000 บ.) และไม่นำเบี้ยบุตรไปกรอกลดหย่อน เพื่อลดความเสี่ยงถูกสรรพากรเรียกคืนภาษี'
  },
  couple: {
    id: 'couple',
    label: 'คู่สมรส',
    tagline: 'แชร์ความคุ้มครอง ลดเบี้ยจริง 12%',
    discountPct: 12,
    adminFeeSaved: 1000,
    separateA: { name: 'ผู้ถือกรมธรรม์หลัก', premium: 34000, taxEligible: true, capNote: 'ชีวิต+สุขภาพตนเอง ≤ 100,000 บ.' },
    separateB: { name: 'คู่สมรส (ไม่มีรายได้)', premium: 26000, taxEligible: true, capNote: 'ลดได้เฉพาะ "ประกันชีวิต" คู่สมรสไม่มีรายได้ ≤ 10,000 บ. (สุขภาพคู่สมรสลดไม่ได้)' },
    decoupling: [
      { stage: 'ระหว่างสมรส', detail: 'รับส่วนลดคู่สมรส 12% พร้อมแจ้งเตือนการระบุชื่อผู้รับผลประโยชน์เฉพาะเจาะจงเพื่อคุ้มครองตาม ป.พ.พ. ม.897' },
      { stage: 'กรณีคู่สมรสเริ่มมีรายได้', detail: 'ระบบ Tax Engine จะสลับให้คู่สมรสแยกยื่นสิทธิ์ประกันสุขภาพ 25,000 บ. ในชื่อของตัวเองโดยอัตโนมัติ' },
      { stage: 'กรณีสถานะสมรสเปลี่ยน (หย่า)', detail: 'แยกกรมธรรม์ได้โดยไม่เสียประวัติสุขภาพ และระบบจะเตือนให้ทบทวนชื่อผู้รับผลประโยชน์ทันที' }
    ],
    taxAdvice: 'หากคู่สมรสจดทะเบียนไม่มีรายได้ ให้แยกสัดส่วนเบี้ย "ประกันชีวิตคู่สมรส" อย่างน้อย 10,000 บ. เพื่อใช้สิทธิ์เต็มเพดาน ส่วน "ประกันสุขภาพคู่สมรส" ต้องระบุชัดเจนว่าใช้ลดหย่อนไม่ได้'
  },
  childParent: {
    id: 'childParent',
    label: 'บุตร – บิดามารดา',
    tagline: 'ดูแลพ่อแม่ + ประหยัดรวม 11%',
    discountPct: 11,
    adminFeeSaved: 900,
    separateA: { name: 'ตัวคุณ (สุขภาพ+ชีวิต)', premium: 26000, taxEligible: true, capNote: 'ชีวิต+สุขภาพตนเอง ≤ 100,000 บ.' },
    separateB: { name: 'บิดา/มารดา (รายได้ ≤ 30k/ปี)', premium: 18500, taxEligible: true, capNote: 'สุขภาพบิดามารดาลดได้ตามจริง ≤ 15,000 บ./คน (พี่น้องร่วมจ่ายต้องเฉลี่ย)' },
    decoupling: [
      { stage: 'ระหว่างดูแลร่วมกัน', detail: 'เหมาะกับ First Jobber และวัยทำงานที่เริ่มเป็นเสาหลักบ้าน จัดการเบี้ยและเอกสารรับรองภาษีให้พร้อมส่งสรรพากร' },
      { stage: 'กรณีพี่น้องช่วยจ่ายเบี้ย', detail: 'ระบบคำนวณสัดส่วนการหารสิทธิ์ลดหย่อนให้ถูกต้องตามกรมสรรพากร (เช่น 15,000 บ. ÷ 3 คน = คนละ 5,000 บ.)' },
      { stage: 'เมื่อบิดามารดามีรายได้เกิน 30,000 บ./ปี', detail: 'ระบบจะแจ้งเตือนให้ปิดสิทธิ์ลดหย่อนภาษีในปีภาษีนั้นอัตโนมัติ แต่ความคุ้มครองสุขภาพยังดำเนินต่อปกติ' }
    ],
    taxAdvice: 'สิทธิ์สุขภาพบิดามารดาใช้ได้เมื่อบิดามารดามีเงินได้พึงประเมินไม่เกิน 30,000 บ./ปีเท่านั้น และไม่รวมบิดามารดาบุญธรรม'
  }
};

export const INITIAL_PETS = [
  {
    id: 'pet-mochi',
    name: 'น้องโมจิ',
    species: 'แมว',
    breed: 'British Shorthair',
    age: 2,
    microchip: '900-182-004-882910',
    vaccineReady: true,
    photoReady: true,
    color: '#D6BC88'
  },
  {
    id: 'pet-coby',
    name: 'น้องโคบี้',
    species: 'สุนัข',
    breed: 'Golden Retriever',
    age: 3,
    microchip: '900-182-009-441023',
    vaccineReady: true,
    photoReady: false,
    color: '#1E4E41'
  }
];

export const PET_PLANS = [
  {
    id: 'essential',
    name: 'Essential Care',
    priceYear: 2900,
    coverage: 60000,
    subtitle: 'เหมาะกับ Pet Parent มือใหม่ / First Jobber',
    featured: false,
    features: [
      'อุบัติเหตุ 30,000 บ./ปี • เจ็บป่วย 30,000 บ./ปี',
      'ความรับผิดต่อบุคคลภายนอก 30,000 บ.',
      'ค่าชดเชยเมื่อเสียชีวิต 5,000 บ.',
      'Co-pay 15% กรณีเจ็บป่วย'
    ]
  },
  {
    id: 'signature',
    name: 'Signature Plus',
    priceYear: 4800,
    coverage: 120000,
    subtitle: 'ยอดนิยม • คุ้มค่าระหว่างเบี้ยและวงเงินผ่าตัด',
    featured: true,
    features: [
      'ค่ารักษาอุบัติเหตุ + เจ็บป่วย 120,000 บ./ปี',
      'วงเงินผ่าตัดสูงสุด 40,000 บ./ครั้ง',
      'ความรับผิดต่อบุคคลภายนอก 50,000 บ.',
      'แพ็กเสริมวัคซีน/ตรวจสุขภาพประจำปี 1,500 บ.',
      'Co-pay 10% เฉพาะเจ็บป่วย'
    ]
  },
  {
    id: 'royal',
    name: 'Royal Shield',
    priceYear: 6900,
    coverage: 200000,
    subtitle: 'ดูแลระดับพรีเมียมเหมือนสมาชิกครอบครัว',
    featured: false,
    features: [
      'ค่ารักษาเหมาจ่าย 200,000 บ./ปี',
      'ความรับผิดต่อบุคคลภายนอก 100,000 บ.',
      'ค่าฝากเลี้ยงกรณีเจ้าของแอดมิท 5,000 บ.',
      'ไม่มี Co-pay เมื่อยืนยันไมโครชิปครบถ้วน'
    ]
  }
];

export const TAX_RULES_TABLE = [
  { type: 'ประกันชีวิตทั่วไป', max: '100,000 บาท', note: 'คุ้มครอง 10 ปีขึ้นไป และทำกับบริษัทประกันในประเทศไทย', eligible: true },
  { type: 'ประกันสุขภาพตนเอง', max: '25,000 บาท', note: 'เมื่อรวมกับประกันชีวิตทั่วไปต้องไม่เกิน 100,000 บาท', eligible: true },
  { type: 'ประกันสุขภาพบิดามารดา', max: '15,000 บาท', note: 'บิดามารดาโดยสายเลือด (รวมของคู่สมรสกรณีไม่มีเงินได้) รายได้ ≤ 30,000 บ./ปี', eligible: true },
  { type: 'ประกันชีวิตคู่สมรสไม่มีรายได้', max: '10,000 บาท', note: 'จดทะเบียนสมรสตลอดปีภาษี (เฉพาะประกันชีวิต • สุขภาพคู่สมรสลดไม่ได้)', eligible: true },
  { type: 'ประกันบำนาญ', max: '200,000 บาท', note: 'ไม่เกิน 15% ของเงินได้ที่ต้องเสียภาษี และรวมกลุ่มเกษียณ ≤ 500,000 บาท', eligible: true },
  { type: 'ประกันชีวิต / สุขภาพบุตร', max: '0 บาท (ไม่ได้)', note: 'ใช้ได้เฉพาะค่าลดหย่อนบุตรตามกฎหมาย 30,000 / 60,000 บ.', eligible: false },
  { type: 'ประกันสัตว์เลี้ยง', max: '0 บาท (ไม่ได้)', note: 'จัดเป็นประกันวินาศภัย ปัจจุบันไม่มีสิทธิ์ลดหย่อนภาษี', eligible: false }
];

export const THAI_TAX_BRACKETS = [
  { upTo: 150000, rate: 0 },
  { upTo: 300000, rate: 0.05 },
  { upTo: 500000, rate: 0.10 },
  { upTo: 750000, rate: 0.15 },
  { upTo: 1000000, rate: 0.20 },
  { upTo: 2000000, rate: 0.25 },
  { upTo: 5000000, rate: 0.30 },
  { upTo: Infinity, rate: 0.35 }
];

export const GUARDRAILS_MATRIX = [
  { dim: 'กฎหมายและภาษี (Regulatory & Tax)', risk: 'เข้าใจผิดว่าแพ็กเกจคู่เพิ่มเพดานลดหย่อน หรือประกันบุตร/สัตว์เลี้ยงลดภาษีได้', shield: 'Tax Rule Engine ตรวจตามเกณฑ์สรรพากรล่าสุด ติดป้าย "ลดหย่อนได้ / ไม่ได้" และแยกคำว่าเบี้ยประกันออกจากดอกเบี้ย' },
  { dim: 'การขายและการเปรียบเทียบ (Transparency)', risk: 'ซ่อนข้อยกเว้น Co-pay หรือเทียบราคาแพ็กเกจคู่ไม่เป็นธรรม', shield: 'โชว์ตารางเทียบ Bundle vs. แยกซื้อด้วยตัวเลขสุทธิ พร้อมเปิดเผย Deductible, Sub-limit, Waiting Period ก่อนซื้อ' },
  { dim: 'การทุจริตและสวมสิทธิ์ (Anti-Fraud)', risk: 'ในประกันสัตว์เลี้ยงอาจสวมสิทธิ์เคลมหรือปกปิดโรคที่เป็นมาก่อน', shield: 'บังคับยืนยันตัวตนด้วย Microchip, รูปถ่าย และประวัติวัคซีนก่อนอนุมัติเคลม' },
  { dim: 'ภาระทางการเงิน (Affordability)', risk: 'First Jobber ซื้อเบี้ยเกินกำลังจนกรมธรรม์ขาดอายุ', shield: 'Affordability Check คำนวณสัดส่วนเบี้ยต่อรายได้ พร้อมแจ้งเตือนล่วงหน้าก่อนครบกำหนด' },
  { dim: 'การเปลี่ยนสถานะครอบครัว (Lifecycle Lock-in)', risk: 'แพ็กเกจคู่มีปัญหาเมื่อบุตรอายุครบ 20 หรือคู่สมรสแยกทาง', shield: 'แสดงเงื่อนไข Decoupling (แยก/โอนกรมธรรม์) ชัดเจนตั้งแต่วันแรกที่สมัคร' },
  { dim: 'ข้อมูลส่วนบุคคลและ PDPA (Privacy)', risk: 'ข้อมูลสุขภาพ เลขกรมธรรม์ และเอกสารภาษีรั่วไหล', shield: 'เข้ารหัสข้อมูล รองรับ 2FA ขอ Consent แยกตามวัตถุประสงค์ และบันทึก Audit Log' },
  { dim: 'ความรับผิดตามใบอนุญาต (Licensing)', risk: 'แพลตฟอร์มถูกมองว่าเป็นนายหน้าขายประกันโดยไม่มีใบอนุญาต', shield: 'ระบุชัดว่าเป็นเครื่องมือบริหารจัดการ/เปรียบเทียบ เชื่อมต่อเฉพาะบริษัท/นายหน้าที่มีใบอนุญาต คปภ.' }
];

export const TECH_STACK = [
  { layer: 'Frontend', tech: 'React.js / Next.js (Demo: Vanilla ES Modules)', note: 'รองรับ SEO ความเร็ว และ UX แสดงป้ายเตือนสิทธิ์ชัดเจน' },
  { layer: 'Backend', tech: 'Node.js (Express) / Python (FastAPI)', note: 'แยก Bundle Pricing & Tax Rule Engine เพื่ออัปเดตตามกฎหมายได้ทันที' },
  { layer: 'Database', tech: 'PostgreSQL / MongoDB', note: 'เก็บความสัมพันธ์แพ็กเกจคู่, Pet Profile และ Audit Log' },
  { layer: 'Authentication', tech: 'Firebase Auth / Auth0', note: 'รองรับ 2FA และจัดการ Consent ตาม PDPA' },
  { layer: 'Visualization', tech: 'Chart.js / Recharts (Demo: Inline SVG)', note: 'กราฟจุดคุ้มทุน เทียบ Bundle vs แยกซื้อ และเพดานภาษี' },
  { layer: 'Integration', tech: 'Insurance Partner API + OCR / Pet ID', note: 'ตรวจสถานะกรมธรรม์ ยืนยันไมโครชิป และดึงใบรับรองภาษี' }
];
