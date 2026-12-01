import { useMemo, useState } from 'react';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function hexKeRgb(hex: string): Rgb | null {
  const m = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbKeHex({ r, g, b }: Rgb): string {
  const dua = (n: number) => n.toString(16).padStart(2, '0');
  return `#${dua(r)}${dua(g)}${dua(b)}`.toUpperCase();
}

function rgbKeHsl({ r, g, b }: Rgb): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const maks = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (maks + min) / 2;
  if (maks === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = maks - min;
  const s = l > 0.5 ? d / (2 - maks - min) : d / (maks + min);
  let h = 0;
  if (maks === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (maks === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default function ColorTool() {
  const [hex, setHex] = useState('#BC3F16');
  const rgb = useMemo(() => hexKeRgb(hex), [hex]);
  const hsl = useMemo(() => (rgb ? rgbKeHsl(rgb) : null), [rgb]);

  function ubahKanal(kanal: keyof Rgb, nilai: string) {
    if (!rgb) return;
    const n = Math.max(0, Math.min(255, Number(nilai) || 0));
    setHex(rgbKeHex({ ...rgb, [kanal]: n }));
  }

  async function salin(teks: string) {
    try {
      await navigator.clipboard.writeText(teks);
    } catch {
      // abaikan
    }
  }

  const hexBersih = rgb ? rgbKeHex(rgb) : '';

  return (
    <section className="tool">
      <header className="tool-head">
        <h2>Konverter Warna</h2>
        <p>
          Konversi warna antar format HEX, RGB, dan HSL — buat mindahin warna
          dari Figma ke CSS (atau sebaliknya) tanpa buka kalkulator. Geser
          kanal RGB-nya, pratinjau berubah langsung.
        </p>
      </header>

      <div className="color-layout">
        <div
          className="color-swatch"
          style={{ backgroundColor: rgb ? hexBersih : 'transparent' }}
          aria-label="Pratinjau warna"
        >
          {!rgb && <span>HEX tidak valid</span>}
        </div>

        <div className="color-fields">
          <label className="field-label" htmlFor="col-hex">
            HEX
          </label>
          <div className="copy-row">
            <input
              id="col-hex"
              className="text-input mono"
              type="text"
              spellCheck={false}
              value={hex}
              onChange={(e) => setHex(e.target.value)}
            />
            <input
              type="color"
              className="color-picker"
              aria-label="Pilih warna"
              value={rgb ? hexBersih.toLowerCase() : '#000000'}
              onChange={(e) => setHex(e.target.value.toUpperCase())}
            />
          </div>
          {rgb && (
            <button type="button" className="copy-btn" onClick={() => salin(hexBersih)}>
              Salin {hexBersih}
            </button>
          )}

          <label className="field-label">RGB</label>
          {rgb ? (
            <>
              <div className="rgb-grid mono">
                {(['r', 'g', 'b'] as const).map((k) => (
                  <label key={k} className="rgb-cell">
                    <span>{k.toUpperCase()}</span>
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={rgb[k]}
                      onChange={(e) => ubahKanal(k, e.target.value)}
                    />
                  </label>
                ))}
              </div>
              <div className="copy-row">
                <code className="value-code">rgb({rgb.r}, {rgb.g}, {rgb.b})</code>
                <button
                  type="button"
                  className="copy-btn"
                  onClick={() => salin(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
                >
                  Salin
                </button>
              </div>
            </>
          ) : (
            <p className="muted">Perbaiki HEX dulu untuk melihat RGB.</p>
          )}

          <label className="field-label">HSL</label>
          {hsl ? (
            <div className="copy-row">
              <code className="value-code">hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</code>
              <button
                type="button"
                className="copy-btn"
                onClick={() => salin(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`)}
              >
                Salin
              </button>
            </div>
          ) : (
            <p className="muted">—</p>
          )}
        </div>
      </div>
    </section>
  );
}
