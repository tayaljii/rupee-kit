import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatINR,
  formatCompact,
  amountInWords,
  numberToWords,
  splitGst,
  validateGstin,
  gstinCheckDigit,
  validatePan,
  financialYear,
  fyQuarter,
  invoiceNumber,
} from "../src/index.js";

test("formats with lakh grouping", () => {
  assert.equal(formatINR(1234567.5), "₹12,34,567.50");
  assert.equal(formatINR(1234567.5, { symbol: false }), "12,34,567.50");
});

test("compact amounts", () => {
  assert.equal(formatCompact(25000000), "₹2.5 Cr");
  assert.equal(formatCompact(450000), "₹4.5 L");
  assert.equal(formatCompact(-1200), "-₹1.2 K");
  assert.equal(formatCompact(999), "₹999");
});

test("numbers to words, Indian style", () => {
  assert.equal(numberToWords(0), "Zero");
  assert.equal(numberToWords(105), "One Hundred Five");
  assert.equal(numberToWords(1234567), "Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven");
  assert.equal(numberToWords(10000000), "One Crore");
  assert.equal(numberToWords(12340000000), "One Thousand Two Hundred Thirty Four Crore");
});

test("amount in words with paise", () => {
  assert.equal(amountInWords(1), "One Rupee Only");
  assert.equal(amountInWords(2500.75), "Two Thousand Five Hundred Rupees and Seventy Five Paise Only");
  assert.equal(amountInWords(10.1, { suffix: "" }), "Ten Rupees and Ten Paise");
});

test("gst on an exclusive amount, same state", () => {
  assert.deepEqual(splitGst({ amount: 1000, rate: 18 }), {
    taxable: 1000, rate: 18, cgst: 90, sgst: 90, igst: 0, tax: 180, total: 1180,
  });
});

test("gst backed out of an inclusive amount", () => {
  const r = splitGst({ amount: 1180, rate: 18, inclusive: true });
  assert.equal(r.taxable, 1000);
  assert.equal(r.tax, 180);
});

test("odd paise still add back up", () => {
  const r = splitGst({ amount: 99.99, rate: 5 });
  assert.equal(Math.round((r.cgst + r.sgst) * 100), Math.round(r.tax * 100));
  assert.equal(Math.round((r.taxable + r.tax) * 100), Math.round(r.total * 100));
});

test("inter-state uses igst", () => {
  const r = splitGst({ amount: 500, rate: 12, interState: true });
  assert.equal(r.igst, 60);
  assert.equal(r.cgst, 0);
});

test("gstin check digit", () => {
  const body = "27AAPFU0939F1Z";
  const good = body + gstinCheckDigit(body);
  const result = validateGstin(good.toLowerCase());
  assert.equal(result.valid, true);
  assert.equal(result.state, "Maharashtra");
  assert.equal(result.pan, "AAPFU0939F");

  const bad = body + (good[14] === "A" ? "B" : "A");
  assert.equal(validateGstin(bad).valid, false);
  assert.equal(validateGstin("12345").valid, false);
  assert.equal(validateGstin("28AAPFU0939F1ZV").valid, false);
});

test("pan", () => {
  assert.deepEqual(validatePan("abcpe1234f"), { valid: true, pan: "ABCPE1234F", holder: "Individual" });
  assert.equal(validatePan("ABCXE1234F").valid, false);
});

test("financial year runs April to March", () => {
  assert.equal(financialYear(new Date(2026, 2, 31)).label, "2025-26");
  assert.equal(financialYear(new Date(2026, 3, 1)).label, "2026-27");
  assert.equal(financialYear(new Date(2026, 3, 1)).short, "FY2627");
  assert.equal(fyQuarter(new Date(2026, 3, 15)), 1);
  assert.equal(fyQuarter(new Date(2026, 11, 15)), 3);
  assert.equal(fyQuarter(new Date(2027, 0, 15)), 4);
});

test("invoice numbers fit in 16 characters", () => {
  assert.equal(invoiceNumber(7, { date: new Date(2026, 5, 1) }), "INV/2026-27/0007");
  assert.throws(() => invoiceNumber(7, { prefix: "INVOICE" }), RangeError);
});
