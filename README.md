# HL Lunas - Aplikasi Manajemen Keuangan & Piutang Penjualan

HL Lunas (Lunasin) adalah template aplikasi web full-stack premium berbasis Next.js (App Router), Tailwind CSS, dan PostgreSQL (via Prisma ORM). Aplikasi ini dirancang khusus untuk mempermudah bisnis ritel/grosir dalam mengelola daftar pelanggan (customer), katalog produk, pencatatan transaksi penjualan (lunas/piutang), perhitungan diskon bertingkat (cascade), pelacakan target omzet untuk klaim bonus, serta ekspor laporan PDF.

## 🚀 Fitur Utama

- **Dashboard Finansial Real-time**: Grafik total omzet lunas, jumlah piutang tertunggak, margin laba kotor, dan riwayat transaksi terbaru.
- **Manajemen Customer & Soft-Delete**: Menyimpan plafon diskon khusus (LM/BR) dan target threshold bonus. Fitur soft-delete (`is_deleted`) menjaga integritas riwayat transaksi lama.
- **Katalog Produk Terbatas**: Sesuai dengan spesifikasi bisnis, produk dibatasi strictly pada tipe Leather Goods (`LM`) dan Apparel/Tees (`BR`).
- **Pencatatan Transaksi Dinamis**: Input transaksi dengan diskon bertingkat (misal: `20 + 20 + 10`), pencatatan ongkos kirim (tidak dihitung sebagai margin/laba), dan pelunasan piutang bertanggal.
- **Sistem Hadiah / Klaim Bonus**: Perhitungan bonus pelanggan yang berhak diklaim secara otomatis berdasarkan kelipatan omzet lunas terhadap threshold bonus yang dinamis.
- **Ekspor PDF Premium**: Cetak surat jalan / invoice penjualan langsung ke dokumen PDF berformat rapi.
- **White-Labeling & Branding Dinamis**: Kemudahan penyesuaian nama aplikasi, deskripsi, dan logo melalui file konfigurasi tunggal.
- **Desain UI/UX Mobile-Responsive**: Optimasi layout sidebar, drawer menu hamburger di perangkat mobile, dan konversi tabel menjadi Card Stack interaktif untuk kegunaan maksimal di layar kecil.

---

## 🛠️ Aturan Bisnis & Spesifikasi Logika

1. **Pembatasan Tipe Produk (AC-3.2)**: Tipe produk hanya boleh berupa `LM` (Leather Goods) atau `BR` (Apparel/Tees).
2. **Perhitungan Diskon Bertingkat**: Diskon input seperti `[20, 20, 10]` diselesaikan secara berurutan (cascade), bukan ditambahkan secara langsung.
3. **Threshold Bonus Dinamis (AC-2.8)**: Batas minimum omzet lunas untuk klaim bonus disimpan per customer (tidak global), dan jumlah bonus yang tersedia dihitung secara dinamis dari rumus:
   $$\text{Bonus Tersedia} = \max\left(0, \left\lfloor \frac{\text{Total Omzet Lunas}}{\text{Threshold Bonus}} \right\rfloor - \text{Bonus yang Sudah Diklaim}\right)$$
4. **Pemisahan Piutang & Ongkos Kirim**:
   - Saldo piutang yang belum terbayar tidak dihitung ke dalam recognized Omzet atau Laba.
   - Ongkos kirim ditambahkan ke tagihan piutang customer, tetapi tidak dimasukkan dalam estimasi profit/margin laba.

---

## ⚙️ Persyaratan Sistem & Instalasi

Sebelum memulai, pastikan perangkat Anda telah terinstal:
- **Node.js** (v18 ke atas)
- **NPM** atau **Yarn**
- **PostgreSQL** berjalan secara lokal (default port: `5433`)

### 1. Klon Proyek & Instal Dependensi

```bash
npm install
```

### 2. Konfigurasi Environment Variables (`.env`)

Buat file `.env` di direktori utama (root) proyek dan sesuaikan konfigurasi koneksi database:

```env
# Koneksi PostgreSQL Lokal (default port 5433)
DATABASE_URL="postgresql://postgres:lunas123@localhost:5433/hl_lunas?schema=public"

# Nama Aplikasi Utama untuk White-Labeling
NEXT_PUBLIC_APP_NAME="Lunasin"
```

### 3. Migrasi Database & Prisma Client

Jalankan perintah berikut untuk membuat skema tabel di PostgreSQL dan melakukan sinkronisasi Prisma Client:

```bash
npx prisma migrate dev --name init
```

### 4. Database Seeding (Data Contoh)

Populasikan database dengan data simulasi toko retail Indonesia, produk contoh LM/BR, dan histori transaksi menggunakan perintah:

```bash
npx prisma db seed
```

### 5. Jalankan Development Server

```bash
npm run dev
```

Aplikasi dapat diakses melalui browser di alamat: [http://localhost:3000](http://localhost:3000).

---

## 🧪 Verifikasi & Kompilasi TypeScript

Pastikan kode bersih dari kesalahan tipe TypeScript sebelum melakukan deployment ke production:

```bash
npx tsc --noEmit
```

## 📂 Struktur Direktori Utama

```txt
├── prisma/
│   ├── schema.prisma   # Definisi Skema ORM & Aturan Tabel PostgreSQL
│   └── seed.ts         # Script Seeder Data Toko Grosir/Ritel
├── src/
│   ├── app/
│   │   ├── actions/    # Next.js Server Actions (Transaksi, Produk, Customer)
│   │   ├── dashboard/  # Layout Dashboard & Halaman Fitur Utama
│   │   └── login/      # Halaman Login
│   ├── components/     # UI Components (Sidebar, PDF, Shell Responsif)
│   └── lib/
│       ├── config.ts   # Branding Dinamis (White-labeling Config)
│       └── prisma.ts   # Prisma Client Singleton Instance
```
