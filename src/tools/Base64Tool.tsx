import { useState } from 'react';

/** Encode teks ke Base64 dengan aman untuk UTF-8 (emoji, aksara non-Latin, dll). */
function encodeBase64(teks: string): string {
  const bytes = new TextEncoder().encode(teks);
  let biner = '';
  bytes.forEach((b) => {
    biner += String.fromCharCode(b);
  });
  return btoa(biner);
}

/** Decode Base64 ke teks; melempar error bila Base64 rusak atau bukan UTF-8 valid. */
function decodeBase64(b64: string): string {
  const bersih = b64.replace(/\s+/g, '');
  const biner = atob(bersih); // melempar InvalidCharacterError bila bukan Base64
  const bytes = new Uint8Array(biner.length);
  for (let i = 0; i < biner.length; i += 1) bytes[i] = biner.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64Tool() {
  const [input, setInput] = useState('Halo dari Tangerang 👋');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  function jalankan(mode: 'encode' | 'decode') {
    setError('');
    try {
      setOutput(mode === 'encode' ? encodeBase64(input) : decodeBase64(input));
    } catch {
      setOutput('');
      setError(
        mode === 'encode'
          ? 'Gagal meng-encode teks.'
          : 'Gagal decode: teks ini bukan Base64 yang valid, atau hasil decodenya bukan teks UTF-8.',
      );
    }
  }

  async function salin() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // abaikan
    }
  }

  return (
    <section className="tool">
      <header className="tool-head">
        <h2>Base64</h2>
        <p>
          Encode dan decode Base64 yang aman untuk UTF-8 — teks Bahasa
          Indonesia, emoji, dan aksara lain tidak akan rusak seperti di encoder
          naif yang cuma pakai <span className="mono">btoa</span> mentah.
        </p>
      </header>

      <label className="field-label" htmlFor="b64-input">
        Teks masukan
      </label>
      <textarea
        id="b64-input"
        className="text-area mono"
        rows={6}
        spellCheck={false}
        placeholder="Tulis teks biasa, atau tempel Base64 untuk di-decode…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="action-row">
        <button type="button" className="primary-btn" onClick={() => jalankan('encode')}>
          Encode →
        </button>
        <button type="button" className="primary-btn" onClick={() => jalankan('decode')}>
          ← Decode
        </button>
        <button
          type="button"
          className="mode-btn"
          onClick={() => {
            setInput(output);
            setOutput('');
            setError('');
          }}
          disabled={!output}
        >
          Tukar hasil ke masukan
        </button>
      </div>

      {error && <p className="error-box">{error}</p>}

      {output && (
        <>
          <label className="field-label" htmlFor="b64-output">
            Hasil
          </label>
          <textarea id="b64-output" className="text-area mono" rows={6} readOnly value={output} />
          <div className="action-row">
            <button type="button" className="copy-btn" onClick={salin}>
              Salin hasil
            </button>
          </div>
        </>
      )}
    </section>
  );
}
