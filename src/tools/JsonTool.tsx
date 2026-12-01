import { useMemo, useState } from 'react';

type Status = { ok: true; ringkas: string } | { ok: false; pesan: string };

function hitungIsi(data: unknown): { objek: number; array: number; kunci: number } {
  let objek = 0;
  let array = 0;
  let kunci = 0;
  const tumpukan: unknown[] = [data];
  while (tumpukan.length > 0) {
    const item = tumpukan.pop();
    if (Array.isArray(item)) {
      array += 1;
      tumpukan.push(...item);
    } else if (item !== null && typeof item === 'object') {
      objek += 1;
      const entri = Object.entries(item as Record<string, unknown>);
      kunci += entri.length;
      tumpukan.push(...entri.map(([, v]) => v));
    }
  }
  return { objek, array, kunci };
}

export default function JsonTool() {
  const [input, setInput] = useState(
    '{"nama":"Remike Dev","kota":"Tangerang","keahlian":["Roblox","Figma","React"],"aktif":true}',
  );
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState<Status | null>(null);

  const karakter = useMemo(() => input.length, [input]);

  function proses(mode: 'rapi' | 'padat') {
    try {
      const data: unknown = JSON.parse(input);
      const teks = mode === 'rapi' ? JSON.stringify(data, null, 2) : JSON.stringify(data);
      setOutput(teks);
      const { objek, array, kunci } = hitungIsi(data);
      setStatus({
        ok: true,
        ringkas: `JSON valid — ${objek} objek, ${array} array, ${kunci} kunci.`,
      });
    } catch (e) {
      setOutput('');
      setStatus({
        ok: false,
        pesan: e instanceof Error ? e.message : 'JSON tidak valid.',
      });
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
        <h2>JSON Formatter</h2>
        <p>
          Tempel JSON dari API, config, atau log — rapikan jadi mudah dibaca,
          atau padatkan jadi satu baris. Kalau ada yang salah, pesan error dari
          parser ditampilkan apa adanya biar gampang dilacak.
        </p>
      </header>

      <label className="field-label" htmlFor="json-input">
        JSON masukan <span className="muted">({karakter} karakter)</span>
      </label>
      <textarea
        id="json-input"
        className="text-area mono"
        rows={8}
        spellCheck={false}
        placeholder='{"contoh": true}'
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="action-row">
        <button type="button" className="primary-btn" onClick={() => proses('rapi')}>
          Rapikan (indent 2)
        </button>
        <button type="button" className="mode-btn" onClick={() => proses('padat')}>
          Padatkan
        </button>
        <button
          type="button"
          className="mode-btn"
          onClick={() => {
            setInput('');
            setOutput('');
            setStatus(null);
          }}
        >
          Bersihkan
        </button>
      </div>

      {status &&
        (status.ok ? (
          <p className="ok-box">{status.ringkas}</p>
        ) : (
          <p className="error-box mono">{status.pesan}</p>
        ))}

      {output && (
        <>
          <label className="field-label" htmlFor="json-output">
            Hasil
          </label>
          <textarea
            id="json-output"
            className="text-area mono"
            rows={10}
            readOnly
            value={output}
          />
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
