# Seblak Nampol — E-Commerce (UAS Project)

Aplikasi E-Commerce F&B (**Seblak Nampol**) berbasis **Next.js 14**, **TypeScript**, **Tailwind CSS (shadcn/ui)**, **Prisma ORM**, dan **PostgreSQL**. Terdiri dari dua aplikasi mandiri:

- **Storefront** (`apps/storefront`, port `7777`) — Katalog seblak & minuman, pilih **Level Pedas**, **Porsi/Varian**, **Custom Topping**, keranjang belanja, checkout (simulasi COD / Bank Transfer / QRIS), dan riwayat pesanan.
- **Admin Panel** (`apps/admin`, port `8888`) — Dashboard pendapatan, manajemen produk, kategori, banner, pesanan, pembayaran, dan pelanggan.

---

## Fitur Utama

1. **Autentikasi Email + Password** (Storefront & Admin) menggunakan hashing `scrypt` bawaan Node.js dan session JWT cookie (`jose`).
2. **Kustomisasi Menu Seblak** — Pilih **Level Pedas**, **Porsi / Varian**, **Custom Topping** multi-pilih dengan kalkulasi harga real-time, serta **Catatan Pesanan**.
3. **Keranjang & Checkout Lengkap** — Item keranjang dibedakan berdasarkan kombinasi varian/topping (`optionKey`), pilih atau tambah alamat pengiriman, dan pilih metode pembayaran simulasi (**COD**, **Bank Transfer**, **QRIS**).
4. **Format Mata Uang IDR (`Rp`)** & **Tema Seblak Nampol** (Warm Cream, Chili Red `#D92D20`, Burnt Orange `#EA580C`, Charcoal) dengan dukungan Light/Dark mode.
5. **0-Cost Image Management** — Paste URL gambar langsung di Admin (tanpa biaya/API berbayar), atau aktifkan Cloudinary secara opsional.

---

## Setup Lokal (Development)

### Prasyarat
- **Node.js** >= 18 & **npm**
- **Docker Desktop** (untuk PostgreSQL lokal)

### 1. Jalankan PostgreSQL dengan Docker
Dari root folder proyek:
```bash
docker compose up -d
```

### 2. Install Dependencies & Setup Environment
Salin `.env.example` menjadi `.env` di `apps/storefront` dan `apps/admin`, lalu pastikan `DATABASE_URL` mengarah ke PostgreSQL lokal:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/uas_ecommerce?schema=public"
JWT_SECRET_KEY="ganti-dengan-secret-minimal-32-karakter"
NEXT_PUBLIC_URL="http://localhost:7777" # gunakan 8888 untuk apps/admin
```

Install dependencies di masing-masing app:
```bash
cd apps/admin
npm install
npm run db:push
npx prisma db seed

cd ../storefront
npm install
npx prisma generate
```

### 3. Jalankan Aplikasi
Buka dua terminal:
```bash
# Terminal 1 — Storefront (http://localhost:7777)
cd apps/storefront
npm run dev

# Terminal 2 — Admin Panel (http://localhost:8888)
cd apps/admin
npm run dev
```

### Akun Demo (Hasil Seed)
- **Customer (Storefront):** `customer@seblaknampol.id` / `user123`
- **Admin (Admin Panel):** `admin@seblaknampol.id` / `admin123`

---

## Panduan Deploy Gratis (0-Cost: Vercel + Supabase/Neon)

1. **Database PostgreSQL Gratis (Neon / Supabase):**
   - Buat project gratis di [Neon](https://neon.tech) atau [Supabase](https://supabase.com).
   - Salin connection string `DATABASE_URL` (format `postgresql://...`).
   - Jalankan push schema & seed ke database cloud dari lokal:
     ```bash
     cd apps/admin
     # Set DATABASE_URL ke URL Neon/Supabase di .env sementara atau shell
     npx prisma db push
     npx prisma db seed
     ```
2. **Deploy ke Vercel (2 Project dari 1 Repo):**
   - Buat Project 1 di Vercel -> set **Root Directory** ke `apps/storefront`.
   - Buat Project 2 di Vercel -> set **Root Directory** ke `apps/admin`.
   - Tambahkan Environment Variables pada masing-masing project di Vercel:
     - `DATABASE_URL` = connection string Neon/Supabase
     - `JWT_SECRET_KEY` = secret acak 32+ karakter (samakan atau bedakan per app)
     - `NEXT_PUBLIC_URL` = URL domain Vercel masing-masing app

---

## Panduan Integrasi Opsional: Upload Gambar via Cloudinary

Secara default, Admin Panel mendukung **paste URL gambar langsung** (misal dari Unsplash) sehingga langsung berjalan tanpa akun pihak ketiga. Jika ingin mengaktifkan tombol upload file via Cloudinary:

1. Buat akun gratis di [Cloudinary](https://cloudinary.com).
2. Buka **Settings -> Upload -> Upload Presets**, lalu buat preset dengan mode **Unsigned** dan catat namanya.
3. Tambahkan environment variable berikut di `apps/admin/.env` (dan di Vercel untuk project Admin):
   ```env
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="nama_cloud_anda"
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET="nama_preset_unsigned_anda"
   ```
4. Restart server `apps/admin`. Tombol **Upload via Cloudinary** akan otomatis muncul di form produk/banner/kategori.
