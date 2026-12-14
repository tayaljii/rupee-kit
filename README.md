# rupee-kit

Small, dependency-free helpers for the boring parts of Indian billing: formatting rupees, writing the amount in words, splitting GST, checking a GSTIN or PAN, and working out the financial year.

I kept rewriting these for every invoice and quotation screen I built, so here they are in one place.

## Install

```bash
npm install rupee-kit
```

## Usage

```js
import {
  formatINR,
  formatCompact,
  amountInWords,
  splitGst,
  validateGstin,
  validatePan,
  financialYear,
  invoiceNumber,
} from "rupee-kit";

formatINR(1234567.5);         // "₹12,34,567.50"
formatCompact(25000000);      // "₹2.5 Cr"

amountInWords(2500.75);
// "Two Thousand Five Hundred Rupees and Seventy Five Paise Only"

splitGst({ amount: 1000, rate: 18 });
// { taxable: 1000, rate: 18, cgst: 90, sgst: 90, igst: 0, tax: 180, total: 1180 }

splitGst({ amount: 1180, rate: 18, inclusive: true, interState: true });
// { taxable: 1000, ..., igst: 180, total: 1180 }

validateGstin("27AAPFU0939F1ZV");
// { valid: true, state: "Maharashtra", pan: "AAPFU0939F", ... }

validatePan("ABCPE1234F");    // { valid: true, holder: "Individual", ... }

financialYear(new Date("2026-02-10")).label;  // "2025-26"
invoiceNumber(42);            // "INV/2026-27/0042"
```

## What's in it

| Function | What it does |
| --- | --- |
| `formatINR(n)` | ₹ with lakh/crore comma grouping |
| `formatCompact(n)` | `₹4.5 L`, `₹2.5 Cr` for dashboards and cards |
| `amountInWords(n)` | Rupees and paise in words, as printed on invoices and cheques |
| `numberToWords(n)` | Same, for any whole number |
| `splitGst({...})` | Taxable value, CGST/SGST or IGST and total, inclusive or exclusive. CGST + SGST always add up to the tax to the paisa |
| `isInterState(a, b)` | Whether two state codes mean IGST |
| `validateGstin(s)` | Format, state code and check digit, plus the PAN inside it |
| `validatePan(s)` | Format and holder type (individual, company, firm…) |
| `financialYear(d)` | `{ label: "2026-27", short: "FY2627", start, end }` |
| `fyQuarter(d)` | 1 to 4, April to March |
| `invoiceNumber(seq)` | `INV/2026-27/0042`, and refuses anything over GST's 16 character limit |

TypeScript types are included.

## Notes

- A valid GSTIN check digit only means the number is well formed. To know it is actually registered you still need the GST portal.
- Rounding is done to 2 decimals per line. If your invoices round at the total instead, sum the `taxable` values and call `splitGst` once.

## Tests

```bash
npm test
```

## License

MIT
