// Terbilang: angka -> kata dalam Bahasa Indonesia.
// Mengikuti kaidah baku: 100 = "seratus" (bukan "satu ratus"),
// 1000 = "seribu" (bukan "satu ribu"), 11 = "sebelas", dst.

const SATUAN = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];

// Skala per kelompok 3 digit, dari kelompok paling kanan.
const SKALA = [
  '',
  'ribu',
  'juta',
  'miliar',
  'triliun',
  'kuadriliun',
  'kuintiliun',
  'sekstiliun',
  'septiliun',
  'oktiliun',
  'noniliun',
  'desiliun',
];

/** Ubah 1..999 menjadi kata. Mengembalikan '' untuk 0. */
function diBawahSeribu(n: number): string {
  const bagian: string[] = [];

  const ratus = Math.floor(n / 100);
  const sisa = n % 100;

  if (ratus === 1) {
    bagian.push('seratus');
  } else if (ratus > 1) {
    bagian.push(`${SATUAN[ratus]} ratus`);
  }

  if (sisa > 0) {
    if (sisa < 12) {
      bagian.push(SATUAN[sisa]);
    } else if (sisa < 20) {
      bagian.push(`${SATUAN[sisa - 10]} belas`);
    } else {
      const puluh = Math.floor(sisa / 10);
      const ekor = sisa % 10;
      bagian.push(ekor === 0 ? `${SATUAN[puluh]} puluh` : `${SATUAN[puluh]} puluh ${SATUAN[ekor]}`);
    }
  }

  return bagian.join(' ');
}

/** Ubah string digit bulat (tanpa tanda) menjadi kata. '' tidak valid; "0" -> "nol". */
function bilanganBulat(digit: string): string {
  const bersih = digit.replace(/^0+(?=\d)/, '');
  if (bersih === '0') return 'nol';

  // Potong per 3 digit dari kanan.
  const kelompok: number[] = [];
  for (let i = bersih.length; i > 0; i -= 3) {
    kelompok.unshift(Number(bersih.slice(Math.max(0, i - 3), i)));
  }

  if (kelompok.length > SKALA.length) {
    throw new Error('Angka terlalu besar untuk dibaca.');
  }

  const kata: string[] = [];
  kelompok.forEach((nilai, idx) => {
    if (nilai === 0) return;
    const skala = SKALA[kelompok.length - 1 - idx];
    if (skala === 'ribu' && nilai === 1) {
      kata.push('seribu');
    } else {
      kata.push(`${diBawahSeribu(nilai)} ${skala}`.trim());
    }
  });

  return kata.join(' ');
}

export interface AngkaTerurai {
  negatif: boolean;
  /** Digit bagian bulat, tanpa pemisah ribuan. */
  bulat: string;
  /** Digit di belakang koma, apa adanya ('' bila tidak ada). */
  pecahan: string;
}

/**
 * Urai input pengguna menjadi bagian bulat + pecahan.
 * Format yang diterima:
 *  - "1500500", "1.500.500" (titik = pemisah ribuan)
 *  - "2500,75" atau "2500.75" (koma/titik = desimal)
 *  - awalan "-" untuk negatif
 */
export function uraiAngka(raw: string): AngkaTerurai {
  let s = raw.trim().replace(/\s+/g, '');
  if (s === '') throw new Error('Masukkan angka terlebih dahulu.');

  let negatif = false;
  if (s.startsWith('-')) {
    negatif = true;
    s = s.slice(1);
  } else if (s.startsWith('+')) {
    s = s.slice(1);
  }

  let bulat = '';
  let pecahan = '';

  if (s.includes(',')) {
    const idx = s.lastIndexOf(',');
    bulat = s.slice(0, idx).replace(/\./g, '');
    pecahan = s.slice(idx + 1);
  } else if (s.includes('.')) {
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      // Semua titik adalah pemisah ribuan, mis. 1.500.500
      bulat = s.replace(/\./g, '');
    } else {
      const idx = s.lastIndexOf('.');
      bulat = s.slice(0, idx).replace(/\./g, '');
      pecahan = s.slice(idx + 1);
    }
  } else {
    bulat = s;
  }

  if (!/^\d+$/.test(bulat) || (pecahan !== '' && !/^\d+$/.test(pecahan))) {
    throw new Error('Format angka tidak dikenali. Contoh yang benar: 1500500 atau 2.500,75');
  }

  return { negatif, bulat, pecahan };
}

/** Baca pecahan digit per digit: "75" -> "tujuh lima". */
function bacaPecahan(pecahan: string): string {
  return pecahan
    .split('')
    .map((d) => (d === '0' ? 'nol' : SATUAN[Number(d)]))
    .join(' ');
}

/**
 * Aturan sen untuk mode Rupiah:
 * sen diambil dari dua digit pertama di belakang koma, dibulatkan ke atas
 * bila digit ketiga >= 5 (dengan carry ke rupiah bila sen menjadi 100).
 * ",7" berarti 70 sen. Pecahan yang membulat menjadi 0 sen diabaikan.
 */
function hitungSen(pecahan: string): { sen: number; carry: boolean } {
  if (pecahan === '') return { sen: 0, carry: false };
  const dua = (pecahan + '00').slice(0, 2);
  let sen = Number(dua);
  if (pecahan.length > 2 && Number(pecahan[2]) >= 5) sen += 1;
  if (sen === 100) return { sen: 0, carry: true };
  return { sen, carry: false };
}

/** Tambah 1 ke string digit bulat (untuk carry dari pembulatan sen). */
function tambahSatu(digit: string): string {
  const arr = digit.split('');
  let i = arr.length - 1;
  while (i >= 0 && arr[i] === '9') {
    arr[i] = '0';
    i -= 1;
  }
  if (i < 0) return '1' + arr.join('');
  arr[i] = String(Number(arr[i]) + 1);
  return arr.join('');
}

/**
 * Konversi angka menjadi kata Bahasa Indonesia.
 * @param raw input pengguna, mis. "1500500" atau "2.500,75"
 * @param rupiah bila true: tambahkan "rupiah", dan pecahan dibaca sebagai sen.
 */
export function terbilang(raw: string, rupiah: boolean): string {
  const { negatif, bulat, pecahan } = uraiAngka(raw);
  const hasil: string[] = [];

  if (rupiah) {
    const { sen, carry } = hitungSen(pecahan);
    const bulatFinal = carry ? tambahSatu(bulat) : bulat;
    const nolSemua = /^0+$/.test(bulatFinal) && sen === 0;

    if (!nolSemua) {
      if (!/^0+$/.test(bulatFinal)) hasil.push(`${bilanganBulat(bulatFinal)} rupiah`);
      if (sen > 0) hasil.push(`${diBawahSeribu(sen)} sen`);
    } else {
      hasil.push('nol rupiah');
    }
  } else {
    hasil.push(bilanganBulat(bulat));
    if (pecahan !== '') {
      hasil.push(`koma ${bacaPecahan(pecahan)}`);
    }
  }

  const teks = hasil.join(' ');
  return negatif && teks !== 'nol' && teks !== 'nol rupiah' ? `minus ${teks}` : teks;
}

/** Kapitalkan huruf pertama. */
export function kapital(teks: string): string {
  return teks.charAt(0).toUpperCase() + teks.slice(1);
}

/** Format string digit bulat dengan pemisah ribuan ala Indonesia: "1500500" -> "1.500.500". */
export function formatRibuan(digit: string): string {
  const bersih = digit.replace(/^0+(?=\d)/, '');
  return bersih.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
