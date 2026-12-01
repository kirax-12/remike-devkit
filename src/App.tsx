import { useState } from 'react';
import TerbilangTool from './tools/TerbilangTool';
import JsonTool from './tools/JsonTool';
import Base64Tool from './tools/Base64Tool';
import ColorTool from './tools/ColorTool';

type ToolId = 'terbilang' | 'json' | 'base64' | 'warna';

const DAFTAR: { id: ToolId; nama: string; ringkas: string }[] = [
  { id: 'terbilang', nama: 'Terbilang', ringkas: 'Angka → kata Bahasa Indonesia' },
  { id: 'json', nama: 'JSON Formatter', ringkas: 'Rapikan & validasi JSON' },
  { id: 'base64', nama: 'Base64', ringkas: 'Encode / decode UTF-8' },
  { id: 'warna', nama: 'Konverter Warna', ringkas: 'HEX ↔ RGB ↔ HSL' },
];

export default function App() {
  const [aktif, setAktif] = useState<ToolId>('terbilang');

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark mono">RD</div>
          <div>
            <h1>Remike DevKit</h1>
            <p>Perkakas harian developer</p>
          </div>
        </div>

        <nav className="nav" aria-label="Daftar alat">
          {DAFTAR.map((t) => (
            <button
              key={t.id}
              type="button"
              className={aktif === t.id ? 'nav-item aktif' : 'nav-item'}
              onClick={() => setAktif(t.id)}
              aria-current={aktif === t.id ? 'page' : undefined}
            >
              <span className="nav-nama">{t.nama}</span>
              <span className="nav-ringkas">{t.ringkas}</span>
            </button>
          ))}
        </nav>

        <footer className="sidebar-foot">
          <p>
            Dibuat oleh <strong>Remike Dev</strong> (Wiranata Sutoyo) —
            Tangerang, Indonesia. Semua proses berjalan lokal di browser, tidak
            ada data yang dikirim ke server.
          </p>
        </footer>
      </aside>

      <main className="content">
        {aktif === 'terbilang' && <TerbilangTool />}
        {aktif === 'json' && <JsonTool />}
        {aktif === 'base64' && <Base64Tool />}
        {aktif === 'warna' && <ColorTool />}
      </main>
    </div>
  );
}
