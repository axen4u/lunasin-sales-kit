"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { checkAuth } from "@/lib/auth";
import { serializePrisma } from "@/lib/serialize";

export async function getCustomers() {
  await checkAuth();
  try {
    const data = await prisma.customer.findMany({
      where: { is_deleted: false },
      orderBy: { name: "asc" },
    });
    return serializePrisma(data);
  } catch (error) {
    console.error("Failed to fetch customers:", error);
    throw new Error("Failed to fetch customers");
  }
}

export async function getCustomerById(id: number) {
  await checkAuth();
  try {
    const data = await prisma.customer.findUnique({
      where: { id },
      include: {
        transactions: {
          orderBy: { date: "desc" },
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });
    return serializePrisma(data);
  } catch (error) {
    console.error(`Failed to fetch customer with id ${id}:`, error);
    throw new Error("Failed to fetch customer");
  }
}

export async function createCustomer(data: {
  name: string;
  discount_lm: number[];
  discount_br: number[];
  threshold_bonus: number;
}) {
  await checkAuth();

  if (!data.name.trim()) {
    throw new Error("Nama customer harus diisi.");
  }
  if (data.threshold_bonus <= 0) {
    throw new Error("Threshold bonus harus berupa angka positif.");
  }
  for (const val of data.discount_lm) {
    if (val < 0 || val > 100 || isNaN(val)) {
      throw new Error("Nilai diskon LM harus antara 0% dan 100%.");
    }
  }
  for (const val of data.discount_br) {
    if (val < 0 || val > 100 || isNaN(val)) {
      throw new Error("Nilai diskon BR harus antara 0% dan 100%.");
    }
  }

  try {
    const customer = await prisma.customer.create({
      data: {
        name: data.name,
        discount_lm: data.discount_lm,
        discount_br: data.discount_br,
        threshold_bonus: data.threshold_bonus,
      },
    });
    revalidatePath("/dashboard/customers");
    return serializePrisma(customer);
  } catch (error) {
    console.error("Failed to create customer:", error);
    throw new Error("Failed to create customer");
  }
}

export async function updateCustomer(
  id: number,
  data: {
    name: string;
    discount_lm: number[];
    discount_br: number[];
    threshold_bonus: number;
  }
) {
  await checkAuth();

  if (!data.name.trim()) {
    throw new Error("Nama customer harus diisi.");
  }
  if (data.threshold_bonus <= 0) {
    throw new Error("Threshold bonus harus berupa angka positif.");
  }
  for (const val of data.discount_lm) {
    if (val < 0 || val > 100 || isNaN(val)) {
      throw new Error("Nilai diskon LM harus antara 0% dan 100%.");
    }
  }
  for (const val of data.discount_br) {
    if (val < 0 || val > 100 || isNaN(val)) {
      throw new Error("Nilai diskon BR harus antara 0% dan 100%.");
    }
  }

  try {
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: data.name,
        discount_lm: data.discount_lm,
        discount_br: data.discount_br,
        threshold_bonus: data.threshold_bonus,
      },
    });
    revalidatePath("/dashboard/customers");
    revalidatePath(`/dashboard/customers/${id}`);
    return serializePrisma(customer);
  } catch (error) {
    console.error(`Failed to update customer with id ${id}:`, error);
    throw new Error("Failed to update customer");
  }
}

export async function deleteCustomer(id: number) {
  await checkAuth();
  try {
    const customer = await prisma.customer.update({
      where: { id },
      data: { is_deleted: true },
    });
    revalidatePath("/dashboard/customers");
    return serializePrisma(customer);
  } catch (error) {
    console.error(`Failed to soft-delete customer with id ${id}:`, error);
    throw new Error("Failed to delete customer");
  }
}
