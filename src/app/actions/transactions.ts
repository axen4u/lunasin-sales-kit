"use server";

import prisma from "@/lib/prisma";
import { calculateCascadingDiscount } from "@/lib/finance-calc";
import { revalidatePath } from "next/cache";
import { checkAuth } from "@/lib/auth";
import { serializePrisma } from "@/lib/serialize";

export async function getTransactions() {
  await checkAuth();
  try {
    const data = await prisma.transaction.findMany({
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
    return serializePrisma(data);
  } catch (error) {
    console.error("Failed to fetch transactions:", error);
    throw new Error("Failed to fetch transactions");
  }
}

export async function getTransactionById(id: number) {
  await checkAuth();
  try {
    const data = await prisma.transaction.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    });
    return serializePrisma(data);
  } catch (error) {
    console.error(`Failed to fetch transaction with id ${id}:`, error);
    throw new Error("Failed to fetch transaction");
  }
}

export async function checkBonNumberExists(bonNumber: string, excludeId?: number) {
  await checkAuth();
  try {
    const tx = await prisma.transaction.findFirst({
      where: {
        bon_number: bonNumber,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
    return !!tx;
  } catch (error) {
    console.error("Failed to check bon number uniqueness:", error);
    throw new Error("Failed to validate bon number");
  }
}

export async function createTransaction(data: {
  bon_number: string;
  date: Date;
  customer_id: number;
  status: string; // "Draft", "Piutang", "Lunas"
  is_bonus: boolean;
  ongkir: number;
  description?: string;
  items: {
    product_id: number;
    qty: number;
  }[];
}) {
  await checkAuth();

  // Basic boundary validations
  if (!data.bon_number.trim()) {
    throw new Error("Nomor Bon wajib diisi.");
  }
  if (data.ongkir < 0) {
    throw new Error("Ongkos Kirim tidak boleh bernilai negatif.");
  }
  if (data.items.length === 0) {
    throw new Error("Harap masukkan minimal satu item barang.");
  }

  for (const item of data.items) {
    if (item.qty < 1 || isNaN(item.qty)) {
      throw new Error("Kuantitas barang harus bernilai minimal 1.");
    }
  }

  try {
    // 1. Verify bon number uniqueness
    const exists = await prisma.transaction.findFirst({
      where: { bon_number: data.bon_number },
    });
    if (exists) {
      throw new Error(`Nomor Bon "${data.bon_number}" sudah terdaftar. Silakan gunakan nomor lain.`);
    }

    // 2. Fetch customer and verify it's not deleted
    const customer = await prisma.customer.findUnique({
      where: { id: data.customer_id },
    });
    if (!customer) {
      throw new Error("Customer tidak ditemukan.");
    }
    if (customer.is_deleted) {
      throw new Error("Tidak dapat membuat transaksi untuk customer yang telah dihapus.");
    }

    // 3. Verify Bonus Quota if is_bonus is true
    if (data.is_bonus) {
      const customerTxs = await prisma.transaction.findMany({
        where: { customer_id: data.customer_id },
        include: { items: true },
      });

      let totalOmzetLunas = 0;
      let bonusGiven = 0;

      for (const tx of customerTxs) {
        if (tx.is_bonus) {
          bonusGiven += 1;
          continue;
        }
        if (tx.status === "Lunas") {
          for (const item of tx.items) {
            const discounts = item.discount_applied;
            const netUnitPrice = calculateCascadingDiscount(Number(item.unit_price), discounts);
            totalOmzetLunas += netUnitPrice * item.qty;
          }
        }
      }

      const thresholdVal = Number(customer.threshold_bonus);
      const totalEarned = thresholdVal > 0 ? Math.floor(totalOmzetLunas / thresholdVal) : 0;
      const available = Math.max(0, totalEarned - bonusGiven);

      if (available <= 0) {
        throw new Error(`Kuota bonus customer ini sudah habis. (Jatah kuota: ${totalEarned}, Terpakai: ${bonusGiven})`);
      }
    }

    // 4. Create transaction and nested items
    const tx = await prisma.$transaction(async (txPrisma) => {
      const transaction = await txPrisma.transaction.create({
        data: {
          bon_number: data.bon_number,
          date: data.date,
          customer_id: data.customer_id,
          status: data.status,
          settlement_date: data.status === "Lunas" ? data.date : null,
          is_bonus: data.is_bonus,
          ongkir: data.ongkir,
          description: data.description,
        },
      });

      for (const item of data.items) {
        const product = await txPrisma.product.findUnique({
          where: { id: item.product_id },
        });
        if (!product) {
          throw new Error(`Product dengan ID ${item.product_id} tidak ditemukan.`);
        }
        if (product.is_deleted) {
          throw new Error(`Produk "${product.name}" telah dihapus dan tidak bisa ditransaksikan.`);
        }

        // Snapshot current discounts based on product type
        const discountApplied =
          product.type === "LM" ? customer.discount_lm : customer.discount_br;

        let netUnitPrice = 0;
        let netTotalPrice = 0;

        if (!data.is_bonus) {
          netUnitPrice = calculateCascadingDiscount(Number(product.base_price), discountApplied);
          netTotalPrice = netUnitPrice * item.qty;
        }

        await txPrisma.transactionItem.create({
          data: {
            transaction_id: transaction.id,
            product_id: item.product_id,
            qty: item.qty,
            unit_price: product.base_price,
            discount_applied: discountApplied,
            net_unit_price: netUnitPrice,
            net_total_price: netTotalPrice,
            cost_price: product.cost_price,
          },
        });
      }

      return transaction;
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/transactions");
    revalidatePath(`/dashboard/customers/${data.customer_id}`);
    return serializePrisma(tx);
  } catch (error: any) {
    console.error("Failed to create transaction:", error);
    throw new Error(error.message || "Failed to create transaction");
  }
}

export async function updateTransactionStatus(
  id: number,
  status: string,
  settlementDate?: Date
) {
  await checkAuth();
  try {
    const tx = await prisma.transaction.update({
      where: { id },
      data: {
        status,
        settlement_date: status === "Lunas" ? (settlementDate || new Date()) : null,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/transactions");
    revalidatePath(`/dashboard/customers/${tx.customer_id}`);
    return serializePrisma(tx);
  } catch (error) {
    console.error(`Failed to update transaction ${id} status:`, error);
    throw new Error("Failed to update status");
  }
}

export async function settleMonth(
  customerId: number,
  year: number,
  month: number, // 1-indexed (1 = Jan, 12 = Dec)
  settlementDate: Date
) {
  await checkAuth();
  try {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1); // Start of next month

    const result = await prisma.transaction.updateMany({
      where: {
        customer_id: customerId,
        status: "Piutang",
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      data: {
        status: "Lunas",
        settlement_date: settlementDate,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/transactions");
    revalidatePath(`/dashboard/customers/${customerId}`);
    return serializePrisma(result);
  } catch (error) {
    console.error("Failed to settle month:", error);
    throw new Error("Failed to settle month transactions");
  }
}

export async function deleteTransaction(id: number) {
  await checkAuth();
  try {
    const tx = await prisma.transaction.findUnique({ where: { id } });
    if (!tx) throw new Error("Transaction not found");

    const result = await prisma.transaction.delete({
      where: { id },
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/transactions");
    revalidatePath(`/dashboard/customers/${tx.customer_id}`);
    return serializePrisma(result);
  } catch (error) {
    console.error(`Failed to delete transaction with id ${id}:`, error);
    throw new Error("Failed to delete transaction");
  }
}
