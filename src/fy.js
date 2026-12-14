export function financialYear(date = new Date()) {
  const d = new Date(date);
  const startYear = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, "0");

  return {
    label: `${startYear}-${endShort}`,
    short: `FY${String(startYear % 100).padStart(2, "0")}${endShort}`,
    start: new Date(startYear, 3, 1),
    end: new Date(startYear + 1, 2, 31, 23, 59, 59, 999),
  };
}

export function fyQuarter(date = new Date()) {
  const month = new Date(date).getMonth();
  return Math.floor(((month + 9) % 12) / 3) + 1;
}

export function invoiceNumber(seq, { prefix = "INV", date = new Date(), pad = 4 } = {}) {
  const { label } = financialYear(date);
  const id = `${prefix}/${label}/${String(seq).padStart(pad, "0")}`;
  if (id.length > 16) {
    throw new RangeError(`"${id}" is longer than the 16 characters GST allows on an invoice`);
  }
  return id;
}
