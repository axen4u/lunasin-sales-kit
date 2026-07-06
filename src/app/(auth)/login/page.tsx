import { APP_NAME, APP_DESCRIPTION } from "@/lib/config";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function LoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const error = searchParams.error;

  async function handleLogin(formData: FormData) {
    "use server";
    const password = formData.get("password") as string;
    const adminPassword = process.env.ADMIN_PASSWORD || "lunas123";

    if (password === adminPassword) {
      const cookieStore = await cookies();
      cookieStore.set("hl_session", password, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 1 week
      });
      redirect("/dashboard");
    } else {
      redirect("/login?error=Password%20salah!");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#121212] px-4">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-secondary-container/20 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-tertiary-fixed/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container">
            <span className="material-symbols-outlined text-2xl font-bold">account_balance_wallet</span>
          </div>
          <h1 className="mt-4 text-display-lg text-2xl font-bold text-white tracking-tight">{APP_NAME}</h1>
          <p className="mt-2 text-body-sm text-gray-400">
            {APP_DESCRIPTION}
          </p>
        </div>

        <form action={handleLogin} className="mt-8 space-y-6">
          <div className="space-y-1">
            <label className="text-label-caps text-xs text-gray-300 font-semibold uppercase tracking-wider" htmlFor="password">
              Password Administrator
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
                lock
              </span>
              <input
                id="password"
                name="password"
                type="password"
                required
                placeholder="Masukkan password admin..."
                className="w-full rounded-lg border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-white placeholder-gray-500 transition-colors focus:border-white/30 focus:outline-none"
              />
            </div>
            {error && (
              <p className="mt-1 text-xs text-error font-medium flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">error</span>
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-white py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Masuk ke Dasbor
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-gray-500">
          Sistem Satu Pengguna &bull; Mata Uang IDR (Rp)
        </div>
      </div>
    </div>
  );
}
