# Remike DevKit

Kumpulan perkakas kecil yang sering dipakai developer sehari-hari, dalam satu halaman web. Bintang utamanya **Terbilang** — pengubah angka ke kata Bahasa Indonesia yang benar kaidahnya, lengkap dengan mode Rupiah buat nulis nominal di kuitansi dan invoice.

Semua alat berjalan 100% lokal di browser. Tidak ada data yang dikirim ke mana-mana.

## Daftar Alat

| Alat | Fungsi |
| --- | --- |
| **Terbilang** | Angka → kata Bahasa Indonesia. Mode Rupiah membaca pecahan sebagai sen; mode biasa membaca pecahan digit per digit setelah "koma". Menerima format `1500500`, `1.500.500`, maupun `2.500,75`. |
| **JSON Formatter** | Rapikan JSON (indent 2) atau padatkan jadi satu baris. JSON rusak ditampilkan pesan error parsernya apa adanya, plus ringkasan isi (jumlah objek, array, kunci). |
| **Base64** | Encode/decode Base64 yang aman untuk UTF-8 — emoji dan aksara non-Latin tidak rusak. |
| **Konverter Warna** | Konversi HEX ↔ RGB ↔ HSL dengan pratinjau langsung, pemilih warna, dan tombol salin per format. |

### Aturan sen pada mode Rupiah

Sen dibaca dari dua digit pertama di belakang koma, jadi `,7` berarti 70 sen. Bila ada digit ketiga, sen dibulatkan ke terdekat — contohnya `2500,756` menjadi "dua ribu lima ratus rupiah tujuh puluh enam sen". Bila pembulatan mencapai 100 sen, nilainya naik menjadi 1 rupiah. Kaidah bilangan mengikuti Bahasa Indonesia baku: *seratus* (bukan "satu ratus"), *seribu* (bukan "satu ribu"), *sebelas*, dan seterusnya sampai skala desiliun.

## Teknologi

- React 19 + TypeScript
- Vite 8
- CSS biasa (tanpa framework) — palet netral dengan satu warna aksen
- Logika terbilang murni TypeScript di `src/lib/terbilang.ts`, tanpa dependensi

## Menjalankan Secara Lokal

```bash
npm install
npm run dev      # server pengembangan
npm run build    # build produksi ke folder dist/
npm run check    # menjalankan 28 pemeriksaan logika terbilang
```

Pemeriksaan terbilang mencakup kasus wajib seperti `0`, `11`, `100`, `1000`, `1500500` (mode Rupiah), `1000000000`, desimal `2500,75` dengan sen, angka negatif, dan kasus pembulatan sen yang naik kelas menjadi rupiah.

## Struktur Proyek

```
src/
  lib/terbilang.ts       logika terbilang + pengurai format angka
  tools/TerbilangTool.tsx
  tools/JsonTool.tsx
  tools/Base64Tool.tsx
  tools/ColorTool.tsx
  App.tsx                navigasi sidebar + kerangka halaman
scripts/check-terbilang.ts
```

## Penulis

Remike Dev (Wiranata Sutoyo) — Tangerang, Indonesia.
