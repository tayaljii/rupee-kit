const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const plain = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatINR(amount, { symbol = true } = {}) {
  const n = Number(amount);
  if (!Number.isFinite(n)) throw new TypeError(`Not a number: ${amount}`);
  return symbol ? inr.format(n) : plain.format(n);
}

export function formatCompact(amount, { digits = 2 } = {}) {
  const n = Number(amount);
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  const trim = (v) => String(Number(v.toFixed(digits)));

  if (abs >= 1e7) return `${sign}₹${trim(abs / 1e7)} Cr`;
  if (abs >= 1e5) return `${sign}₹${trim(abs / 1e5)} L`;
  if (abs >= 1e3) return `${sign}₹${trim(abs / 1e3)} K`;
  return `${sign}₹${trim(abs)}`;
}

export function toPaise(amount) {
  return Math.round(Number(amount) * 100);
}

export function fromPaise(paise) {
  return paise / 100;
}
