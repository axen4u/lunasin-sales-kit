import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean database
  await prisma.transactionItem.deleteMany({});
  await prisma.transaction.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.customer.deleteMany({});

  // Seed Customers with generic Retail names
  const customer1 = await prisma.customer.create({
    data: {
      name: "Toko Makmur Jaya",
      discount_lm: [20.0, 20.0, 10.0],
      discount_br: [10.0, 5.0],
      threshold_bonus: 20000000, // Rp 20 Million
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: "Toko Harapan Baru",
      discount_lm: [10.0],
      discount_br: [5.0],
      threshold_bonus: 10000000, // Rp 10 Million
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: "Toko Bersaudara",
      discount_lm: [],
      discount_br: [],
      threshold_bonus: 15000000, // Rp 15 Million
    },
  });

  // Seed generic products (LM: Leather Goods, BR: Apparel/Tees)
  const product1 = await prisma.product.create({
    data: {
      name: "Tas Kulit Premium",
      type: "LM",
      base_price: 250000,
      cost_price: 100000,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: "Kaos Polos Cotton",
      type: "BR",
      base_price: 45000,
      cost_price: 20000,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: "Sepatu Kulit Formal",
      type: "LM",
      base_price: 1250000,
      cost_price: 500000,
    },
  });

  // Seed transactions
  // June 2026 - Lunas
  const tx1 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88215",
      date: new Date("2026-06-10T10:00:00Z"),
      customer_id: customer1.id,
      status: "Lunas",
      settlement_date: new Date("2026-06-12T15:00:00Z"),
      ongkir: 0,
      description: "Invoice Pelunasan Toko Makmur",
    },
  });

  // Add items for June transaction
  await prisma.transactionItem.create({
    data: {
      transaction_id: tx1.id,
      product_id: product3.id,
      qty: 40,
      unit_price: 1250000,
      discount_applied: [20.0, 20.0, 10.0],
      net_unit_price: 720000,
      net_total_price: 28800000,
      cost_price: 500000,
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx1.id,
      product_id: product1.id,
      qty: 30,
      unit_price: 250000,
      discount_applied: [20.0, 20.0, 10.0],
      net_unit_price: 144000,
      net_total_price: 4320000,
      cost_price: 100000,
    },
  });

  // July 2026 transactions
  // Transaction 2: Toko Makmur Jaya - Piutang (July 2)
  const tx2 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88216",
      date: new Date("2026-07-02T09:00:00Z"),
      customer_id: customer1.id,
      status: "Piutang",
      ongkir: 180000,
      description: "Piutang Pengiriman Pertama",
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx2.id,
      product_id: product3.id,
      qty: 6,
      unit_price: 1250000,
      discount_applied: [20.0, 20.0, 10.0],
      net_unit_price: 720000,
      net_total_price: 4320000,
      cost_price: 500000,
    },
  });

  // Transaction 3: Toko Makmur Jaya - Lunas (July 8)
  const tx3 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88217",
      date: new Date("2026-07-08T10:00:00Z"),
      customer_id: customer1.id,
      status: "Lunas",
      settlement_date: new Date("2026-07-10T14:00:00Z"),
      ongkir: 100000,
      description: "Pelunasan Tagihan Barang Jadi",
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx3.id,
      product_id: product1.id,
      qty: 25,
      unit_price: 250000,
      discount_applied: [20.0, 20.0, 10.0],
      net_unit_price: 144000,
      net_total_price: 3600000,
      cost_price: 100000,
    },
  });

  // Transaction 4: Toko Makmur Jaya - Piutang (July 12)
  const tx4 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88218",
      date: new Date("2026-07-12T11:00:00Z"),
      customer_id: customer1.id,
      status: "Piutang",
      ongkir: 402500,
      description: "Piutang Konsinyasi Kaos",
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx4.id,
      product_id: product2.id,
      qty: 100,
      unit_price: 45000,
      discount_applied: [10.0, 5.0],
      net_unit_price: 38475,
      net_total_price: 3847500,
      cost_price: 20000,
    },
  });

  // Redeemed bonus transaction
  const tx5 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88219",
      date: new Date("2026-07-15T15:00:00Z"),
      customer_id: customer1.id,
      status: "Lunas",
      settlement_date: new Date("2026-07-15T16:00:00Z"),
      is_bonus: true,
      ongkir: 50000,
      description: "Pengambilan Hadiah Bonus Pelanggan",
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx5.id,
      product_id: product1.id,
      qty: 5,
      unit_price: 250000,
      discount_applied: [],
      net_unit_price: 0,
      net_total_price: 0,
      cost_price: 100000,
    },
  });

  // Budi Santoso replaced with generic "Toko Harapan Baru" transaction
  const tx6 = await prisma.transaction.create({
    data: {
      bon_number: "BON-88220",
      date: new Date("2026-07-14T09:00:00Z"),
      customer_id: customer2.id,
      status: "Piutang",
      ongkir: 50000,
      description: "Transaksi Pembelian Awal",
    },
  });

  await prisma.transactionItem.create({
    data: {
      transaction_id: tx6.id,
      product_id: product2.id,
      qty: 50,
      unit_price: 45000,
      discount_applied: [5.0],
      net_unit_price: 42750,
      net_total_price: 2137500,
      cost_price: 20000,
    },
  });

  console.log("Database seeded successfully with clean generic retail data!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
