/**
 * Core Financial Calculations for HL Lunas
 * Follows strict Cash Basis and Cascading Discount rules.
 */

/**
 * Calculates cascading discount sequentially.
 * Formula: Harga Akhir = Harga Base * (1 - d1/100) * (1 - d2/100) * ...
 * Do not round intermediate steps.
 */
export function calculateCascadingDiscount(basePrice: number, discounts: number[]): number {
  let finalPrice = basePrice;
  for (const d of discounts) {
    if (d > 0) {
      finalPrice = finalPrice * (1 - d / 100);
    }
  }
  return finalPrice;
}

export interface LineItemInput {
  basePrice: number;       // Product base price
  costPrice: number;       // Product cost price (modal)
  qty: number;             // Quantity
  discounts: number[];     // Custom cascading discounts list
}

export interface LineItemCalculation {
  netUnitPrice: number;    // Price after cascading discounts (0 if bonus)
  netTotalPrice: number;   // netUnitPrice * qty (0 if bonus)
  lineOmzet: number;       // 0 if bonus, else netTotalPrice
  lineLaba: number;        // 0 if bonus, else (netUnitPrice - costPrice) * qty
}

/**
 * Calculate financial totals for a single line item.
 * If isBonus is true, the item is free: Omzet is 0 and cost does not reduce business profit.
 */
export function calculateLineItem(item: LineItemInput, isBonus: boolean): LineItemCalculation {
  if (isBonus) {
    return {
      netUnitPrice: 0,
      netTotalPrice: 0,
      lineOmzet: 0,
      lineLaba: 0, // Cost price is ignored for bonus items, ensuring it doesn't reduce Laba HL
    };
  }

  const netUnitPrice = calculateCascadingDiscount(item.basePrice, item.discounts);
  const netTotalPrice = netUnitPrice * item.qty;
  const lineOmzet = netTotalPrice;
  const lineLaba = (netUnitPrice - item.costPrice) * item.qty;

  return {
    netUnitPrice,
    netTotalPrice,
    lineOmzet,
    lineLaba,
  };
}

export interface TransactionCalculationInput {
  status: string;           // "Draft", "Piutang", "Lunas"
  isBonus: boolean;         // If transaction is a bonus
  ongkir: number;           // Shipping cost
  items: LineItemInput[];   // Items inside transaction
}

export interface TransactionCalculationResult {
  subtotalOmzet: number;    // Sum of item omzet
  grandTotalOwed: number;   // subtotalOmzet + ongkir
  recognizedOmzet: number;  // subtotalOmzet if Lunas, else 0
  recognizedLaba: number;   // sum of item laba if Lunas, else 0
  receivableAmount: number; // grandTotalOwed if Piutang, else 0
}

/**
 * Aggregates all line items to calculate transaction-level totals.
 * Obeys Cash Basis rules (recognized omzet/laba are 0 if transaction is not Lunas).
 */
export function calculateTransaction(tx: TransactionCalculationInput): TransactionCalculationResult {
  let subtotalOmzet = 0;
  let totalLaba = 0;

  for (const item of tx.items) {
    const calc = calculateLineItem(item, tx.isBonus);
    subtotalOmzet += calc.lineOmzet;
    totalLaba += calc.lineLaba;
  }

  const grandTotalOwed = subtotalOmzet + tx.ongkir;

  // Cash Basis rule: Omzet & Laba only recognized if status is Lunas
  const isLunas = tx.status === "Lunas";
  const recognizedOmzet = isLunas ? subtotalOmzet : 0;
  const recognizedLaba = isLunas ? totalLaba : 0;

  // Receivable (Piutang) is outstanding if status is Piutang
  const receivableAmount = tx.status === "Piutang" ? grandTotalOwed : 0;

  return {
    subtotalOmzet,
    grandTotalOwed,
    recognizedOmzet,
    recognizedLaba,
    receivableAmount,
  };
}

/**
 * Calculates customer bonus statistics.
 * Formula: floor(Total Omzet Lunas / thresholdBonus) - Bonus yang Sudah Diberikan
 */
export function calculateCustomerBonus(
  totalOmzetLunas: number,
  thresholdBonus: number,
  bonusesGivenCount: number
): {
  totalEarned: number;
  available: number;
} {
  if (thresholdBonus <= 0) {
    return { totalEarned: 0, available: 0 };
  }

  const totalEarned = Math.floor(totalOmzetLunas / thresholdBonus);
  const available = Math.max(0, totalEarned - bonusesGivenCount);

  return {
    totalEarned,
    available,
  };
}
