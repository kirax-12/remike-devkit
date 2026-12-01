// Pemeriksaan terbilang: jalankan dengan `node scripts/check-terbilang.ts`
// (Node >= 22 menjalankan TypeScript langsung via type stripping.)
import { terbilang } from '../src/lib/terbilang.ts';

interface Kasus {
  input: string;
  rupiah: boolean;
  harap: string;
}

const kasus: Kasus[] = [
  // Wajib dari spesifikasi
  { input: '0', rupiah: false, harap: 'nol' },
  { input: '11', rupiah: false, harap: 'sebelas' },
  { input: '100', rupiah: false, harap: 'seratus' },
  { input: '1000', rupiah: false, harap: 'seribu' },
  { input: '1500500', rupiah: true, harap: 'satu juta lima ratus ribu lima ratus rupiah' },
  { input: '1000000000', rupiah: false, harap: 'satu miliar' },
  { input: '2500,75', rupiah: true, harap: 'dua ribu lima ratus rupiah tujuh puluh lima sen' },

  // Kaidah khusus Bahasa Indonesia
  { input: '10', rupiah: false, harap: 'sepuluh' },
  { input: '12', rupiah: false, harap: 'dua belas' },
  { input: '19', rupiah: false, harap: 'sembilan belas' },
  { input: '115', rupiah: false, harap: 'seratus lima belas' },
  { input: '1001', rupiah: false, harap: 'seribu satu' },
  { input: '1100', rupiah: false, harap: 'seribu seratus' },
  { input: '100000', rupiah: false, harap: 'seratus ribu' },
  { input: '1000000', rupiah: false, harap: 'satu juta' },
  { input: '1000000000000', rupiah: false, harap: 'satu triliun' },
  { input: '2750000000', rupiah: false, harap: 'dua miliar tujuh ratus lima puluh juta' },

  // Format input campuran
  { input: '1.500.500', rupiah: true, harap: 'satu juta lima ratus ribu lima ratus rupiah' },
  { input: '2.500,75', rupiah: true, harap: 'dua ribu lima ratus rupiah tujuh puluh lima sen' },
  { input: '2500.75', rupiah: false, harap: 'dua ribu lima ratus koma tujuh lima' },

  // Desimal & negatif (mode biasa)
  { input: '0,5', rupiah: false, harap: 'nol koma lima' },
  { input: '-17', rupiah: false, harap: 'minus tujuh belas' },
  { input: '-1000', rupiah: true, harap: 'minus seribu rupiah' },

  // Aturan sen (mode Rupiah)
  { input: '100,7', rupiah: true, harap: 'seratus rupiah tujuh puluh sen' },
  { input: '0,50', rupiah: true, harap: 'lima puluh sen' },
  { input: '0', rupiah: true, harap: 'nol rupiah' },
  { input: '2500,756', rupiah: true, harap: 'dua ribu lima ratus rupiah tujuh puluh enam sen' },
  { input: '999,999', rupiah: true, harap: 'seribu rupiah' }, // sen membulat naik, carry ke rupiah
];

let gagal = 0;
for (const k of kasus) {
  let dapat: string;
  try {
    dapat = terbilang(k.input, k.rupiah);
  } catch (e) {
    dapat = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }
  const lulus = dapat === k.harap;
  if (!lulus) gagal += 1;
  console.log(
    `${lulus ? 'LULUS' : 'GAGAL'}  terbilang("${k.input}", rupiah=${k.rupiah})\n` +
      `        dapat : ${dapat}\n` +
      (lulus ? '' : `        harap : ${k.harap}\n`),
  );
}

console.log(`\n${kasus.length - gagal}/${kasus.length} pemeriksaan lulus.`);
if (gagal > 0) process.exit(1);
