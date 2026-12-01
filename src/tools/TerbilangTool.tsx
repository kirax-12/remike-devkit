import { useMemo, useState } from 'react';
import { terbilang, kapital, uraiAngka, formatRibuan } from '../lib/terbilang';

const CONTOH = ['1500500', '2750000000', '2500,75', '1000000000'];

export default function TerbilangTool() {
  const [input, setInput] = useState('1500500');
  const [rupiah, setRupiah] = useState(true);
  const [tersalin, setTersalin] = useState(false);

  const hasil = useMemo(() => {
    if (input.trim() === '') return { teks: '', angka: '', error: '' };
    try {
      const { bulat, pecahan } = uraiAngka(input);
      const angka =
        formatRibuan(bulat) + (pecahan !== '' ? `,${pecahan}` : '');
      return { teks: kapital(terbilang(input, rupiah)), angka, error: '' };
    } catch (e) {
      return {
        teks: '',
        angka: '',
        error: e instanceof Error ? e.message : 'Format angka tidak dikenali.',
      };
    }
  }, [input, rupiah]);

  async function salin() {
    if (!hasil.teks) return;
    try {
      await navigator.clipboard.writeText(hasil.teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 1600);
    } catch {
      // Clipboard tidak tersedia (mis. konteks non-HTTPS); abaikan.
    }
  }

  return (
    <section className="tool">
      <header className="tool-head">
        <h2>Terbilang</h2>
        <p>
          Ubah angka menjadi kata dalam Bahasa Indonesia — alat andalan buat
          nulis nominal di kuitansi, invoice, dan kontrak tanpa takut salah
          baca. Kaidahnya baku: <em>seratus</em>, <em>seribu</em>,{' '}
          <em>sebelas</em>.
        </p>
      </header>

      <label className="field-label" htmlFor="tb-input">
        Angka
      </label>
      <input
        id="tb-input"
        className="text-input mono"
        type="text"
        inputMode="decimal"
        placeholder="Contoh: 1500500 atau 2.500,75"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="chip-row" aria-label="Contoh angka">
        {CONTOH.map((c) => (
          <button key={c} type="button" className="chip mono" onClick={() => setInput(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="mode-row" role="group" aria-label="Mode">
        <button
          type="button"
          className={rupiah ? 'mode-btn aktif' : 'mode-btn'}
          onClick={() => setRupiah(true)}
        >
          Mode Rupiah
        </button>
        <button
          type="button"
          className={!rupiah ? 'mode-btn aktif' : 'mode-btn'}
          onClick={() => setRupiah(false)}
        >
          Angka Biasa
        </button>
      </div>

      {hasil.error ? (
        <p className="error-box">{hasil.error}</p>
      ) : (
        <div className="result-box">
          <div className="result-angka mono">{rupiah ? `Rp${hasil.angka}` : hasil.angka}</div>
          <p className="result-teks">{hasil.teks || '—'}</p>
          <button type="button" className="copy-btn" onClick={salin} disabled={!hasil.teks}>
            {tersalin ? 'Tersalin ✓' : 'Salin hasil'}
          </button>
        </div>
      )}

      <div className="note-box">
        <strong>Aturan sen (Mode Rupiah):</strong> sen dibaca dari dua digit
        pertama di belakang koma — jadi <span className="mono">,7</span> berarti
        70 sen. Bila ada digit ketiga, sen dibulatkan ke terdekat (mis.{' '}
        <span className="mono">2500,756</span> → 76 sen), dan bila hasil
        pembulatan mencapai 100 sen, nilainya naik menjadi 1 rupiah. Di mode
        Angka Biasa, pecahan dibaca digit per digit setelah kata{' '}
        <em>koma</em>.
      </div>
    </section>
  );
}
