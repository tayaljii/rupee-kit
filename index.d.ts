export function formatINR(amount: number | string, options?: { symbol?: boolean }): string;
export function formatCompact(amount: number, options?: { digits?: number }): string;
export function toPaise(amount: number | string): number;
export function fromPaise(paise: number): number;

export function numberToWords(n: number): string;
export function amountInWords(amount: number | string, options?: { suffix?: string }): string;

export const STATE_CODES: Record<string, string>;
export const GST_RATES: number[];

export interface GstSplit {
  taxable: number;
  rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax: number;
  total: number;
}

export function splitGst(input: {
  amount: number | string;
  rate: number;
  inclusive?: boolean;
  interState?: boolean;
}): GstSplit;

export function isInterState(supplierState: string | number, placeOfSupply: string | number): boolean;
export function gstinCheckDigit(first14: string): string;

export type GstinResult =
  | { valid: true; gstin: string; stateCode: string; state: string; pan: string; entityNumber: string }
  | { valid: false; reason: string };

export function validateGstin(input: string): GstinResult;

export type PanResult = { valid: true; pan: string; holder: string } | { valid: false; reason: string };
export function validatePan(input: string): PanResult;

export interface FinancialYear {
  label: string;
  short: string;
  start: Date;
  end: Date;
}

export function financialYear(date?: Date | string | number): FinancialYear;
export function fyQuarter(date?: Date | string | number): 1 | 2 | 3 | 4;
export function invoiceNumber(
  seq: number,
  options?: { prefix?: string; date?: Date; pad?: number }
): string;
