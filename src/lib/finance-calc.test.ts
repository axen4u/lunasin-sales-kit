import {
  calculateCascadingDiscount,
  calculateLineItem,
  calculateTransaction,
  calculateCustomerBonus,
} from "./finance-calc";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`✓ Pass: ${message}`);
}

function runTests() {
  console.log("Starting Financial Math Unit Tests...");

  // 1. Cascading Discount tests
  // Base 100, discounts [20, 20, 10] -> 100 * 0.8 * 0.8 * 0.9 = 57.6
  const discount1 = calculateCascadingDiscount(100, [20, 20, 10]);
  assert(Math.abs(discount1 - 57.6) < 1e-9, "Cascading discount [20, 20, 10] matches 57.6");

  const discount2 = calculateCascadingDiscount(100000, [10, 5]);
  // 100000 * 0.9 * 0.95 = 85500
  assert(discount2 === 85500, "Cascading discount [10, 5] matches 85500");

  const discount3 = calculateCascadingDiscount(250000, []);
  assert(discount3 === 250000, "Empty discount array returns base price");

  // 2. Line Item calculations
  // Non-bonus item
  const itemInput = {
    basePrice: 250000,
    costPrice: 100000,
    qty: 10,
    discounts: [20, 20, 10], // net unit price = 144000
  };
  const line1 = calculateLineItem(itemInput, false);
  assert(line1.netUnitPrice === 144000, "Net unit price calculation matches");
  assert(line1.netTotalPrice === 1440000, "Net total price matches");
  assert(line1.lineOmzet === 1440000, "Non-bonus line omzet matches total");
  assert(line1.lineLaba === 440000, "Line laba matches (144k - 100k) * 10");

  // Bonus item
  const line2 = calculateLineItem(itemInput, true);
  assert(line2.netUnitPrice === 0, "Bonus item net unit price is 0");
  assert(line2.netTotalPrice === 0, "Bonus item net total price is 0");
  assert(line2.lineOmzet === 0, "Bonus item line omzet is 0");
  assert(line2.lineLaba === 0, "Bonus item cost ignored, line laba is 0");

  // 3. Transaction calculations
  const txInputLunas = {
    status: "Lunas",
    isBonus: false,
    ongkir: 150000,
    items: [
      { basePrice: 250000, costPrice: 100000, qty: 10, discounts: [20, 20, 10] }, // Omzet = 1440000, Laba = 440000
      { basePrice: 45000, costPrice: 20000, qty: 20, discounts: [10, 5] },       // Net unit = 38475, Omzet = 769500, Laba = 369500
    ],
  };

  const tx1 = calculateTransaction(txInputLunas);
  // subtotalOmzet = 1440000 + 769500 = 2209500
  // grandTotalOwed = 2209500 + 150000 = 2359500
  // recognizedOmzet = 2209500 (since Lunas)
  // recognizedLaba = 440000 + 369500 = 809500 (since Lunas)
  // receivableAmount = 0 (since Lunas)
  assert(tx1.subtotalOmzet === 2209500, "Lunas subtotal omzet is correct");
  assert(tx1.grandTotalOwed === 2359500, "Lunas grand total owed is correct");
  assert(tx1.recognizedOmzet === 2209500, "Lunas recognized omzet matches subtotal");
  assert(tx1.recognizedLaba === 809500, "Lunas recognized laba matches sum of profits");
  assert(tx1.receivableAmount === 0, "Lunas receivable amount is 0");

  const txInputPiutang = {
    ...txInputLunas,
    status: "Piutang",
  };
  const tx2 = calculateTransaction(txInputPiutang);
  assert(tx2.recognizedOmzet === 0, "Piutang recognized omzet is 0 (cash basis)");
  assert(tx2.recognizedLaba === 0, "Piutang recognized laba is 0 (cash basis)");
  assert(tx2.receivableAmount === 2359500, "Piutang receivable amount equals grand total (subtotal + ongkir)");

  // 4. Customer Bonus calculations
  // Total Omzet Lunas = 50.2M, threshold = 20M, bonus given = 1
  const bonus1 = calculateCustomerBonus(50200000, 20000000, 1);
  assert(bonus1.totalEarned === 2, "Bonus total earned is floor(50.2M / 20M) = 2");
  assert(bonus1.available === 1, "Bonus available is 2 - 1 = 1");

  console.log("All Financial Math Unit Tests Passed Successfully!");
}

runTests();
