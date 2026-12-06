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
- Ganti `public/images/zulkarnaen-portrait.webp` dan `public/images/rimuru.png`. Gunakan gambar transparan. Jika nama file berubah, sesuaikan `HERO_ASSETS` pada komponen. CSS menyediakan siluet dan bentuk slime ketika gambar gagal dimuat.

## Vercel

Saat mengimpor repositori induk di Vercel, gunakan `portfolio-hero` sebagai Root Directory dan preset Next.js. Proyek dapat dibangun dengan perintah standar `npm run build`.
