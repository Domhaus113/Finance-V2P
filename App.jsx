import { useState, useCallback } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine } from "recharts";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: #0f0f12; }
    ::-webkit-scrollbar-thumb { background: #7c3aed; border-radius: 2px; }
    input[type="number"] { -moz-appearance: textfield; }
    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; }
    textarea { outline: none; }
    textarea::placeholder { color: #3a3a45; }
  `}</style>
);

const C = {
  bg: "#0a0a0b", surface: "#0f0f12", card: "#121215", border: "#1c1c22",
  purple: "#7c3aed", purpleLight: "#a78bfa", purpleDim: "#7c3aed1a",
  green: "#10d9a0", red: "#f43f5e", amber: "#f59e0b",
  text: "#e2e2ea", textMuted: "#5a5a6a", textDim: "#2e2e38",
};

const fmt = (n) => `R${Number(n || 0).toLocaleString("en-ZA")}`;
const sum = (obj) => Object.values(obj || {}).reduce((a, b) => a + (Number(b) || 0), 0);

// ── LOGO ─────────────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {/* Icon mark */}
      <div style={{ position: "relative", width: 36, height: 36, flexShrink: 0 }}>
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <rect width="36" height="36" rx="9" fill="url(#logoGrad)" />
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5b21b6" />
              <stop offset="1" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          {/* Two overlapping dollar signs */}
          <text x="5" y="24" fontSize="17" fontWeight="800" fontFamily="Syne,sans-serif" fill="rgba(255,255,255,0.25)">$</text>
          <text x="13" y="26" fontSize="19" fontWeight="800" fontFamily="Syne,sans-serif" fill="white">$</text>
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "0.05em", lineHeight: 1.1 }}>
          <span style={{ color: C.text }}>NONSTOP</span>
          <span style={{ color: C.purpleLight }}> FINANCE</span>
        </div>
        <div style={{ fontSize: 9, color: C.textMuted, letterSpacing: "0.16em", marginTop: 1 }}>PERSONAL DASHBOARD</div>
      </div>
    </div>
  );
}

// ── ALL MONTHS DATA ────────────────────────────────────────────────────────────
// Full detail for editable months (2026), summary for historical
// ─── STANDARD RECURRING BUSINESS EXPENSES (verified against bank statements) ─
// Vehicle: WesBank R4,309 (corrected from R4,580)
// Insurance: TIB R1,796 (corrected from R1,700)
// Accounting: Domhaus R1,270/month (consistent)
// FNB Business Loan: R6,084 (R2,520 + R3,564) — shown as ~R6,200 rounded
// Hannah salary: paid via Wise x2/month (~R4,500 each = ~R9,000)
// Crypto purchases: tracked separately as "assetTransfers" — not a true expense
const ALL_MONTHS = [
  // ── 2025 ──
  {
    month: "Jan 25", label: "January 2025",
    nonstop: { Radmed: 1750, "Leon Ehlers": 2000, OrthoMed: 2000, PFL: 1600, Lupa: 2750, "Zing (5000)": 0, "Video editing (30000)": 0, "CMH (10 000)": 0, "Kia (5750)": 0, "Halfway (10 000)": 0 },
    physio: { "Spot On": 32000, Hospital: 6900 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Phone: 500, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 6600, Shiela: 2800, Gov: 3500 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 3000, Crypto: 32000, PFL: 16000 },
  },
  {
    month: "Feb 25", label: "February 2025",
    nonstop: { Radmed: 1750, "Leon Ehlers": 2000, OrthoMed: 2000, PFL: 1600, Lupa: 2750, "Edutrading (R10 000)": 0, "Woodies R5000": 0 },
    physio: { "Spot On": 41574, Hospital: 17600 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 7200, Shiela: 2800, Jion: 4600 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 2300, Crypto: 22000, PFL: 11000 },
  },
  {
    month: "Mar 25", label: "March 2025",
    nonstop: { Radmed: 1750, "Leon Ehlers": 2000, OrthoMed: 2000, PFL: 1600, Lupa: 2750, "Cape Connect": 2250, Legacy: 2500 },
    physio: { "Spot On": 51500, Hospital: 9673 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 7200, Shiela: 2800, Jion: 5600 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 8000, Crypto: 22000, PFL: 16000 },
  },
  {
    month: "Apr 25", label: "April 2025",
    nonstop: { Radmed: 1750, "Leon Ehlers": 2000, OrthoMed: 2000, PFL: 1600, Lupa: 2750, "Cape Connect": 2250, Legacy: 2500 },
    physio: { "Spot On": 0, Hospital: 0 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 7200, Shiela: 2800, Jion: 5600 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 8000, Crypto: 22000, PFL: 16000 },
  },
  {
    month: "May 25", label: "May 2025",
    nonstop: { OrthoMed: 2000, PFL: 9600, Lupa: 2750, Vets2Pets: 5500, Roma: 2750, "Course Clout": 7000, Drone: 4300, Randplat: 3000 },
    physio: { "Spot On": 37000, Hospital: 18500 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 2200 },
    staff: { Hannah: 8500, Jion: 10000 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 14000, Crypto: 18000, PFL: 16000 },
  },
  {
    month: "Jun 25", label: "June 2025",
    nonstop: { OrthoMed: 2000, PFL: 1600, Lupa: 2750, Roma: 2750, Vets2Pets: 5500, "Course Clout": 7000, Ranplat: 3000, Marmaduke: 2000 },
    physio: { "Spot On": 35000, Hospital: 19742 },
    crypto: { "Nextgen Vision": 11750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 9400, Jion: 12750, Jannat: 3100 },
    subscriptions: { "Chat GPT": 360, Canva: 210, Notion: 473 },
    networth: { "Business Account": 30000, Crypto: 18000, PFL: 22000 },
  },
  {
    // VERIFIED: Statement #60 (25 Jun–25 Jul). Closing 25 Jul: R76,190
    // Jion = T.Anwary "Content Creation" R18,274. Drone by Nature R2,167 confirmed.
    // Lupa ad budget R2,000+R2,500 = crypto purchases. Durban July = Airbnb+entertainment.
    month: "Jul 25", label: "July 2025",
    nonstop: { OrthoMed: 2000, PFL: 1600, Lupa: 2750, Roma: 2750, Vets2Pets: 5500, Binance: 23300, Marmaduke: 2000, "Drone by Nature": 2167, "Course Clout": 27435, "Durban July": 47500 },
    physio: { "Spot On": 40000, Hospital: 15000 },
    business: { Fuel: 3250, Insurance: 1704, Storage: 990, Vehicle: 4352, Accounting: 1270, Investment: 2000, Domestic: 1000, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6123, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 10600, "Jion + Jannat": 18274, Jannat: 2200 },
    subscriptions: { "Chat GPT": 414, Canva: 118, Notion: 445 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 4500 },
    networth: { "Business Account": 76190, Crypto: 70000, PFL: 28000 },
  },
  {
    // VERIFIED: Statement #61 (25 Jul–25 Aug). Closing 25 Aug: R49,160
    // Binance = Reap(Remit) R44,142(28Jul) + R43,689(19Aug). Wise inward R20,927 = crypto income.
    // Lovisa R19,350 paid out — pass-through, not tracked. Hannah = Wise x2 R5,226 each.
    // T.Anwary R21,967(25Aug)+R750(11Aug) = Jion+Jannat. Lupa R2,000 = crypto purchase.
    month: "Aug 25", label: "August 2025",
    nonstop: { OrthoMed: 2000, PFL: 1600, Lupa: 2750, Roma: 2750, Vets2Pets: 5500, Binance: 43689, Marmaduke: 2000, "Africa Connect": 2250, "Wise Income": 20927, "Drone by Nature": 2167 },
    physio: { "Spot On": 33300, "Adele Locum": 5570 },
    business: { Fuel: 3250, Insurance: 1668, Storage: 990, Vehicle: 4352, Accounting: 1270, Investment: 2000, Domestic: 1200, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6123, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 10452, "Jion + Jannat": 22717, Keagan: 2400 },
    subscriptions: { Canva: 119, Notion: 433, "Eleven Labs": 93 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 2000 },
    networth: { "Business Account": 49160, Crypto: 83000, PFL: 33000 },
  },
  {
    // VERIFIED: Statement #62 (25 Aug–25 Sep). Closing 25 Sep: R15,677
    // Binance = Reap(Remit) R5,979(4Sep)+R4,368(5Sep) = R10,347. PFL = Investecpb R3,040.
    // Lupa ad budget R11,000 (1 Sep) = large crypto purchase. Aug videography R22,000 counted in Aug.
    month: "Sep 25", label: "September 2025",
    nonstop: { OrthoMed: 2000, PFL: 3040, Lupa: 2750, Roma: 2750, Vets2Pets: 5500, Binance: 10347, Marmaduke: 2000, "Africa Connect": 8000 },
    physio: { "Spot On": 36364, Hospital: 17000 },
    business: { Fuel: 3250, Insurance: 1704, Storage: 990, Vehicle: 4330, Accounting: 1270, Investment: 2000, Domestic: 1200, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6104, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 10452, "Jion + Jannat": 4250, Eckaard: 6000 },
    subscriptions: { Canva: 118, Notion: 503, "Eleven Labs": 91 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 11000 },
    networth: { "Business Account": 15677, Crypto: 100000, PFL: 40000 },
  },
  {
    // VERIFIED: Statement #63 (25 Sep–25 Oct). Closing 25 Oct: R102,698
    // Binance = Reap(Remit) R42,580(7Oct)+R59,152(20Oct)+Transferwigusto R12,693 = R114,425
    // V2P R5,500(29Sep)+R7,100(15Oct). Internovus R11,823 → paid to Lovisa R11,822 — pass-through.
    // Checkers: R120k gross → R36k your 30%. Amir R84k. Jion = "Videography Consult" R13,000.
    month: "Oct 25", label: "October 2025",
    nonstop: { OrthoMed: 2000, PFL: 1600, Lupa: 2750, Roma: 2750, Vets2Pets: 12600, Binance: 114425, Marmaduke: 2000, "Pet Shop Science": 34000, Bitsafe: 13000, "Checkers (30%)": 36000 },
    physio: { "Spot On": 25023, Hospital: 17882 },
    business: { Fuel: 3250, Insurance: 1704, Storage: 990, Vehicle: 4330, Accounting: 1270, Investment: 2000, Domestic: 1200, "Internet & Minutes": 500, Electricity: 750, "FNB Business Loan": 6104, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 10452, "Jion + Jannat": 13000, "Jion + Jannat (Extra)": 23942, Jannat: 1400, "Amir — Checkers Share": 84000 },
    subscriptions: { Canva: 115, Notion: 492 },
    networth: { "Business Account": 102698, Crypto: 82000, PFL: 44000 },
  },
  {
    // VERIFIED: Statement #64 (25 Oct–25 Nov). Closing 25 Nov: R196,306
    // TWO Shoprite payments: R120k (13 Nov) + R120k (25 Nov) = R240k gross → R72k your 30%, R168k to Amir
    // Hannah = Wise x2 R4,992 each = R9,984. Jion = Editing R5k+Videographer R5k+Website R21,500 = R31,500
    // Spot On R23,940 (31 Oct) + Adele Locum R650. PFL = Investecpbpfl R16,250.
    month: "Nov 25", label: "November 2025",
    nonstop: { OrthoMed: 2000, Lupa: 2750, Roma: 2750, Vets2Pets: 13500, Binance: 24000, Marmaduke: 2000, "Pet Shop Science": 34000, "Africa Connect": 4700, "Checkers (30%)": 72000 },
    physio: { "Spot On": 23940, Hospital: 13600, "Adele Locum": 650 },
    business: { Fuel: 3250, Insurance: 1704, Storage: 990, Vehicle: 4330, Accounting: 1270, Investment: 2000, Domestic: 1000, "Internet & Minutes": 500, Electricity: 150, "FNB Business Loan": 6104, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 11000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 1500 },
    staff: { Hannah: 9984, "Jion + Jannat": 31500, Eckaard: 6000, "Amir — Checkers Share": 168000 },
    subscriptions: { Canva: 116, Notion: 494, Frame: 265 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 2000 },
    networth: { "Business Account": 196306, Crypto: 80000, PFL: 29000 },
  },
  {
    month: "Dec 25", label: "December 2025",
    nonstop: { OrthoMed: 2000, Lupa: 2750, Roma: 2750, Vets2Pets: 42500, Binance: 25000, Marmaduke: 2000, "Pet Shop Science": 17000, "Africa Connect": 11000, "Checkers (30%)": 18000 },
    physio: { "Spot On": 20000 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 1000, "Internet & Minutes": 500, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 2200 },
    staff: { Hannah: 9000, "Jion + Jannat": 15000, "Amir — Checkers Share": 42000 },
    subscriptions: { Canva: 210, Notion: 473, Frame: 395 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 0 },
    networth: { "Business Account": 70000, Crypto: 100000, PFL: 34000 },
  },
  // ── 2026 ──
  {
    // VERIFIED against FNB statement #66 (24 Dec 25 – 24 Jan 26)
    // Income: Physio salary ~R25k lands ~28th (outside statement window) ✅
    // De Heer Dijkema R5,200 + Fundani R1,030 = private physio added
    // Binance = Wx Trading R56,339 (your 30% of Checkers ~R18k net after Amir payout)
    month: "Jan 26", label: "January 2026",
    nonstop: { OrthoMed: 2000, Lupa: 2750, Roma: 2750, Vets2Pets: 20700, Binance: 16500, Marmaduke: 2000, "Pet Shop Science": 17000, "Checkers (30%)": 18000 },
    physio: { "Spot On": 25000, "Private Patients (CT)": 6500, "De Heer Dijkema": 5200, Fundani: 1030 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 500, "Internet & Minutes": 500, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 5000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 2200 },
    staff: { Hannah: 9000, "Jion + Jannat": 17000, "Amir — Checkers Share": 42000 },
    subscriptions: { Canva: 109, Notion: 473, Frame: 395 },
    assetTransfers: { "Crypto Purchase": 2000 },
    networth: { "Business Account": 79000, Crypto: 125000, PFL: 39000 },
  },
  {
    // VERIFIED against FNB statement #67 (24 Jan – 25 Feb 26)
    // Spot On R25,436 confirmed from statement (updated from R10,000)
    // Birgit x3 R750 = R2,250 new physio client
    // Internovus R5,738 = confirmed client (also in Jan R16,641 — OrthoMed related?)
    // Amir share R5,600 (Feb) — Checkers 70% payout
    // Lupa ad budget transfers = crypto purchases — tracked separately
    month: "Feb 26", label: "February 2026",
    nonstop: { OrthoMed: 2000, Lupa: 2750, Roma: 2750, Vets2Pets: 20700, Binance: 16500, Marmaduke: 2000, "Checkers (30%)": 18000 },
    physio: { "Spot On": 0, "Private Patients (CT)": 20750 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 500, "Internet & Minutes": 500, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 7000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 2200, "Health & Wellness": 3900 },
    staff: { Hannah: 9000, "Jion + Jannat": 14200, "Amir — Checkers Share": 5600 },
    subscriptions: { Canva: 109, Notion: 459, Frame: 395 },
    assetTransfers: { "Crypto Purchase (Lupa ref)": 9850 },
    networth: { "Business Account": 79000, Crypto: 125000, PFL: 39000 },
  },
  // ── MARCH 2026 — editable, pre-populated from Feb ──
  {
    month: "Mar 26", label: "March 2026", isEditable: true,
    nonstop: { OrthoMed: 2000, Lupa: 2750, Roma: 2750, Vets2Pets: 20700, Binance: 16500, Marmaduke: 2000, "Checkers (30%)": 18000 },
    physio: { "Spot On": 0, "Private Patients (CT)": 0 },
    business: { Fuel: 3250, Insurance: 1796, Storage: 990, Vehicle: 4309, Accounting: 1270, Investment: 2000, Marlene: 1150, Domestic: 500, "Internet & Minutes": 500, "FNB Business Loan": 6084, Entertainment: 3000 },
    personal: { Food: 4500, Rent: 7000, "Medical Aid": 2500, Investments: 3000, Sanlam: 350, Luxury: 4000, Tax: 2200, "Health & Wellness": 0 },
    staff: { Hannah: 9000, "Jion + Jannat": 14200, "Amir — Checkers Share": 5600 },
    subscriptions: { Canva: 109, Notion: 459, Frame: 395 },
    assetTransfers: { "Crypto Purchase": 0 },
    networth: { "Business Account": 79000, Crypto: 125000, PFL: 39000 },
  },
];

// Goals are global / shared across months
const DEFAULT_GOALS = {
  physioTarget: 60000,
  networthTarget: 400000,
  quarterSavings: { Q1: 10000, Q2: 15000, Q3: 20000, Q4: 25000 },
  networthSplit: {
    cashTarget: 150000,
    cryptoTarget: 200000,
    otherTarget: 100000,
    otherNotes: "",
  },
};

function getMonthIncome(m) {
  return sum(m.nonstop) + sum(m.physio) + sum(m.crypto || {});
}
function getMonthExpenses(m) {
  return sum(m.business) + sum(m.personal) + sum(m.staff);
}
function getMonthAssetTransfers(m) {
  return sum(m.assetTransfers || {});
}
function getMonthNetworth(m) {
  if (m.networth && typeof m.networth === "object") return sum(m.networth);
  return m.networth || 0;
}
function getQuarter(monthStr) {
  const m3 = monthStr.split(" ")[0];
  const idx = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].indexOf(m3);
  return Math.floor(idx / 3) + 1;
}

// ── SUBCOMPONENTS ─────────────────────────────────────────────────────────────
function EditCell({ value, onChange }) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <input autoFocus type="number" defaultValue={value}
        onBlur={(e) => { onChange(Number(e.target.value)); setEditing(false); }}
        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); if (e.key === "Escape") setEditing(false); }}
        style={{ background: "#1a1a24", border: `1px solid ${C.purple}`, borderRadius: 4, color: C.purpleLight, fontFamily: "JetBrains Mono", fontSize: 13, padding: "2px 8px", width: 120, textAlign: "right" }}
      />
    );
  }
  return (
    <span onClick={() => setEditing(true)} title="Click to edit" style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: C.textMuted, cursor: "pointer", paddingBottom: 1 }}>
      R{Number(value || 0).toLocaleString("en-ZA")}
    </span>
  );
}

function Card({ children, style = {} }) {
  return <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", ...style }}>{children}</div>;
}

function SecHead({ title, total, accent = C.purple }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: accent }}>{title}</span>
      {total !== undefined && <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: C.text }}>{fmt(total)}</span>}
    </div>
  );
}

function LineTable({ data, onChange, onAdd, onRemove, unpaid = {}, onToggleUnpaid, showUnpaidToggle = false, bulletColor = "#4ade80" }) {
  const [newKey, setNewKey] = useState("");
  return (
    <div>
      {Object.entries(data || {}).map(([k, v]) => {
        const isPending = unpaid[k] === true;
        return (
          <div key={k} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "9px 6px", borderBottom: `1px solid ${C.border}`,
            background: isPending ? "rgba(239,68,68,0.06)" : "transparent",
            borderRadius: 4,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, flex: 1 }}>
              {showUnpaidToggle && onToggleUnpaid ? (
                <span
                  onClick={() => onToggleUnpaid(k)}
                  title={isPending ? "Click to mark as paid" : "Click to mark as awaiting"}
                  style={{
                    width: 9, height: 9, borderRadius: "50%", flexShrink: 0,
                    background: isPending ? "#f87171" : bulletColor,
                    cursor: "pointer", display: "inline-block",
                    boxShadow: isPending ? "0 0 6px #f8717166" : `0 0 6px ${bulletColor}66`,
                    transition: "background 0.2s, box-shadow 0.2s",
                  }}
                />
              ) : bulletColor ? (
                <span style={{
                  width: 9, height: 9, borderRadius: "50%", flexShrink: 0,
                  background: bulletColor, display: "inline-block", opacity: 0.5,
                }} />
              ) : null}
              <span style={{ fontSize: 13, color: isPending ? "#f87171" : C.text, fontWeight: 400 }}>
                {k}
                {isPending && <span style={{ fontSize: 10, color: "#f87171", marginLeft: 7, opacity: 0.7, letterSpacing: "0.08em", fontWeight: 600 }}>AWAITING</span>}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {isPending ? (
                <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: "#f87171", opacity: 0.6, textDecoration: "line-through" }}>
                  R{Number(v || 0).toLocaleString("en-ZA")}
                </span>
              ) : (
                <EditCell value={v} onChange={(val) => onChange(k, val)} />
              )}
              {onRemove && <span onClick={() => onRemove(k)} style={{ color: C.textDim, cursor: "pointer", fontSize: 16, userSelect: "none" }}>×</span>}
            </div>
          </div>
        );
      })}
      {onAdd && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <input placeholder="+ Add line item…" value={newKey} onChange={(e) => setNewKey(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && newKey.trim()) { onAdd(newKey.trim()); setNewKey(""); } }}
            style={{ background: "transparent", border: `1px solid ${C.border}`, borderRadius: 6, color: C.textMuted, fontFamily: "Syne", fontSize: 12, padding: "6px 10px", flex: 1 }}
          />
          <button onClick={() => { if (newKey.trim()) { onAdd(newKey.trim()); setNewKey(""); } }}
            style={{ background: C.purpleDim, border: `1px solid ${C.purple}55`, borderRadius: 6, color: C.purpleLight, fontSize: 12, padding: "6px 14px", cursor: "pointer", fontFamily: "Syne" }}>
            Add
          </button>
        </div>
      )}
    </div>
  );
}

function KPICard({ label, value, prev, accent, icon }) {
  const diff = prev != null ? value - prev : null;
  const pct = diff != null && prev !== 0 ? ((diff / Math.abs(prev)) * 100).toFixed(1) : null;
  const up = diff != null && diff >= 0;
  return (
    <div style={{ background: C.card, borderRadius: 14, padding: "20px 22px", flex: 1, minWidth: 170, border: `1px solid ${C.border}`, borderTop: `2px solid ${accent}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 10, color: C.textMuted, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 700 }}>{label}</span>
        <span style={{ fontSize: 16, opacity: 0.5 }}>{icon}</span>
      </div>
      <div style={{ fontFamily: "JetBrains Mono", fontSize: 24, fontWeight: 500, color: C.text, letterSpacing: "-0.02em" }}>{fmt(value)}</div>
      {pct != null && (
        <div style={{ marginTop: 6, fontSize: 11, color: up ? C.green : C.red, fontFamily: "JetBrains Mono" }}>
          {up ? "↑" : "↓"} {Math.abs(pct)}% vs prev month
        </div>
      )}
    </div>
  );
}

function ProgressBar({ value, target, color = C.purple }) {
  const pct = Math.min(100, target > 0 ? (value / target) * 100 : 0);
  return (
    <div>
      <div style={{ background: C.border, borderRadius: 4, height: 7, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: pct >= 100 ? C.green : color, transition: "width 0.4s ease" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
        <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: pct >= 100 ? C.green : C.textMuted }}>{fmt(value)}</span>
        <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: C.textDim }}>{fmt(target)} · {pct.toFixed(0)}%</span>
      </div>
    </div>
  );
}

const PIE_COLORS = [C.purple, C.purpleLight, "#c4b5fd"];
const TTIP = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, fontFamily: "Syne", fontSize: 12 };

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [months, setMonths] = useState(ALL_MONTHS);
  const [activeIdx, setActiveIdx] = useState(ALL_MONTHS.length - 1); // March 2026
  const [activeTab, setActiveTab] = useState("overview");
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [editingGoal, setEditingGoal] = useState(null);
  // unpaid[monthIdx][section][lineKey] = true means awaiting payment
  const [unpaid, setUnpaid] = useState({ [ALL_MONTHS.length - 2]: { nonstop: { Lupa: true, Roma: true } } });

  const toggleUnpaid = useCallback((section, key) => {
    setUnpaid(u => {
      const monthUnpaid = u[activeIdx] || {};
      const sectionUnpaid = monthUnpaid[section] || {};
      const next = { ...sectionUnpaid, [key]: !sectionUnpaid[key] };
      if (!next[key]) delete next[key];
      return { ...u, [activeIdx]: { ...monthUnpaid, [section]: next } };
    });
  }, [activeIdx]);

  const cur = months[activeIdx];
  const prev = months[activeIdx - 1];
  const isEditable = !!cur.isEditable;

  const nonstopTotal = sum(cur.nonstop);
  const physioTotal = sum(cur.physio);
  const cryptoTotal = sum(cur.crypto || {});
  const totalIncome = nonstopTotal + physioTotal + cryptoTotal;
  const businessExp = sum(cur.business);
  const personalExp = sum(cur.personal);
  const staffExp = sum(cur.staff);
  const totalExpenses = businessExp + personalExp + staffExp;
  const assetTransferTotal = sum(cur.assetTransfers || {});
  const netProfit = totalIncome - totalExpenses;
  const networthTotal = getMonthNetworth(cur);
  const savingsRate = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : "0.0";
  const staffPct = nonstopTotal > 0 ? ((staffExp / nonstopTotal) * 100).toFixed(1) : "0.0";

  const prevIncome = prev ? getMonthIncome(prev) : null;
  const prevExpenses = prev ? getMonthExpenses(prev) : null;
  const prevNW = prev ? getMonthNetworth(prev) : null;

  const currentYearKey = cur.month.split(" ")[1];
  const ytdMonths = months.filter(m => m.month.split(" ")[1] === currentYearKey);
  const ytdIncome = ytdMonths.reduce((a, m) => a + getMonthIncome(m), 0);
  const ytdExpenses = ytdMonths.reduce((a, m) => a + getMonthExpenses(m), 0);

  const update = useCallback((section, key, val) => {
    setMonths(ms => ms.map((m, i) => i !== activeIdx ? m : { ...m, [section]: { ...m[section], [key]: val } }));
  }, [activeIdx]);

  const addItem = useCallback((section, key) => {
    setMonths(ms => ms.map((m, i) => i !== activeIdx ? m : { ...m, [section]: { ...m[section], [key]: 0 } }));
  }, [activeIdx]);

  const removeItem = useCallback((section, key) => {
    setMonths(ms => ms.map((m, i) => {
      if (i !== activeIdx) return m;
      const s = { ...m[section] }; delete s[key];
      return { ...m, [section]: s };
    }));
  }, [activeIdx]);

  const startNextMonth = () => {
    const last = months[months.length - 1];
    const names3 = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const fullNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const [mStr, yStr] = last.month.split(" ");
    const mIdx = names3.indexOf(mStr);
    const yr = parseInt(yStr);
    const nextM = (mIdx + 1) % 12;
    const nextY = nextM === 0 ? yr + 1 : yr;
    const newMonth = {
      ...JSON.parse(JSON.stringify(last)),
      month: `${names3[nextM]} ${nextY}`,
      label: `${fullNames[nextM]} 20${nextY}`,
      isEditable: true,
    };
    setMonths(ms => [...ms, newMonth]);
    setActiveIdx(months.length);
    setActiveTab("overview");
  };

  // Chart data
  const chartLast6 = months.slice(-6).map(m => ({
    month: m.month,
    income: getMonthIncome(m),
    expenses: getMonthExpenses(m),
    networth: getMonthNetworth(m),
  }));
  const allChartData = months.map(m => ({ month: m.month, networth: getMonthNetworth(m) }));
  const nwPie = cur.networth ? Object.entries(cur.networth).map(([k,v]) => ({ name: k, value: Number(v)||0 })) : [];

  // Quarter savings progress
  const curQ = getQuarter(cur.month);
  const qMonths = months.filter(m => m.month.split(" ")[1] === currentYearKey && getQuarter(m.month) === curQ);
  const qAvgSaving = qMonths.length > 0 ? qMonths.reduce((a,m) => a + (getMonthIncome(m) - getMonthExpenses(m)), 0) / qMonths.length : 0;
  const qTarget = goals.quarterSavings[`Q${curQ}`] || 0;

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Syne', sans-serif", color: C.text }}>
      <GlobalStyles />

      {/* ── HEADER ── */}
      <div style={{ position: "sticky", top: 0, zIndex: 200, background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 62 }}>
        <Logo />
        <div style={{ display: "flex", gap: 5, alignItems: "center", overflowX: "auto", maxWidth: "52vw", paddingBottom: 2 }}>
          {months.map((m, i) => (
            <button key={i} onClick={() => setActiveIdx(i)} style={{
              padding: "5px 11px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer",
              whiteSpace: "nowrap", fontFamily: "'Syne'", transition: "all 0.15s",
              background: activeIdx === i ? C.purple : "transparent",
              color: activeIdx === i ? "#fff" : C.textMuted,
              border: activeIdx === i ? `1px solid ${C.purple}` : `1px solid ${C.border}`,
            }}>{m.month}</button>
          ))}
          <button onClick={startNextMonth} style={{
            padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: "pointer",
            background: "transparent", color: C.green, border: `1px dashed ${C.green}55`,
            whiteSpace: "nowrap", fontFamily: "'Syne'",
          }}>+ New Month</button>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 13, fontWeight: 700 }}>{cur.label || cur.month}</div>
          {isEditable && <div style={{ fontSize: 9, color: C.purple, letterSpacing: "0.1em", fontWeight: 700 }}>● LIVE</div>}
        </div>
      </div>

      {/* ── TABS ── */}
      <div style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, padding: "0 28px", display: "flex" }}>
        {["overview","income","expenses","networth","goals"].map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            padding: "13px 18px", fontSize: 11, fontWeight: 700, cursor: "pointer",
            background: "transparent", border: "none", letterSpacing: "0.12em",
            textTransform: "uppercase", fontFamily: "'Syne'",
            color: activeTab === t ? C.purpleLight : C.textMuted,
            borderBottom: activeTab === t ? `2px solid ${C.purple}` : "2px solid transparent",
            transition: "all 0.15s",
          }}>{t}</button>
        ))}
      </div>

      <div style={{ padding: "26px 28px", maxWidth: 1400, margin: "0 auto" }}>

        {/* ════ OVERVIEW ════ */}
        {activeTab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <KPICard label="Total Income" value={totalIncome} prev={prevIncome} accent={C.green} icon="↑" />
              <KPICard label="Total Expenses" value={totalExpenses} prev={prevExpenses} accent={C.red} icon="↓" />
              <KPICard label="Net Profit" value={netProfit} prev={prevIncome != null && prevExpenses != null ? prevIncome - prevExpenses : null} accent={netProfit >= 0 ? C.green : C.red} icon="◎" />
              <KPICard label="Net Worth" value={networthTotal} prev={prevNW} accent={C.purple} icon="◈" />
            </div>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              {[
                { label: "Savings Rate", val: `${savingsRate}%`, sub: "of total income", color: parseFloat(savingsRate) >= 20 ? C.green : parseFloat(savingsRate) >= 0 ? C.amber : C.red },
                { label: "Staff vs NonStop", val: `${staffPct}%`, sub: "staff cost of nonstop rev", color: parseFloat(staffPct) <= 40 ? C.green : C.red },
                { label: "YTD Income", val: fmt(ytdIncome), sub: `Expenses: ${fmt(ytdExpenses)}`, color: C.text },
                { label: "YTD Profit", val: fmt(ytdIncome - ytdExpenses), sub: "net year-to-date", color: ytdIncome - ytdExpenses >= 0 ? C.green : C.red },
              ].map(({ label, val, sub, color }) => (
                <div key={label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 22px", flex: 1, minWidth: 160 }}>
                  <div style={{ fontSize: 10, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, marginBottom: 8 }}>{label}</div>
                  <div style={{ fontFamily: "JetBrains Mono", fontSize: 22, fontWeight: 500, color }}>{val}</div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{sub}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <Card>
                <SecHead title="Income vs Expenses — 6 Months" />
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={chartLast6} barGap={3}>
                    <CartesianGrid strokeDasharray="2 4" stroke={C.border} />
                    <XAxis dataKey="month" tick={{ fill: C.textMuted, fontSize: 11, fontFamily: "Syne" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: C.textMuted, fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={TTIP} formatter={v => [fmt(v)]} />
                    <Bar dataKey="income" fill={C.green} radius={[4,4,0,0]} name="Income" />
                    <Bar dataKey="expenses" fill={C.red} radius={[4,4,0,0]} opacity={0.75} name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <SecHead title="Net Worth Trend — 6 Months" />
                <ResponsiveContainer width="100%" height={210}>
                  <AreaChart data={chartLast6}>
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={C.purple} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={C.purple} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="2 4" stroke={C.border} />
                    <XAxis dataKey="month" tick={{ fill: C.textMuted, fontSize: 11, fontFamily: "Syne" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: C.textMuted, fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={TTIP} formatter={v => [fmt(v)]} />
                    <ReferenceLine y={goals.networthTarget} stroke={C.purpleLight} strokeDasharray="5 3" label={{ value:"Goal", fill: C.purpleLight, fontSize: 10 }} />
                    <Area type="monotone" dataKey="networth" stroke={C.purple} strokeWidth={2} fill="url(#g1)" name="Net Worth" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
              <Card>
                <SecHead title="Income Sources" total={totalIncome} accent={C.green} />
                {[["NonStop Solutions", nonstopTotal, C.purple], ["Physio", physioTotal, C.purpleLight], ...(cryptoTotal > 0 ? [["Crypto / Other", cryptoTotal, C.amber]] : [])].map(([l,v,c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: c }} />
                      <span style={{ fontSize: 13, color: C.textMuted }}>{l}</span>
                    </div>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 13 }}>{fmt(v)}</span>
                  </div>
                ))}
              </Card>
              <Card>
                <SecHead title="Expense Buckets" total={totalExpenses} accent={C.red} />
                {[["Business", businessExp, C.amber], ["Personal", personalExp, C.red], ["Staff", staffExp, "#fb7185"]].map(([l,v,c]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: c }} />
                      <span style={{ fontSize: 13, color: C.textMuted }}>{l}</span>
                    </div>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 13 }}>{fmt(v)}</span>
                  </div>
                ))}
              </Card>
              <Card>
                <SecHead title="Net Worth Split" total={networthTotal} accent={C.purple} />
                <div style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
                  <PieChart width={130} height={90}>
                    <Pie data={nwPie} cx={60} cy={42} innerRadius={26} outerRadius={42} dataKey="value" paddingAngle={3}>
                      {nwPie.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%3]} />)}
                    </Pie>
                    <Tooltip contentStyle={TTIP} formatter={v=>[fmt(v)]} />
                  </PieChart>
                </div>
                {nwPie.map((d,i) => (
                  <div key={d.name} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: 2, background: PIE_COLORS[i%3] }} />
                      <span style={{ fontSize: 12, color: C.textMuted }}>{d.name}</span>
                    </div>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 12 }}>{fmt(d.value)}</span>
                  </div>
                ))}
              </Card>
            </div>
          </div>
        )}

        {/* ════ INCOME ════ */}
        {activeTab === "income" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            <Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: C.purple }}>NonStop Solutions Retainers <span style={{ fontFamily: "JetBrains Mono", fontSize: 13, color: C.text, marginLeft: 8 }}>{fmt(nonstopTotal)}</span></span>
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 10, color: C.textDim }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "#4ade80", display: "inline-block" }} /> paid</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f87171", display: "inline-block" }} /> awaiting</span>
                </div>
              </div>
              <LineTable data={cur.nonstop} onChange={(k,v)=>update("nonstop",k,v)} onAdd={isEditable?(k)=>addItem("nonstop",k):null} onRemove={isEditable?(k)=>removeItem("nonstop",k):null}
                unpaid={(unpaid[activeIdx] || {}).nonstop || {}} onToggleUnpaid={(k)=>toggleUnpaid("nonstop",k)} showUnpaidToggle bulletColor="#4ade80" />
            </Card>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <Card>
                <SecHead title="Physio Income" total={physioTotal} accent={C.purpleLight} />
                <LineTable data={cur.physio} onChange={(k,v)=>update("physio",k,v)} onAdd={isEditable?(k)=>addItem("physio",k):null} onRemove={isEditable?(k)=>removeItem("physio",k):null}
                  unpaid={(unpaid[activeIdx] || {}).physio || {}} onToggleUnpaid={(k)=>toggleUnpaid("physio",k)} showUnpaidToggle bulletColor={C.purpleLight} />
              </Card>
              {Object.keys(cur.crypto || {}).length > 0 && (
                <Card>
                  <SecHead title="Crypto / Other Income" total={cryptoTotal} accent={C.amber} />
                  <LineTable data={cur.crypto} onChange={(k,v)=>update("crypto",k,v)} onAdd={isEditable?(k)=>addItem("crypto",k):null} onRemove={isEditable?(k)=>removeItem("crypto",k):null}
                    unpaid={(unpaid[activeIdx] || {}).crypto || {}} onToggleUnpaid={(k)=>toggleUnpaid("crypto",k)} showUnpaidToggle bulletColor={C.amber} />
                </Card>
              )}
              <Card style={{ background: "linear-gradient(135deg,#1a1024,#121215)" }}>
                <SecHead title="Total Income Summary" accent={C.green} />
                {[["NonStop Solutions", nonstopTotal], ["Physio Income", physioTotal], ...(cryptoTotal > 0 ? [["Crypto / Other", cryptoTotal]] : [])].map(([l,v]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: 13, color: C.textMuted }}>{l}</span>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 13 }}>{fmt(v)}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 0" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: C.green }}>TOTAL</span>
                  <span style={{ fontFamily: "JetBrains Mono", fontSize: 16, color: C.green, fontWeight: 600 }}>{fmt(totalIncome)}</span>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ════ EXPENSES ════ */}
        {activeTab === "expenses" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
              <Card>
                <SecHead title="Business Expenses" total={businessExp} accent={C.amber} />
                <LineTable data={cur.business} onChange={(k,v)=>update("business",k,v)} onAdd={isEditable?(k)=>addItem("business",k):null} onRemove={isEditable?(k)=>removeItem("business",k):null} />
              </Card>
              <Card>
                <SecHead title="Personal Expenses" total={personalExp} accent={C.red} />
                <LineTable data={cur.personal} onChange={(k,v)=>update("personal",k,v)} onAdd={isEditable?(k)=>addItem("personal",k):null} onRemove={isEditable?(k)=>removeItem("personal",k):null} />
              </Card>
              <Card>
                <SecHead title="Staff — NonStop" total={staffExp} accent="#fb7185" />
                <LineTable data={cur.staff} onChange={(k,v)=>update("staff",k,v)} onAdd={isEditable?(k)=>addItem("staff",k):null} onRemove={isEditable?(k)=>removeItem("staff",k):null} />
                <div style={{ marginTop: 12, padding: "10px 0 0", borderTop: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Staff as % of NonStop Revenue</div>
                  <div style={{ fontFamily: "JetBrains Mono", fontSize: 18, color: parseFloat(staffPct) <= 40 ? C.green : C.red }}>{staffPct}%</div>
                </div>
              </Card>
            </div>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              <Card style={{ flex: "0 0 300px" }}>
                <SecHead title="Subscriptions" total={sum(cur.subscriptions)} accent={C.purpleLight} />
                <LineTable data={cur.subscriptions} onChange={(k,v)=>update("subscriptions",k,v)} onAdd={isEditable?(k)=>addItem("subscriptions",k):null} onRemove={isEditable?(k)=>removeItem("subscriptions",k):null} />
                <div style={{ fontSize: 11, color: C.textMuted, marginTop: 10 }}>↳ counted within business expenses</div>
              </Card>
              <Card style={{ flex: "0 0 300px" }}>
                <SecHead title="Asset Transfers (Crypto)" total={assetTransferTotal} accent={C.amber} />
                <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 12, lineHeight: 1.6 }}>
                  Cash → crypto conversions. Not a real expense — money moves from Business Account to Crypto portfolio. Track here to reconcile bank balance.
                </div>
                <LineTable data={cur.assetTransfers || {}} onChange={(k,v)=>update("assetTransfers",k,v)} onAdd={isEditable?(k)=>addItem("assetTransfers",k):null} onRemove={isEditable?(k)=>removeItem("assetTransfers",k):null} />
              </Card>
              <Card style={{ flex: "0 0 260px" }}>
                <SecHead title="Total Expenses" total={totalExpenses} accent={C.red} />
                {[["Business", businessExp], ["Personal", personalExp], ["Staff", staffExp]].map(([l,v]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: 13, color: C.textMuted }}>{l}</span>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 13 }}>{fmt(v)}</span>
                  </div>
                ))}
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 0" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.red }}>TOTAL</span>
                  <span style={{ fontFamily: "JetBrains Mono", fontSize: 15, color: C.red, fontWeight: 600 }}>{fmt(totalExpenses)}</span>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ════ NETWORTH ════ */}
        {activeTab === "networth" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
              <Card>
                <SecHead title="Net Worth This Month" total={networthTotal} accent={C.purple} />
                {Object.entries(cur.networth || {}).map(([k,v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: 13, color: C.textMuted }}>{k}</span>
                    <EditCell value={v} onChange={(val) => update("networth", k, val)} />
                  </div>
                ))}
                {prevNW != null && (
                  <div style={{ marginTop: 14, padding: "12px 0 0", borderTop: `1px solid ${C.border}` }}>
                    <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Change vs {prev?.month}</div>
                    <div style={{ fontFamily: "JetBrains Mono", fontSize: 18, color: networthTotal >= prevNW ? C.green : C.red }}>
                      {networthTotal >= prevNW ? "↑" : "↓"} {fmt(Math.abs(networthTotal - prevNW))}
                      {prevNW > 0 && <span style={{ fontSize: 13, marginLeft: 8, opacity: 0.7 }}>({(((networthTotal-prevNW)/prevNW)*100).toFixed(1)}%)</span>}
                    </div>
                  </div>
                )}
              </Card>
              <Card>
                <SecHead title="Composition" />
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <PieChart width={200} height={160}>
                    <Pie data={nwPie} cx={95} cy={75} innerRadius={42} outerRadius={70} dataKey="value" paddingAngle={4}>
                      {nwPie.map((_,i) => <Cell key={i} fill={PIE_COLORS[i%3]} />)}
                    </Pie>
                    <Tooltip contentStyle={TTIP} formatter={v=>[fmt(v)]} />
                  </PieChart>
                </div>
                {nwPie.map((d,i) => (
                  <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: `1px solid ${C.border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i%3] }} />
                      <span style={{ fontSize: 13, color: C.textMuted }}>{d.name}</span>
                    </div>
                    <span style={{ fontFamily: "JetBrains Mono", fontSize: 13 }}>{fmt(d.value)}</span>
                  </div>
                ))}
              </Card>
            </div>
            <Card>
              <SecHead title="Net Worth — Full History" />
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={allChartData}>
                  <defs>
                    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.purple} stopOpacity={0.35}/>
                      <stop offset="95%" stopColor={C.purple} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="2 4" stroke={C.border} />
                  <XAxis dataKey="month" tick={{ fill: C.textMuted, fontSize: 10, fontFamily: "Syne" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={TTIP} formatter={v=>[fmt(v)]} />
                  <ReferenceLine y={goals.networthTarget} stroke={C.purpleLight} strokeDasharray="6 3" label={{ value:`Goal ${fmt(goals.networthTarget)}`, fill: C.purpleLight, fontSize: 10, position:"insideTopRight" }} />
                  <Area type="monotone" dataKey="networth" stroke={C.purple} strokeWidth={2.5} fill="url(#g2)" name="Net Worth" dot={{ fill: C.purple, r:3, strokeWidth:0 }} activeDot={{ r:5, fill: C.purpleLight }} />
                </AreaChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: C.textMuted }}>Net Worth Goal:</span>
                <EditCell value={goals.networthTarget} onChange={(v) => setGoals(g => ({ ...g, networthTarget: v }))} />
              </div>
            </Card>
          </div>
        )}

        {/* ════ GOALS ════ */}
        {activeTab === "goals" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

            {/* Physio Income Goal */}
            <Card>
              <SecHead title="Income Goal — Physio" accent={C.green} />
              <div style={{ display: "flex", alignItems: "flex-start", gap: 40 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Monthly Physio Revenue Target</span>
                    <span style={{ fontSize: 11, color: C.textMuted }}>Target: {fmt(goals.physioTarget)}</span>
                  </div>
                  <ProgressBar value={physioTotal} target={goals.physioTarget} color={C.green} />
                  <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 12, color: C.textMuted }}>Edit target:</span>
                    <EditCell value={goals.physioTarget} onChange={(v) => setGoals(g => ({ ...g, physioTarget: v }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, flexShrink: 0 }}>
                  {[["Actual", fmt(physioTotal), physioTotal >= goals.physioTarget ? C.green : C.text],
                    ["Target", fmt(goals.physioTarget), C.purpleLight],
                    ["Gap", fmt(Math.abs(goals.physioTarget - physioTotal)), physioTotal >= goals.physioTarget ? C.green : C.red],
                    ["% Hit", `${goals.physioTarget > 0 ? ((physioTotal/goals.physioTarget)*100).toFixed(0) : 0}%`, physioTotal >= goals.physioTarget ? C.green : C.amber],
                  ].map(([l,v,c]) => (
                    <div key={l} style={{ background: C.surface, borderRadius: 8, padding: "12px 16px", border: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 10, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>{l}</div>
                      <div style={{ fontFamily: "JetBrains Mono", fontSize: 15, color: c, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Quarterly Savings Goals */}
            <Card>
              <SecHead title="Savings Goals — Quarterly Targets" accent={C.purple} />
              <p style={{ fontSize: 12, color: C.textMuted, marginBottom: 20, lineHeight: 1.6 }}>
                Set your average monthly savings target per quarter. The tracker measures your actual average monthly profit (income − expenses) against each quarterly goal.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16, marginBottom: 28 }}>
                {["Q1","Q2","Q3","Q4"].map((q, qi) => {
                  const qNum = qi + 1;
                  const qMs = months.filter(m => {
                    const yr = m.month.split(" ")[1];
                    return yr === currentYearKey && getQuarter(m.month) === qNum;
                  });
                  const avg = qMs.length > 0 ? qMs.reduce((a,m) => a + (getMonthIncome(m) - getMonthExpenses(m)), 0) / qMs.length : 0;
                  const target = goals.quarterSavings[q];
                  const pct = target > 0 ? Math.min(100, (avg / target) * 100) : 0;
                  const isCurrentQ = qNum === curQ;
                  return (
                    <div key={q} style={{
                      background: C.surface, borderRadius: 12, padding: 18,
                      border: `1px solid ${isCurrentQ ? C.purple : C.border}`,
                      boxShadow: isCurrentQ ? `0 0 0 1px ${C.purple}44` : "none",
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: isCurrentQ ? C.purpleLight : C.textMuted, letterSpacing: "0.06em" }}>{q}</span>
                        {isCurrentQ && <span style={{ fontSize: 9, color: C.purple, letterSpacing: "0.1em", fontWeight: 700 }}>● NOW</span>}
                      </div>
                      <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>Avg monthly saving target</div>
                      {editingGoal === q ? (
                        <input autoFocus type="number" defaultValue={target}
                          onBlur={(e) => { setGoals(g => ({ ...g, quarterSavings: { ...g.quarterSavings, [q]: Number(e.target.value) } })); setEditingGoal(null); }}
                          onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
                          style={{ background: "#1a1a24", border: `1px solid ${C.purple}`, borderRadius: 4, color: C.purpleLight, fontFamily: "JetBrains Mono", fontSize: 16, padding: "4px 8px", width: "100%", marginBottom: 12 }}
                        />
                      ) : (
                        <div onClick={() => setEditingGoal(q)} style={{ fontFamily: "JetBrains Mono", fontSize: 18, fontWeight: 600, color: C.text, marginBottom: 12, cursor: "pointer", borderBottom: `1px dashed ${C.textDim}`, paddingBottom: 2, display: "inline-block" }}>
                          {fmt(target)}
                        </div>
                      )}
                      <div style={{ background: C.border, borderRadius: 4, height: 6, overflow: "hidden", marginBottom: 8 }}>
                        <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: pct >= 100 ? C.green : C.purple, transition: "width 0.4s ease" }} />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: pct >= 100 ? C.green : C.textMuted }}>{fmt(Math.round(avg))}</span>
                        <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: C.textDim }}>{pct.toFixed(0)}%</span>
                      </div>
                      <div style={{ fontSize: 10, color: C.textMuted, marginTop: 6 }}>{qMs.length} month{qMs.length !== 1 ? "s" : ""} tracked</div>
                    </div>
                  );
                })}
              </div>

              {/* Year summary */}
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
                <div style={{ fontSize: 11, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 700, marginBottom: 14 }}>Annual Savings Summary ({`20${currentYearKey}`})</div>
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                  {[
                    ["YTD Avg Monthly Saving", fmt(Math.round(ytdMonths.length > 0 ? (ytdIncome - ytdExpenses) / ytdMonths.length : 0)), C.text],
                    ["Total Saved YTD", fmt(ytdIncome - ytdExpenses), ytdIncome - ytdExpenses >= 0 ? C.green : C.red],
                    ["Months Tracked", `${ytdMonths.length} / 12`, C.textMuted],
                  ].map(([l,v,c]) => (
                    <div key={l} style={{ background: C.surface, borderRadius: 10, padding: "14px 18px", border: `1px solid ${C.border}`, flex: 1, minWidth: 160 }}>
                      <div style={{ fontSize: 10, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{l}</div>
                      <div style={{ fontFamily: "JetBrains Mono", fontSize: 17, color: c, fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Net Worth Goal — Split */}
            <Card>
              <SecHead title="Net Worth Goal Progress" accent={C.purple} />

              {/* Total bar */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Total Net Worth Target</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, color: C.textMuted }}>Current: {fmt(networthTotal)}</span>
                    <span style={{ fontSize: 11, color: C.textMuted }}>·</span>
                    <span style={{ fontSize: 11, color: C.textMuted }}>Goal:</span>
                    <EditCell value={goals.networthTarget} onChange={(v) => setGoals(g => ({ ...g, networthTarget: v }))} />
                  </div>
                </div>
                <ProgressBar value={networthTotal} target={goals.networthTarget} color={C.purple} />
              </div>

              {/* Three individual asset goal tracks */}
              {(() => {
                const cashVal = cur.networth?.["Business Account"] || 0;
                const cryptoVal = cur.networth?.Crypto || 0;
                const otherVal = cur.networth?.PFL || 0;
                const tracks = [
                  { key: "cashTarget",  label: "Cash (Business Account)", current: cashVal,  color: C.green,      accent: "#10d9a022" },
                  { key: "cryptoTarget", label: "Crypto Portfolio",        current: cryptoVal, color: C.purpleLight, accent: "#a78bfa22" },
                  { key: "otherTarget",  label: "Other Assets (PFL + more)", current: otherVal,  color: C.amber,     accent: "#f59e0b22" },
                ];
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
                    {tracks.map(({ key, label, current, color, accent }) => {
                      const target = goals.networthSplit[key];
                      const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
                      return (
                        <div key={key} style={{ background: accent, border: `1px solid ${color}33`, borderRadius: 12, padding: 18 }}>
                          <div style={{ fontSize: 10, color, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>{label}</div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
                            <div>
                              <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 4 }}>Current</div>
                              <div style={{ fontFamily: "JetBrains Mono", fontSize: 20, color, fontWeight: 600 }}>{fmt(current)}</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 4 }}>Goal</div>
                              <EditCell value={target} onChange={(v) => setGoals(g => ({ ...g, networthSplit: { ...g.networthSplit, [key]: v } }))} />
                            </div>
                          </div>
                          <div style={{ background: "#00000033", borderRadius: 4, height: 7, overflow: "hidden", marginBottom: 6 }}>
                            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: color, transition: "width 0.4s ease" }} />
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: pct >= 100 ? C.green : C.textMuted }}>{pct.toFixed(0)}% of goal</span>
                            <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: C.textDim }}>{fmt(Math.max(0, target - current))} to go</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Other Assets Notes */}
              <div style={{ background: C.surface, border: `1px solid ${C.amber}33`, borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 11, color: C.amber, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>
                  Other Assets — Notes
                </div>
                <textarea
                  value={goals.networthSplit.otherNotes}
                  onChange={(e) => setGoals(g => ({ ...g, networthSplit: { ...g.networthSplit, otherNotes: e.target.value } }))}
                  placeholder="Specify your other assets here… e.g. PFL balance, property, vehicle value, investments, retirement annuities, etc."
                  rows={4}
                  style={{
                    width: "100%", background: "transparent", border: `1px solid ${C.border}`,
                    borderRadius: 8, color: C.textMuted, fontFamily: "'Syne'", fontSize: 12,
                    padding: "10px 12px", resize: "vertical", lineHeight: 1.6,
                  }}
                />
              </div>

              {/* Summary strip */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 20 }}>
                {[
                  ["Total Net Worth", fmt(networthTotal), C.purple],
                  ["Total Goal", fmt(goals.networthTarget), C.purpleLight],
                  ["Still Needed", fmt(Math.max(0, goals.networthTarget - networthTotal)), C.amber],
                  ["% Achieved", `${goals.networthTarget > 0 ? ((networthTotal/goals.networthTarget)*100).toFixed(1) : 0}%`, C.green],
                ].map(([l,v,c]) => (
                  <div key={l} style={{ background: C.surface, borderRadius: 10, padding: 16, border: `1px solid ${C.border}` }}>
                    <div style={{ fontSize: 10, color: C.textMuted, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>{l}</div>
                    <div style={{ fontFamily: "JetBrains Mono", fontSize: 17, color: c, fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
