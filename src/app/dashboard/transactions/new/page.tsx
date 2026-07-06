import prisma from "@/lib/prisma";
import NewTransactionClient from "./NewTransactionClient";

export const revalidate = 0; // Fresh database query always

export default async function NewTransactionPage() {
  // Fetch active customers with transactions for bonus calculation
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

  // Fetch active products
  const products = await prisma.product.findMany({
    where: { is_deleted: false },
    orderBy: { name: "asc" },
  });

  const formattedCustomers = customers.map((c) => {
    let totalOmzetLunas = 0;
    let bonusGiven = 0;

    for (const tx of c.transactions) {
      if (tx.is_bonus) {
        bonusGiven += 1;
        continue;
      }
      if (tx.status === "Lunas") {
        for (const item of tx.items) {
          // Sequentially apply cascading discounts
          let finalPrice = Number(item.unit_price);
          for (const d of item.discount_applied) {
            if (d > 0) {
              finalPrice = finalPrice * (1 - d / 100);
            }
          }
          totalOmzetLunas += finalPrice * item.qty;
        }
      }
    }

    const thresholdVal = Number(c.threshold_bonus);
    const totalEarned = thresholdVal > 0 ? Math.floor(totalOmzetLunas / thresholdVal) : 0;
    const available = Math.max(0, totalEarned - bonusGiven);

    return {
      id: c.id,
      name: c.name,
      discount_lm: c.discount_lm,
      discount_br: c.discount_br,
      threshold_bonus: thresholdVal,
      bonusAvailable: available,
    };
  });

  const formattedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    base_price: Number(p.base_price),
  }));

  return (
    <div className="space-y-stack-lg max-w-[1200px] mx-auto pb-32">
      {/* Top Header */}
      <div className="flex items-center gap-2 border-b border-outline-variant pb-6 mb-6">
        <div>
          <h2 className="text-headline-md font-bold text-primary font-headline-md">Buat Transaksi Baru</h2>
          <p className="text-body-sm text-on-surface-variant">Form entri transaksi dinamis dengan kalkulasi diskon bertingkat otomatis.</p>
        </div>
      </div>

      <NewTransactionClient
        customers={formattedCustomers}
        products={formattedProducts}
      />
    </div>
  );
}
