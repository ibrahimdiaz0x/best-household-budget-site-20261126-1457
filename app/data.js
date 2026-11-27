// Hearth & Ledger — the Marlowe household's seeded figures.
// One household, two adults (Maya & Dan), two kids (June, 9, and Leo, 6),
// living in Maplewood. Amounts are US dollars. November 2026 is the live
// month; October 2026 is kept so the month switcher has somewhere to go.

export const HOUSEHOLD = {
  name: 'The Marlowe household',
  place: 'Maplewood',
  members: [
    { name: 'Maya Marlowe', role: 'Freelance illustrator', income: 'variable' },
    { name: 'Dan Marlowe', role: 'High-school teacher', income: 'salary' },
    { name: 'June Marlowe', role: 'Age 9 — fourth grade', income: 'allowance' },
    { name: 'Leo Marlowe', role: 'Age 6 — first grade', income: 'allowance' },
  ],
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1e5c46', note: 'Mortgage, taxes & insurance' },
  { id: 'groceries', label: 'Groceries', color: '#d98e2b', note: 'Supermarket & market stall' },
  { id: 'utilities', label: 'Utilities', color: '#2f6f8f', note: 'Power, water, internet, phone' },
  { id: 'transport', label: 'Transport', color: '#7a5ea3', note: 'Fuel, bus passes & car care' },
  { id: 'dining', label: 'Dining out', color: '#b3402e', note: 'Restaurants, takeaway & coffee' },
  { id: 'kids', label: 'Kids & school', color: '#4a7d3a', note: 'School, clubs & clothes for June & Leo' },
  { id: 'health', label: 'Health', color: '#c25e7e', note: 'Pharmacy, dentist & doctor visits' },
  { id: 'fun', label: 'Fun & streaming', color: '#8a6d3b', note: 'Films, games & subscriptions' },
  { id: 'home', label: 'Home & garden', color: '#5b6b62', note: 'Repairs, tools & plants' },
  { id: 'other', label: 'Everything else', color: '#9a938a', note: 'Gifts, fees & one-offs' },
];

export const BUDGETS_NOV = {
  housing: 1850, groceries: 720, utilities: 310, transport: 380, dining: 240,
  kids: 420, health: 260, fun: 180, home: 200, other: 150,
};
export const BUDGETS_OCT = {
  housing: 1850, groceries: 700, utilities: 300, transport: 360, dining: 220,
  kids: 380, health: 240, fun: 180, home: 150, other: 150,
};

export const INCOME = {
  '2026-11': [
    { date: '2026-11-01', source: 'Dan — teaching salary', amount: 4850 },
    { date: '2026-11-07', source: 'Maya — illustration, Bright Books', amount: 940 },
    { date: '2026-11-14', source: 'Maya — illustration, Fern & Co.', amount: 680 },
    { date: '2026-11-20', source: 'Bank interest — savings account', amount: 38 },
    { date: '2026-11-24', source: 'Refund — returned garden hose', amount: 64 },
  ],
  '2026-10': [
    { date: '2026-10-01', source: 'Dan — teaching salary', amount: 4850 },
    { date: '2026-10-09', source: 'Maya — illustration, Bright Books', amount: 1120 },
    { date: '2026-10-23', source: 'Maya — illustration, Fern & Co.', amount: 540 },
    { date: '2026-10-20', source: 'Bank interest — savings account', amount: 36 },
  ],
};

export const TRANSACTIONS = {
  '2026-11': [
    { id: 'n01', date: '2026-11-01', payee: 'Maplewood Mortgage Co.', category: 'housing', amount: 1850, member: 'Dan', note: 'Monthly mortgage' },
    { id: 'n02', date: '2026-11-02', payee: 'GreenBasket Market', category: 'groceries', amount: 148.20, member: 'Maya', note: 'Weekly shop — fruit, veg, pantry' },
    { id: 'n03', date: '2026-11-03', payee: 'City Power & Light', category: 'utilities', amount: 132.40, member: 'Dan', note: 'October electricity' },
    { id: 'n04', date: '2026-11-03', payee: 'The Daily Grind', category: 'dining', amount: 11.50, member: 'Maya', note: 'Coffee on the way to a client' },
    { id: 'n05', date: '2026-11-04', payee: 'Shell — Maple Ave', category: 'transport', amount: 46.80, member: 'Dan', note: 'Fuel, family car' },
    { id: 'n06', date: '2026-11-05', payee: 'StreamHouse', category: 'fun', amount: 17.99, member: 'Household', note: 'Monthly streaming' },
    { id: 'n07', date: '2026-11-06', payee: 'Piano Lessons — Ms. Okafor', category: 'kids', amount: 120, member: 'June', note: 'November piano, 4 lessons' },
    { id: 'n08', date: '2026-11-07', payee: 'GreenBasket Market', category: 'groceries', amount: 162.45, member: 'Dan', note: 'Weekly shop + school lunches' },
    { id: 'n09', date: '2026-11-08', payee: 'Bella Trattoria', category: 'dining', amount: 74.30, member: 'Household', note: 'Sunday dinner out, all four' },
    { id: 'n10', date: '2026-11-09', payee: 'Maplewood Pharmacy', category: 'health', amount: 28.60, member: 'Leo', note: 'Allergy medicine' },
    { id: 'n11', date: '2026-11-10', payee: 'City Water Dept.', category: 'utilities', amount: 64.10, member: 'Dan', note: 'Water & sewer' },
    { id: 'n12', date: '2026-11-11', payee: 'Northgate Books', category: 'kids', amount: 42.75, member: 'June', note: 'Two chapter books + workbook' },
    { id: 'n13', date: '2026-11-12', payee: 'GreenBasket Market', category: 'groceries', amount: 139.90, member: 'Maya', note: 'Weekly shop' },
    { id: 'n14', date: '2026-11-13', payee: 'Trailhead Outfitters', category: 'kids', amount: 89.00, member: 'Leo', note: 'Winter boots, Leo' },
    { id: 'n15', date: '2026-11-14', payee: 'Noodle House', category: 'dining', amount: 52.40, member: 'Household', note: 'Takeaway Friday' },
    { id: 'n16', date: '2026-11-15', payee: 'FastNet Internet', category: 'utilities', amount: 79.00, member: 'Dan', note: 'Broadband' },
    { id: 'n17', date: '2026-11-16', payee: 'Shell — Maple Ave', category: 'transport', amount: 51.20, member: 'Maya', note: 'Fuel, family car' },
    { id: 'n18', date: '2026-11-17', payee: 'Dentist — Dr. Alvarez', category: 'health', amount: 85.00, member: 'Dan', note: 'Check-up & cleaning' },
    { id: 'n19', date: '2026-11-18', payee: 'GreenBasket Market', category: 'groceries', amount: 161.30, member: 'Dan', note: 'Weekly shop + Thanksgiving list' },
    { id: 'n20', date: '2026-11-19', payee: 'Cinema — Maplewood 6', category: 'fun', amount: 46.00, member: 'Household', note: 'Family film night, 4 tickets' },
    { id: 'n21', date: '2026-11-20', payee: 'MobilePlus', category: 'utilities', amount: 96.00, member: 'Household', note: 'Two phone lines' },
    { id: 'n22', date: '2026-11-21', payee: 'The Daily Grind', category: 'dining', amount: 23.80, member: 'Maya', note: 'Coffee & pastries with a client' },
    { id: 'n23', date: '2026-11-22', payee: 'Soccer Club — Maplewood Utd', category: 'kids', amount: 95.00, member: 'Leo', note: 'Winter term fee' },
    { id: 'n24', date: '2026-11-23', payee: 'GreenBasket Market', category: 'groceries', amount: 98.15, member: 'Maya', note: 'Top-up shop' },
    { id: 'n25', date: '2026-11-24', payee: 'AutoCare Garage', category: 'transport', amount: 186.00, member: 'Dan', note: 'Oil change & tyre rotation' },
    { id: 'n26', date: '2026-11-25', payee: 'Bella Trattoria', category: 'dining', amount: 68.90, member: 'Household', note: 'Dinner with the grandparents' },
    { id: 'n27', date: '2026-11-26', payee: 'BookNook — game night', category: 'fun', amount: 34.50, member: 'Household', note: 'Board game for family night' },
    { id: 'n28', date: '2026-11-26', payee: 'Maplewood Pharmacy', category: 'health', amount: 31.40, member: 'June', note: 'Vitamins & plasters' },
    { id: 'n29', date: '2026-11-27', payee: 'Bus passes — school term', category: 'transport', amount: 58.00, member: 'June', note: 'December bus pass, June' },
  ],
  '2026-10': [
    { id: 'o01', date: '2026-10-01', payee: 'Maplewood Mortgage Co.', category: 'housing', amount: 1850, member: 'Dan', note: 'Monthly mortgage' },
    { id: 'o02', date: '2026-10-03', payee: 'GreenBasket Market', category: 'groceries', amount: 141.60, member: 'Maya', note: 'Weekly shop' },
    { id: 'o03', date: '2026-10-05', payee: 'City Power & Light', category: 'utilities', amount: 128.90, member: 'Dan', note: 'September electricity' },
    { id: 'o04', date: '2026-10-06', payee: 'Piano Lessons — Ms. Okafor', category: 'kids', amount: 120, member: 'June', note: 'October piano, 4 lessons' },
    { id: 'o05', date: '2026-10-08', payee: 'GreenBasket Market', category: 'groceries', amount: 155.25, member: 'Dan', note: 'Weekly shop' },
    { id: 'o06', date: '2026-10-09', payee: 'Shell — Maple Ave', category: 'transport', amount: 48.30, member: 'Dan', note: 'Fuel' },
    { id: 'o07', date: '2026-10-10', payee: 'Bella Trattoria', category: 'dining', amount: 66.20, member: 'Household', note: 'Dinner out' },
    { id: 'o08', date: '2026-10-12', payee: 'Maplewood Pharmacy', category: 'health', amount: 22.40, member: 'Dan', note: 'Cold medicine' },
    { id: 'o09', date: '2026-10-14', payee: 'GreenBasket Market', category: 'groceries', amount: 149.80, member: 'Maya', note: 'Weekly shop' },
    { id: 'o10', date: '2026-10-15', payee: 'FastNet Internet', category: 'utilities', amount: 79.00, member: 'Dan', note: 'Broadband' },
    { id: 'o11', date: '2026-10-17', payee: 'Cinema — Maplewood 6', category: 'fun', amount: 38.00, member: 'Household', note: 'Film night' },
    { id: 'o12', date: '2026-10-19', payee: 'Trailhead Outfitters', category: 'kids', amount: 112.00, member: 'June', note: 'Rain jacket, June' },
    { id: 'o13', date: '2026-10-20', payee: 'MobilePlus', category: 'utilities', amount: 96.00, member: 'Household', note: 'Two phone lines' },
    { id: 'o14', date: '2026-10-21', payee: 'GreenBasket Market', category: 'groceries', amount: 133.40, member: 'Dan', note: 'Weekly shop' },
    { id: 'o15', date: '2026-10-23', payee: 'Noodle House', category: 'dining', amount: 47.90, member: 'Household', note: 'Takeaway Friday' },
    { id: 'o16', date: '2026-10-26', payee: 'AutoCare Garage', category: 'transport', amount: 94.00, member: 'Dan', note: 'Brake pads check' },
    { id: 'o17', date: '2026-10-27', payee: 'Garden Centre — Maplewood', category: 'home', amount: 76.50, member: 'Maya', note: 'Autumn bulbs & compost' },
    { id: 'o18', date: '2026-10-28', payee: 'GreenBasket Market', category: 'groceries', amount: 121.35, member: 'Maya', note: 'Weekly shop' },
  ],
};

export const BILLS = [
  { id: 'b1', name: 'Mortgage — Maplewood Mortgage Co.', amount: 1850, dueDay: 1, autopay: true, paid: true, paidOn: '2026-11-01', note: 'Fixed rate, 22 years left' },
  { id: 'b2', name: 'Electricity — City Power & Light', amount: 132.40, dueDay: 12, autopay: true, paid: true, paidOn: '2026-11-03', note: 'Varies with the season' },
  { id: 'b3', name: 'Internet — FastNet', amount: 79, dueDay: 15, autopay: true, paid: true, paidOn: '2026-11-15', note: 'Fibre 300 Mbps' },
  { id: 'b4', name: 'Water & sewer — City Water Dept.', amount: 64.10, dueDay: 18, autopay: false, paid: true, paidOn: '2026-11-10', note: 'Paid early this month' },
  { id: 'b5', name: 'Phones — MobilePlus (2 lines)', amount: 96, dueDay: 20, autopay: true, paid: true, paidOn: '2026-11-20', note: 'Maya + Dan' },
  { id: 'b6', name: 'Car insurance — SafeDrive', amount: 148, dueDay: 25, autopay: false, paid: false, paidOn: null, note: 'Pay by the 25th to avoid a late fee' },
  { id: 'b7', name: 'Streaming — StreamHouse', amount: 17.99, dueDay: 5, autopay: true, paid: true, paidOn: '2026-11-05', note: 'Family plan' },
  { id: 'b8', name: 'Gym — Maplewood Fitness', amount: 45, dueDay: 28, autopay: false, paid: false, paidOn: null, note: 'Dan — Maya paused hers for winter' },
  { id: 'b9', name: 'Home insurance — SafeDrive Home', amount: 92, dueDay: 30, autopay: false, paid: false, paidOn: null, note: 'Quarterly billing starts in January' },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 9000, saved: 6240, note: 'Six months of essentials, for a rainy day that lasts' },
  { id: 'g2', name: 'Summer trip — the coast', target: 2400, saved: 1120, note: 'A week by the sea in July, all four of us' },
  { id: 'g3', name: 'New sofa', target: 1100, saved: 640, note: 'The old one has survived two kids and one dog' },
  { id: 'g4', name: 'Bikes for June & Leo', target: 520, saved: 310, note: 'June outgrew hers; Leo wants training wheels off' },
];

export const HISTORY = [
  { month: 'Jun 2026', income: 6410, spent: 4180 },
  { month: 'Jul 2026', income: 6780, spent: 4402 },
  { month: 'Aug 2026', income: 6290, spent: 4105 },
  { month: 'Sep 2026', income: 6640, spent: 4388 },
  { month: 'Oct 2026', income: 6546, spent: 3481 },
  { month: 'Nov 2026', income: 6572, spent: 4095 },
];

export const SAVINGS_PLAN = { monthly: 800, note: 'Automatic transfer to savings on the 2nd of each month' };

// ---- A tiny store: seed data lives in localStorage so every control's
// change survives a reload; "Reset demo data" restores these seeds. ----
const KEY = 'hearth-ledger-v1';

export function seedState() {
  return {
    month: '2026-11',
    budgets: { '2026-11': { ...BUDGETS_NOV }, '2026-10': { ...BUDGETS_OCT } },
    transactions: JSON.parse(JSON.stringify(TRANSACTIONS)),
    income: JSON.parse(JSON.stringify(INCOME)),
    bills: JSON.parse(JSON.stringify(BILLS)),
    goals: JSON.parse(JSON.stringify(GOALS)),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.transactions && parsed.budgets) return parsed;
    }
  } catch { /* a private window or a full store: fall back to the seeds */ }
  return seedState();
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* read-only storage: keep going in memory */ }
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

export const MONTH_LABELS = { '2026-11': 'November 2026', '2026-10': 'October 2026' };
