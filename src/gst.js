export const STATE_CODES = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "25": "Daman and Diu",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
  "97": "Other Territory",
  "99": "Centre Jurisdiction",
};

export const GST_RATES = [0, 0.25, 3, 5, 12, 18, 28, 40];

const round2 = (n) => Math.round(n * 100) / 100;

export function splitGst({ amount, rate, inclusive = false, interState = false }) {
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new TypeError(`Not a number: ${amount}`);
  if (!(rate >= 0)) throw new RangeError(`Bad GST rate: ${rate}`);

  const taxable = inclusive ? round2((value * 100) / (100 + rate)) : round2(value);
  const total = inclusive ? round2(value) : round2(value + (value * rate) / 100);
  const tax = round2(total - taxable);

  if (interState) {
    return { taxable, rate, cgst: 0, sgst: 0, igst: tax, tax, total };
  }

  // Halve in paise so cgst + sgst always adds back to the tax exactly
  const taxPaise = Math.round(tax * 100);
  const cgst = Math.floor(taxPaise / 2) / 100;
  const sgst = round2(tax - cgst);
  return { taxable, rate, cgst, sgst, igst: 0, tax, total };
}

export function isInterState(supplierState, placeOfSupply) {
  return String(supplierState).padStart(2, "0") !== String(placeOfSupply).padStart(2, "0");
}

const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_SHAPE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function gstinCheckDigit(first14) {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = CHARSET.indexOf(first14[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return CHARSET[(36 - (sum % 36)) % 36];
}

export function validateGstin(input) {
  const gstin = String(input ?? "").trim().toUpperCase();

  if (gstin.length !== 15) return { valid: false, reason: "GSTIN must be 15 characters" };
  if (!GSTIN_SHAPE.test(gstin)) return { valid: false, reason: "GSTIN format is wrong" };

  const stateCode = gstin.slice(0, 2);
  if (!STATE_CODES[stateCode]) return { valid: false, reason: `Unknown state code ${stateCode}` };

  if (gstinCheckDigit(gstin) !== gstin[14]) {
    return { valid: false, reason: "Check digit does not match" };
  }

  return {
    valid: true,
    gstin,
    stateCode,
    state: STATE_CODES[stateCode],
    pan: gstin.slice(2, 12),
    entityNumber: gstin[12],
  };
}

const PAN_HOLDERS = {
  P: "Individual",
  C: "Company",
  H: "Hindu Undivided Family",
  F: "Firm",
  A: "Association of Persons",
  T: "Trust",
  B: "Body of Individuals",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government",
};

export function validatePan(input) {
  const pan = String(input ?? "").trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) return { valid: false, reason: "PAN format is wrong" };
  const holder = PAN_HOLDERS[pan[3]];
  if (!holder) return { valid: false, reason: `Unknown holder type ${pan[3]}` };
  return { valid: true, pan, holder };
}
