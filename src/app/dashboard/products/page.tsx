import prisma from "@/lib/prisma";
import ProductsClient from "./ProductsClient";

export const revalidate = 0; // Fresh database query always

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { is_deleted: false },
    orderBy: { name: "asc" },
  });

  // Map Decimal to Number for client safety
  const formattedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    base_price: Number(p.base_price),
    cost_price: Number(p.cost_price),
  }));

  return <ProductsClient initialProducts={formattedProducts} />;
}
