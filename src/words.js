const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowHundred(n) {
  if (n < 20) return ONES[n];
  return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(" ");
}

function belowThousand(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts = [];
  if (hundreds) parts.push(`${ONES[hundreds]} Hundred`);
  if (rest) parts.push(belowHundred(rest));
  return parts.join(" ");
}

export function numberToWords(n) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "Zero";

  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;

  const parts = [];
  if (crore) parts.push(`${numberToWords(crore)} Crore`);
  if (lakh) parts.push(`${belowHundred(lakh)} Lakh`);
  if (thousand) parts.push(`${belowHundred(thousand)} Thousand`);
  if (rest) parts.push(belowThousand(rest));
  return parts.join(" ");
}

export function amountInWords(amount, { suffix = "Only" } = {}) {
  const paiseTotal = Math.round(Math.abs(Number(amount)) * 100);
  if (!Number.isFinite(paiseTotal)) throw new TypeError(`Not a number: ${amount}`);

  const rupees = Math.floor(paiseTotal / 100);
  const paise = paiseTotal % 100;

  let out = `${numberToWords(rupees)} ${rupees === 1 ? "Rupee" : "Rupees"}`;
  if (paise) out += ` and ${belowHundred(paise)} Paise`;
  if (Number(amount) < 0) out = `Minus ${out}`;
  return suffix ? `${out} ${suffix}` : out;
}
