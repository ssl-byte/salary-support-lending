// Salary Support Lending calculator (client-side only)
// Logic:
// Repayment cap = 25% of salary per payday.
// For each tier, max loan is the largest loan where (loan*(1+rate))/n <= cap.
// We round DOWN to the nearest 500 VT.

const TIERS = [
  { key: "A", label: "Tier A", n: 1, rate: 0.20, period: "1 payment (next payday)" },
  { key: "B", label: "Tier B", n: 2, rate: 0.15, period: "2 payments (next 2 paydays)" },
  { key: "C", label: "Tier C", n: 4, rate: 0.10, period: "4 payments (next 4 paydays)" },
  { key: "D", label: "Tier D", n: 6, rate: 0.05, period: "6 payments (next 6 paydays)" },
];

const salaryInput = document.getElementById("salary");
const nextPayday = document.getElementById("nextPayday");
const tiersBody = document.getElementById("tiersBody");
const ruleAOk = document.getElementById("ruleAOk");
const ruleAOff = document.getElementById("ruleAOff");
const yearEl = document.getElementById("year");
yearEl.textContent = new Date().getFullYear();

const applyBtn = document.getElementById("applyBtn");
const repeatBtn = document.getElementById("repeatBtn");
const msgBtn = document.getElementById("msgBtn");

// TODO: replace these with your real links
applyBtn.href = "https://example.com/apply";
msgBtn.href = "https://wa.me/0000000000"; // WhatsApp number in international format, no +

// Helpers
function parseVt(value){
  const cleaned = String(value || "").replace(/[^0-9]/g, "");
  return cleaned ? Number(cleaned) : 0;
}

function formatVt(n){
  return (n || 0).toLocaleString("en-US");
}

function roundDownTo500(n){
  return Math.floor(n / 500) * 500;
}

function repaymentPerPayday(loan, rate, n){
  const total = loan * (1 + rate);
  return total / n;
}

function maxLoanForTier(cap, rate, n){
  // loan <= cap*n/(1+rate)
  const raw = (cap * n) / (1 + rate);
  return roundDownTo500(raw);
}

function isTierAAvailable(days){
  return days <= 14;
}

function render(){
  const salary = parseVt(salaryInput.value);
  const days = Number(nextPayday.value || 14);
  const cap = salary * 0.25;

  const tierAOn = isTierAAvailable(days);
  ruleAOk.style.display = tierAOn ? "block" : "none";
  ruleAOff.style.display = tierAOn ? "none" : "block";

  tiersBody.innerHTML = "";

  TIERS.forEach((t) => {
    const available = (t.key !== "A") || tierAOn;
    const loan = salary > 0 ? maxLoanForTier(cap, t.rate, t.n) : 0;
    const repay = loan > 0 ? repaymentPerPayday(loan, t.rate, t.n) : 0;

    const tr = document.createElement("tr");

    // Tier cell with badge
    const tdTier = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "badge " + (available ? "eligible" : "not");
    badge.innerHTML = available ? `✓ Eligible <small>${t.label}</small>` : `Not available <small>${t.label}</small>`;
    tdTier.appendChild(badge);

    const tdPeriod = document.createElement("td");
    tdPeriod.textContent = t.period;

    const tdRate = document.createElement("td");
    tdRate.textContent = Math.round(t.rate * 100) + "%";

    const tdLoan = document.createElement("td");
    tdLoan.className = "num";
    tdLoan.textContent = available ? formatVt(loan) : "—";

    const tdRepay = document.createElement("td");
    tdRepay.className = "num";
    tdRepay.textContent = available ? formatVt(Math.round(repay)) : "—";

    tr.append(tdTier, tdPeriod, tdRate, tdLoan, tdRepay);
    tiersBody.appendChild(tr);
  });
}

// UI niceties: keep salary formatted while typing (optional, simple)
salaryInput.addEventListener("input", () => {
  const val = parseVt(salaryInput.value);
  salaryInput.value = val ? String(val) : "";
  render();
});
nextPayday.addEventListener("change", render);

repeatBtn.addEventListener("click", () => {
  salaryInput.value = "";
  nextPayday.value = "14";
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

render();
