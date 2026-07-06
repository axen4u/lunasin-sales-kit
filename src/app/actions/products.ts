"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { checkAuth } from "@/lib/auth";
import { serializePrisma } from "@/lib/serialize";

export async function getProducts() {
  await checkAuth();
  try {
    const data = await prisma.product.findMany({
      where: { is_deleted: false },
      orderBy: { name: "asc" },
    });
    return serializePrisma(data);
  } catch (error) {
    console.error("Failed to fetch products:", error);
    throw new Error("Failed to fetch products");
  }
}

export async function getProductById(id: number) {
  await checkAuth();
  try {
    const data = await prisma.product.findUnique({
      where: { id },
    });
    return serializePrisma(data);
  } catch (error) {
    console.error(`Failed to fetch product with id ${id}:`, error);
    throw new Error("Failed to fetch product");
  }
}

export async function createProduct(data: {
  name: string;
  type: string; // "LM" or "BR"
  base_price: number;
  cost_price: number;
}) {
  await checkAuth();

  if (data.type !== "LM" && data.type !== "BR") {
    throw new Error("Product type must be either 'LM' or 'BR'");
  }

  if (data.base_price < 0 || data.cost_price < 0) {
    throw new Error("Harga jual base dan harga modal cost tidak boleh bernilai negatif.");
  }

  try {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        type: data.type,
        base_price: data.base_price,
        cost_price: data.cost_price,
      },
    });
    revalidatePath("/dashboard/products");
    return serializePrisma(product);
  } catch (error) {
    console.error("Failed to create product:", error);
    throw new Error("Failed to create product");
  }
}

export async function updateProduct(
  id: number,
  data: {
    name: string;
    type: string;
    base_price: number;
    cost_price: number;
  }
) {
  await checkAuth();

  if (data.type !== "LM" && data.type !== "BR") {
    throw new Error("Product type must be either 'LM' or 'BR'");
  }

  if (data.base_price < 0 || data.cost_price < 0) {
    throw new Error("Harga jual base dan harga modal cost tidak boleh bernilai negatif.");
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type,
        base_price: data.base_price,
        cost_price: data.cost_price,
      },
    });
    revalidatePath("/dashboard/products");
    return serializePrisma(product);
  } catch (error) {
    console.error(`Failed to update product with id ${id}:`, error);
    throw new Error("Failed to update product");
  }
}

export async function deleteProduct(id: number) {
  await checkAuth();
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { is_deleted: true },
    });
    revalidatePath("/dashboard/products");
    return serializePrisma(product);
  } catch (error) {
    console.error(`Failed to soft-delete product with id ${id}:`, error);
    throw new Error("Failed to delete product");
  }
}
