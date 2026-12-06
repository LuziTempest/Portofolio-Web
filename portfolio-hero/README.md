# Portofolio Zulkarnaen Ramdhani

Proyek Next.js App Router dengan TypeScript dan npm. Rute `/` memuat hero beranimasi.

```sh
npm ci
npm run dev
```

Untuk memeriksa build produksi, jalankan `npm run build` lalu `npx tsc --noEmit`.

## Hero

- Komponen dan jalur aset ada di `src/components/hero/portfolio-hero.tsx`.
- Atur durasi intro lewat `DURATION.heroIntro` di `src/lib/motion-tokens.ts`, urutan gerak slime di `src/components/hero/hero-intro.ts`, dan jarak efek gulir lewat `--scroll-distance` di `src/components/hero/portfolio-hero.module.css`.
- Judul, nama (h1), dan potret tampil sejak frame pertama. Selama intro, PORTOFOLIO tampil sebagai outline dan diisi saat slime lewat; potret tampil samar lalu tersusun dari partikel.
- Ganti potret `public/images/zulkarnaen-portrait.webp` (1280 px) beserta varian `zulkarnaen-portrait-640.webp`, dan varian slime `public/images/rimuru-240.webp` serta `rimuru-480.webp` (lebar 240 dan 480 px). Gunakan gambar transparan. Jalur slime ada di `src/components/slime-image.ts` dan dipakai hero serta contact; potret ada di `HERO_ASSETS` pada komponen hero.
- Gambar di `public/images` disimpan maksimal 2x ukuran tampilnya. Bahan asli beresolusi penuh tidak ikut disajikan. CSS menyediakan siluet dan bentuk slime ketika gambar gagal dimuat.

## Vercel

Saat mengimpor repositori induk di Vercel, gunakan `portfolio-hero` sebagai Root Directory dan preset Next.js. Proyek dapat dibangun dengan perintah standar `npm run build`.
