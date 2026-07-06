import { cookies } from "next/headers";

export async function checkAuth() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("hl_session");
  const adminPassword = process.env.ADMIN_PASSWORD || "lunas123";

  if (!sessionCookie || sessionCookie.value !== adminPassword) {
    throw new Error("Unauthorized: Silakan login terlebih dahulu.");
  }
}
