"use server";

import prisma from "@/lib/prisma";
import { calculateTransaction, calculateCustomerBonus } from "@/lib/finance-calc";
import { checkAuth } from "@/lib/auth";

export interface DashboardMetrics {
  totalOmzet: number;
  totalLaba: number;
  totalPiutang: number;
  collectionRate: number;
  recentTransactions: any[];
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await checkAuth();
  try {
    const transactions = await prisma.transaction.findMany({
      include: {
        customer: true,
        items: true,
      },
    });

    let totalOmzet = 0;
    let totalLaba = 0;
    let totalPiutang = 0;
    let totalPaidWithOngkir = 0;
    let totalOwedWithOngkir = 0;

    for (const tx of transactions) {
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

      totalOmzet += calc.recognizedOmzet;
      totalLaba += calc.recognizedLaba;
      totalPiutang += calc.receivableAmount;

      if (tx.status === "Lunas") {
        totalPaidWithOngkir += calc.recognizedOmzet + Number(tx.ongkir);
      }
      totalOwedWithOngkir += calc.recognizedOmzet + Number(tx.ongkir) + calc.receivableAmount;
    }

    const collectionRate = totalOwedWithOngkir > 0
      ? (totalPaidWithOngkir / totalOwedWithOngkir) * 100
      : 100;

    // Get 5 recent transactions
    const recent = await prisma.transaction.findMany({
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { date: "desc" },
      take: 5,
    });

    // Format recent transactions
    const formattedRecent = recent.map((tx) => {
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
        customerName: tx.customer.name,
        date: tx.date,
        status: tx.status,
        is_bonus: tx.is_bonus,
        amountOwed: calc.grandTotalOwed,
        itemsCount: tx.items.reduce((sum, item) => sum + item.qty, 0),
      };
    });

    return {
      totalOmzet,
      totalLaba,
      totalPiutang,
      collectionRate,
      recentTransactions: formattedRecent,
    };
  } catch (error) {
    console.error("Failed to compile dashboard metrics:", error);
    throw new Error("Failed to compile dashboard metrics");
  }
}

export interface MonthlyChartData {
  monthName: string;
  omzet: number;
  laba: number;
}

export async function getMonthlyChartData(year: number): Promise<MonthlyChartData[]> {
  await checkAuth();
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        date: {
          gte: new Date(year, 0, 1),
          lt: new Date(year + 1, 0, 1),
        },
      },
      include: {
        items: true,
      },
    });

    const months = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", 
      "Jul", "Ags", "Sep", "Okt", "Nov", "Des"
    ];

    const chartDataMap = months.map((m) => ({
      monthName: m,
      omzet: 0,
      laba: 0,
    }));

    for (const tx of transactions) {
      const monthIdx = new Date(tx.date).getMonth();
      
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

      chartDataMap[monthIdx].omzet += calc.recognizedOmzet;
      chartDataMap[monthIdx].laba += calc.recognizedLaba;
    }

    return chartDataMap;
  } catch (error) {
    console.error("Failed to fetch monthly chart data:", error);
    throw new Error("Failed to fetch monthly chart data");
  }
}

export interface CustomerMonthStats {
  monthKey: string;     // e.g. "2026-06"
  monthName: string;    // e.g. "Juni 2026"
  totalOmzet: number;
  totalPaid: number;    // recognized omzet + ongkir for paid
  totalOutstanding: number; // amountOwed for outstanding (Piutang)
  transactions: any[];
}

export interface CustomerFinancialSummary {
  customerName: string;
  thresholdBonus: number;
  totalOmzetLunas: number;
  totalLabaLunas: number;
  totalPiutang: number;
  bonusEarned: number;
  bonusGiven: number;
  bonusAvailable: number;
  discount_lm: number[];
  discount_br: number[];
  months: CustomerMonthStats[];
}

export async function getCustomerFinancialSummary(customerId: number): Promise<CustomerFinancialSummary> {
  await checkAuth();
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      include: {
        transactions: {
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
          orderBy: { date: "desc" },
        },
      },
    });

    if (!customer) {
      throw new Error("Customer not found");
    }

    let totalOmzetLunas = 0;
    let totalLabaLunas = 0;
    let totalPiutang = 0;
    let bonusGiven = 0;

    const monthGroups: { [key: string]: CustomerMonthStats } = {};

    const monthNamesIndonesian = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    for (const tx of customer.transactions) {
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

      if (tx.status === "Lunas") {
        totalOmzetLunas += calc.recognizedOmzet;
        totalLabaLunas += calc.recognizedLaba;
      } else if (tx.status === "Piutang") {
        totalPiutang += calc.receivableAmount;
      }

      if (tx.is_bonus) {
        bonusGiven += 1;
      }

      // Grouping by Month & Year
      const txDate = new Date(tx.date);
      const year = txDate.getFullYear();
      const monthIdx = txDate.getMonth();
      const monthKey = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
      const monthName = `${monthNamesIndonesian[monthIdx]} ${year}`;

      if (!monthGroups[monthKey]) {
        monthGroups[monthKey] = {
          monthKey,
          monthName,
          totalOmzet: 0,
          totalPaid: 0,
          totalOutstanding: 0,
          transactions: [],
        };
      }

      monthGroups[monthKey].totalOmzet += calc.recognizedOmzet;
      if (tx.status === "Lunas") {
        monthGroups[monthKey].totalPaid += calc.recognizedOmzet + Number(tx.ongkir);
      } else if (tx.status === "Piutang") {
        monthGroups[monthKey].totalOutstanding += calc.receivableAmount;
      }

      monthGroups[monthKey].transactions.push({
        id: tx.id,
        bon_number: tx.bon_number,
        date: tx.date,
        status: tx.status,
        settlement_date: tx.settlement_date,
        is_bonus: tx.is_bonus,
        ongkir: Number(tx.ongkir),
        description: tx.description,
        itemsCount: tx.items.reduce((sum, item) => sum + item.qty, 0),
        amountOwed: calc.grandTotalOwed, // subtotalOmzet + ongkir
        recognizedOmzet: calc.recognizedOmzet,
        recognizedLaba: calc.recognizedLaba,
        items: tx.items.map(item => ({
          id: item.id,
          productName: item.product.name,
          productType: item.product.type,
          qty: item.qty,
          unitPrice: Number(item.unit_price),
          discountApplied: item.discount_applied,
          netUnitPrice: Number(item.net_unit_price),
          netTotalPrice: Number(item.net_total_price),
        })),
      });
    }

    // Calculate customer bonus mechanics
    const thresholdVal = Number(customer.threshold_bonus);
    const { totalEarned, available } = calculateCustomerBonus(
      totalOmzetLunas,
      thresholdVal,
      bonusGiven
    );

    // Sort month groups descending
    const sortedMonths = Object.values(monthGroups).sort((a, b) =>
      b.monthKey.localeCompare(a.monthKey)
    );

    return {
      customerName: customer.name,
      thresholdBonus: thresholdVal,
      totalOmzetLunas,
      totalLabaLunas,
      totalPiutang,
      bonusEarned: totalEarned,
      bonusGiven,
      bonusAvailable: available,
      discount_lm: customer.discount_lm,
      discount_br: customer.discount_br,
      months: sortedMonths,
    };
  } catch (error) {
    console.error(`Failed to generate customer financial summary for ${customerId}:`, error);
    throw new Error("Failed to load customer stats");
  }
}

export interface ReportsFilterInput {
  status?: string;
  startDate?: Date;
  endDate?: Date;
  customerId?: number;
}

export async function getReportsData(filter: ReportsFilterInput = {}) {
  await checkAuth();
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.customerId ? { customer_id: filter.customerId } : {}),
        ...(filter.startDate || filter.endDate ? {
          date: {
            ...(filter.startDate ? { gte: filter.startDate } : {}),
            ...(filter.endDate ? { lte: filter.endDate } : {}),
          }
        } : {}),
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          }
        }
      },
      orderBy: { date: "desc" },
    });

    return transactions.map((tx) => {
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
        customerName: tx.customer.name,
        status: tx.status,
        settlement_date: tx.settlement_date,
        is_bonus: tx.is_bonus,
        ongkir: Number(tx.ongkir),
        description: tx.description,
        itemsCount: tx.items.reduce((sum, item) => sum + item.qty, 0),
        recognizedOmzet: calc.recognizedOmzet,
        recognizedLaba: calc.recognizedLaba,
        amountOwed: calc.grandTotalOwed,
      };
    });
  } catch (error) {
    console.error("Failed to compile reports data:", error);
    throw new Error("Failed to compile reports data");
  }
}
