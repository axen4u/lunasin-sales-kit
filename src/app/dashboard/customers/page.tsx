import prisma from "@/lib/prisma";
import { calculateTransaction } from "@/lib/finance-calc";
import CustomersClient from "./CustomersClient";

export const revalidate = 0; // Fresh database query always

export default async function CustomersPage() {
  // Fetch active customers
  const customers = await prisma.customer.findMany({
    where: { is_deleted: false },
    include: {
      transactions: {
        include: {
          items: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  // Map and compute totals for each customer
  const formattedCustomers = customers.map((c) => {
    let totalPiutang = 0;

    for (const tx of c.transactions) {
      if (tx.status === "Piutang") {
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

        totalPiutang += calc.receivableAmount;
      }
    }

    return {
      id: c.id,
      name: c.name,
      discount_lm: c.discount_lm,
      discount_br: c.discount_br,
      threshold_bonus: Number(c.threshold_bonus),
      totalPiutang,
    };
  });

  return <CustomersClient initialCustomers={formattedCustomers} />;
}
