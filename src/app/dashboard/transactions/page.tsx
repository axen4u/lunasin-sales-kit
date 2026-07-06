import prisma from "@/lib/prisma";
import { calculateTransaction } from "@/lib/finance-calc";
import TransactionsClient from "./TransactionsClient";

export const revalidate = 0; // Fresh database query always

export default async function TransactionsPage() {
  const transactions = await prisma.transaction.findMany({
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: { date: "desc" },
  });

  // Calculate and format for client component
  const formattedTransactions = transactions.map((tx) => {
    const itemsInput = tx.items.map((item) => ({
      basePrice: Number(item.unit_price),
      costPrice: Number(item.cost_price),
      qty: item.qty,
      discounts: item.discount_applied,
    }));

    const calc = calculateTransaction({
      status: tx.status,
      isBonus: tx.is_bonus,
      ongkir: Number(tx.ongkir),
      items: itemsInput,
    });

    return {
      id: tx.id,
      bon_number: tx.bon_number,
      date: tx.date,
      status: tx.status,
      settlement_date: tx.settlement_date,
      is_bonus: tx.is_bonus,
      ongkir: Number(tx.ongkir),
      description: tx.description,
      customerName: tx.customer.name,
      amountOwed: calc.grandTotalOwed,
      recognizedOmzet: calc.recognizedOmzet,
      itemsCount: tx.items.reduce((sum, item) => sum + item.qty, 0),
      items: tx.items.map((item) => ({
        id: item.id,
        productName: item.product.name,
        productType: item.product.type,
        qty: item.qty,
        unitPrice: Number(item.unit_price),
        discountApplied: item.discount_applied,
        netUnitPrice: Number(item.net_unit_price),
        netTotalPrice: Number(item.net_total_price),
      })),
    };
  });

  return <TransactionsClient initialTransactions={formattedTransactions} />;
}
