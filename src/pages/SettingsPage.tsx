import { useState } from 'react';
import {
  Cloud,
  Copy,
  Database,
  DownloadCloud,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  CounterRecord,
  LETTER_TYPES,
  OfficeSettings,
  StorageMode,
  YEARS_RANGE,
} from '../types';
import { storageService, SUPABASE_SQL_SCHEMA } from '../services/storageService';
import { exportJsonBackup } from '../services/exportService';
import { ConfirmModal } from '../components/ConfirmModal';

interface SettingsPageProps {
  settings: OfficeSettings;
  counters: CounterRecord[];
  storageMode: StorageMode;
  onSettingsSaved: (settings: OfficeSettings) => void;
  onDataChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function SettingsPage({
  settings,
  counters,
  storageMode,
  onSettingsSaved,
  onDataChanged,
  onNotify,
}: SettingsPageProps) {
  const [form, setForm] = useState<OfficeSettings>({ ...settings });
  const [counterYear, setCounterYear] = useState<number>(2026);
  const [manualStarts, setManualStarts] = useState<Record<string, number>>({});

  // Supabase optional config
  const initialSupa = storageService.getSupabaseConfig();
  const [supaUrl, setSupaUrl] = useState(initialSupa.url);
  const [supaKey, setSupaKey] = useState(initialSupa.anonKey);
  const [supaBusy, setSupaBusy] = useState(false);

  // Confirm dialogs
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: OfficeSettings = {
      ...form,
      kodeSatker: form.kodeSatker.trim() || 'Kk.31.01',
    };
    storageService.saveSettings(cleaned);
    onSettingsSaved(cleaned);
    onNotify('success', 'Pengaturan kantor & penomoran berhasil disimpan.');
  };

  const getCurrentCounterVal = (key: string) => {
    return counters.find((c) => c.key === key)?.lastNumber ?? 0;
  };

  const handleApplyCounter = async (jenisKey: string, labelKey: string) => {
    const val = manualStarts[labelKey];
    if (val === undefined || Number.isNaN(val) || val < 0) {
      onNotify('info', 'Masukkan angka nomor terakhir yang valid (misal: 10 agar berikutnya 011).');
      return;
    }
    await storageService.setCounterValue(labelKey, counterYear, jenisKey, val);
    await onDataChanged();
    onNotify('success', `Counter ${labelKey} diatur ke ${val} (berikutnya: ${val + 1}).`);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
      onNotify('success', 'Skema SQL Supabase disalin ke clipboard.');
    } catch {
      onNotify('info', 'Silakan salin SQL secara manual dari kotak di bawah.');
    }
  };

  const handleTestSupabase = async () => {
    setSupaBusy(true);
    try {
      const res = await storageService.testSupabaseConnection(supaUrl, supaKey);
      onNotify(res.ok ? 'success' : 'error', res.message);
    } finally {
      setSupaBusy(false);
    }
  };

  const handleEnableSupabase = async () => {
    if (!supaUrl.trim() || !supaKey.trim()) {
      onNotify('error', 'URL dan Anon Key Supabase wajib diisi.');
      return;
    }
    setSupaBusy(true);
    try {
      const res = await storageService.testSupabaseConnection(supaUrl, supaKey);
      if (!res.ok) {
        onNotify('error', res.message);
        return;
      }
      storageService.saveSupabaseConfig({
        url: supaUrl.trim(),
        anonKey: supaKey.trim(),
        enabled: true,
      });
      await onDataChanged();
      onNotify('success', 'Mode Terpusat Supabase diaktifkan.');
    } finally {
      setSupaBusy(false);
    }
  };

  const handleSwitchLocal = async () => {
    storageService.saveSupabaseConfig({
      url: supaUrl.trim(),
      anonKey: supaKey.trim(),
      enabled: false,
    });
    await onDataChanged();
    onNotify('info', 'Kembali ke Mode Lokal (Browser / localStorage).');
  };

  const handlePushSupabase = async () => {
    setSupaBusy(true);
    try {
      const res = await storageService.pushLocalToSupabase(supaUrl, supaKey);
      onNotify(res.ok ? 'success' : 'error', res.message);
    } finally {
      setSupaBusy(false);
    }
  };

  const handlePullSupabase = async () => {
    setSupaBusy(true);
    try {
      const res = await storageService.pullSupabaseToLocal(supaUrl, supaKey);
      onNotify(res.ok ? 'success' : 'error', res.message);
      if (res.ok) await onDataChanged();
    } finally {
      setSupaBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#1F1A12]">Pengaturan Sistem</h1>
        <p className="text-xs text-[#645946] mt-0.5">
          Konfigurasi kode satker, mode counter, nomor awal manual (2026–2035), dan sinkronisasi opsional Supabase
        </p>
      </div>

      {/* Section 1: Office & Numbering */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE0]">
          <h2 className="text-sm font-semibold text-[#1F1A12]">
            Identitas Kop Surat & Format Penomoran
          </h2>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] rounded-lg"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Pengaturan
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Kode Satker (dalam format nomor surat)
            </label>
            <input
              type="text"
              value={form.kodeSatker}
              onChange={(e) => setForm({ ...form, kodeSatker: e.target.value })}
              placeholder="Kk.31.01"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E5DAC2] rounded-lg"
            />
            <p className="text-[11px] text-[#645946] mt-1">
              Pratinjau format: <span className="font-mono font-semibold text-[#6B4F12]">ST-001/{form.kodeSatker || 'Kk.31.01'}/2026</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Mode Counter Nomor Urut
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, counterMode: 'terpisah' })}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                  form.counterMode === 'terpisah'
                    ? 'bg-[#6B4F12] text-white border-[#6B4F12]'
                    : 'bg-[#FAF7F0] text-[#645946] border-[#E5DAC2]'
                }`}
              >
                Terpisah per Jenis
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, counterMode: 'gabungan' })}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                  form.counterMode === 'gabungan'
                    ? 'bg-[#6B4F12] text-white border-[#6B4F12]'
                    : 'bg-[#FAF7F0] text-[#645946] border-[#E5DAC2]'
                }`}
              >
                Mode Gabungan
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#F2ECE0]">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Baris 1 Kop Surat
            </label>
            <input
              type="text"
              value={form.namaKementerian}
              onChange={(e) => setForm({ ...form, namaKementerian: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Baris 2 Kop Surat
            </label>
            <input
              type="text"
              value={form.namaKantor}
              onChange={(e) => setForm({ ...form, namaKantor: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Alamat Kantor
            </label>
            <input
              type="text"
              value={form.alamatKantor}
              onChange={(e) => setForm({ ...form, alamatKantor: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Telepon / Email
            </label>
            <input
              type="text"
              value={form.kontakKantor}
              onChange={(e) => setForm({ ...form, kontakKantor: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#F2ECE0]">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Penandatangan Default
            </label>
            <input
              type="text"
              value={form.penandatanganDefault}
              onChange={(e) => setForm({ ...form, penandatanganDefault: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              NIP Default (Opsional)
            </label>
            <input
              type="text"
              value={form.nipPenandatanganDefault}
              onChange={(e) => setForm({ ...form, nipPenandatanganDefault: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Jabatan Default
            </label>
            <input
              type="text"
              value={form.jabatanPenandatanganDefault.replace(/\n/g, ' ')}
              onChange={(e) => setForm({ ...form, jabatanPenandatanganDefault: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
        </div>
      </form>

      {/* Section 2: Manual Starting Counter */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2ECE0]">
          <div>
            <h2 className="text-sm font-semibold text-[#1F1A12]">
              Nomor Awal Manual per Tahun (2026–2035)
            </h2>
            <p className="text-xs text-[#645946]">
              Masukkan nomor terakhir yang telah terpakai (contoh: isi 451 agar nomor berikutnya menjadi 452).
            </p>
          </div>
          <select
            value={counterYear}
            onChange={(e) => setCounterYear(Number(e.target.value))}
            className="px-3 py-1.5 text-sm font-mono font-semibold bg-white border border-[#E5DAC2] rounded-lg"
          >
            {YEARS_RANGE.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {form.counterMode === 'gabungan' ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2]">
            <div>
              <p className="text-xs font-semibold text-[#1F1A12]">
                Counter Gabungan Tahun {counterYear}
              </p>
              <p className="text-xs text-[#645946] font-mono tabular-nums">
                Terakhir: {getCurrentCounterVal(`GABUNGAN-${counterYear}`)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                placeholder="No. terakhir"
                value={manualStarts[`GABUNGAN-${counterYear}`] ?? ''}
                onChange={(e) =>
                  setManualStarts({
                    ...manualStarts,
                    [`GABUNGAN-${counterYear}`]: parseInt(e.target.value, 10),
                  })
                }
                className="w-28 px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
              />
              <button
                type="button"
                onClick={() => handleApplyCounter('GABUNGAN', `GABUNGAN-${counterYear}`)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#6B4F12] text-white rounded-lg hover:bg-[#563F0E]"
              >
                Simpan
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {LETTER_TYPES.map((t) => {
              const key = `${t.code}-${counterYear}`;
              return (
                <div
                  key={key}
                  className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2] flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1F1A12]">
                      {t.code} — {t.label}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#6B4F12] font-semibold">
                      #{getCurrentCounterVal(key)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="Set terakhir"
                      value={manualStarts[key] ?? ''}
                      onChange={(e) =>
                        setManualStarts({
                          ...manualStarts,
                          [key]: parseInt(e.target.value, 10),
                        })
                      }
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCounter(t.code, key)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#6B4F12] text-white rounded-lg hover:bg-[#563F0E]"
                    >
                      Atur
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Optional Supabase Centralized Sync */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2ECE0]">
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 text-[#6B4F12]" />
            <div>
              <h2 className="text-sm font-semibold text-[#1F1A12]">
                Mode Terpusat Supabase (Opsional)
              </h2>
              <p className="text-xs text-[#645946]">
                Status aktif saat ini:{' '}
                <strong className={storageMode === 'supabase' ? 'text-emerald-700' : 'text-[#6B4F12]'}>
                  {storageMode === 'supabase' ? 'Terhubung Supabase' : 'Mode Lokal (Browser)'}
                </strong>
              </p>
            </div>
          </div>

          {storageMode === 'supabase' && (
            <button
              type="button"
              onClick={handleSwitchLocal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF7F0] border border-[#E5DAC2] text-[#1F1A12] rounded-lg hover:bg-[#F2ECE0]"
            >
              <HardDrive className="w-3.5 h-3.5" />
              Kembali ke Lokal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Supabase Project URL
            </label>
            <input
              type="url"
              value={supaUrl}
              onChange={(e) => setSupaUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Supabase Anon Key
            </label>
            <input
              type="password"
              value={supaKey}
              onChange={(e) => setSupaKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={supaBusy}
            onClick={handleTestSupabase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E5DAC2] text-[#1F1A12] hover:bg-[#F2ECE0] rounded-lg disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${supaBusy ? 'animate-spin' : ''}`} />
            Tes Koneksi
          </button>
          <button
            type="button"
            disabled={supaBusy}
            onClick={handleEnableSupabase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#6B4F12] text-white hover:bg-[#563F0E] rounded-lg disabled:opacity-60"
          >
            <Cloud className="w-3.5 h-3.5" />
            Aktifkan Supabase
          </button>
          <button
            type="button"
            disabled={supaBusy}
            onClick={handlePushSupabase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF7F0] border border-[#E5DAC2] text-[#6B4F12] hover:bg-[#F2ECE0] rounded-lg disabled:opacity-60"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Unggah ke Supabase
          </button>
          <button
            type="button"
            disabled={supaBusy}
            onClick={handlePullSupabase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF7F0] border border-[#E5DAC2] text-[#6B4F12] hover:bg-[#F2ECE0] rounded-lg disabled:opacity-60"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            Tarik dari Supabase
          </button>
        </div>

        {/* Ready-to-copy SQL Schema */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-[#1F1A12]">
              Skema SQL Siap Salin (tabel letters, templates, counters)
            </span>
            <button
              type="button"
              onClick={handleCopySql}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#6B4F12] bg-[#F5ECD2] hover:bg-[#EBDCB0] rounded-md"
            >
              <Copy className="w-3 h-3" />
              Salin SQL
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-[#2B210B] text-[#F5ECD2] text-[11px] font-mono overflow-x-auto max-h-60 leading-relaxed">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>
      </section>

      {/* Section 4: Data Management */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-3 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <h2 className="text-sm font-semibold text-[#1F1A12]">Cadangan & Pemeliharaan Data</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportJsonBackup(storageService.createBackupPayload());
              onNotify('success', 'File backup JSON berhasil diunduh.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FAF7F0] border border-[#E5DAC2] hover:bg-[#F2ECE0] text-[#1F1A12] rounded-lg"
          >
            <DownloadCloud className="w-3.5 h-3.5" />
            Unduh Backup JSON
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] text-[#1F1A12] rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Contoh 2026
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 rounded-lg"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Kosongkan Arsip Surat
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmReset}
        title="Reset Data Contoh?"
        description="Tindakan ini akan mengembalikan data lokal ke contoh awal Kemenhaj Kota Ambon Tahun 2026."
        confirmLabel="Ya, Reset Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          storageService.resetSampleData();
          setConfirmReset(false);
          await onDataChanged();
          onNotify('success', 'Data contoh 2026 berhasil dipulihkan.');
        }}
      />

      <ConfirmModal
        open={confirmClear}
        title="Kosongkan Seluruh Arsip?"
        description="Semua catatan surat dan counter lokal di browser akan dihapus permanen. Pastikan Anda sudah menyimpan Backup JSON."
        confirmLabel="Ya, Kosongkan"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          storageService.clearAllData();
          setConfirmClear(false);
          await onDataChanged();
          onNotify('info', 'Seluruh arsip surat lokal telah dikosongkan.');
        }}
      />
    </div>
  );
}
