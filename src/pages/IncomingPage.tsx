import { useMemo, useState } from 'react';
import { Download, Eye, Inbox, Printer, RotateCcw, Save } from 'lucide-react';
import {
  DISPOSISI_UNITS,
  formatIndonesianDate,
  LetterRecord,
  OfficeSettings,
  SIFAT_SURAT_LIST,
  SifatSurat,
  YEARS_RANGE,
} from '../types';
import { storageService } from '../services/storageService';
import { exportLetterToPdf } from '../services/exportService';
import { LetterPreviewA4 } from '../components/LetterPreviewA4';

interface IncomingPageProps {
  settings: OfficeSettings;
  letters: LetterRecord[];
  onSaved: (letter: LetterRecord, isNew: boolean) => void;
  onSelectLetter: (letter: LetterRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

function defaultDate(): string {
  const iso = new Date().toISOString().slice(0, 10);
  return iso.startsWith('202') ? iso : '2026-12-30';
}

export function IncomingPage({
  settings,
  letters,
  onSaved,
  onSelectLetter,
  onNotify,
}: IncomingPageProps) {
  const [nomorSuratAsal, setNomorSuratAsal] = useState('');
  const [pengirim, setPengirim] = useState('');
  const [tanggalSurat, setTanggalSurat] = useState(defaultDate());
  const [tanggalTerima, setTanggalTerima] = useState(defaultDate());
  const [sifat, setSifat] = useState<SifatSurat>('Biasa');
  const [perihal, setPerihal] = useState('');
  const [ringkasanIsi, setRingkasanIsi] = useState('');
  const [pembuat, setPembuat] = useState('');
  const [disposisiKepada, setDisposisiKepada] = useState<string[]>([DISPOSISI_UNITS[0]]);
  const [isiDisposisi, setIsiDisposisi] = useState('');
  const [catatanDisposisi, setCatatanDisposisi] = useState('');
  const [tanggalDisposisi, setTanggalDisposisi] = useState(defaultDate());
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedYear = useMemo(() => {
    const y = parseInt((tanggalTerima || tanggalSurat).slice(0, 4), 10);
    return YEARS_RANGE.includes(y) ? y : 2026;
  }, [tanggalTerima, tanggalSurat]);

  const selectedMonth = useMemo(() => {
    return Math.min(12, Math.max(1, parseInt((tanggalTerima || tanggalSurat).slice(5, 7), 10) || 1));
  }, [tanggalTerima, tanggalSurat]);

  const nextAgenda = useMemo(() => {
    return storageService.computeNextNumber('SM', selectedYear, settings, undefined, letters);
  }, [selectedYear, settings, letters]);

  const incomingList = useMemo(() => {
    return letters
      .filter((l) => l.jenis === 'SM')
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [letters]);

  const previewRecord: LetterRecord = useMemo(
    () => ({
      id: 'sm-preview',
      nomorSurat: nextAgenda.formatted,
      nomorUrut: nextAgenda.nextNumber,
      jenis: 'SM',
      kodeSatker: settings.kodeSatker,
      tahun: selectedYear,
      bulan: selectedMonth,
      tanggalSurat,
      sifat,
      status: 'tercatat',
      perihal,
      tujuan: settings.namaKantor,
      pembuat,
      nomorSuratAsal,
      pengirim,
      tanggalTerima,
      ringkasanIsi,
      disposisiKepada,
      isiDisposisi,
      catatanDisposisi,
      tanggalDisposisi,
      tempatTtd: settings.tempatDefault,
      jabatanPenandatangan: settings.jabatanPenandatanganDefault,
      penandatangan: settings.penandatanganDefault,
      nipPenandatangan: settings.nipPenandatanganDefault,
      tampilkanNip: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [
      nextAgenda,
      settings,
      selectedYear,
      selectedMonth,
      tanggalSurat,
      sifat,
      perihal,
      pembuat,
      nomorSuratAsal,
      pengirim,
      tanggalTerima,
      ringkasanIsi,
      disposisiKepada,
      isiDisposisi,
      catatanDisposisi,
      tanggalDisposisi,
    ]
  );

  const toggleUnit = (unit: string) => {
    setDisposisiKepada((prev) =>
      prev.includes(unit) ? prev.filter((u) => u !== unit) : [...prev, unit]
    );
  };

  const resetForm = () => {
    setNomorSuratAsal('');
    setPengirim('');
    setPerihal('');
    setRingkasanIsi('');
    setIsiDisposisi('');
    setCatatanDisposisi('');
    setDisposisiKepada([DISPOSISI_UNITS[0]]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pembuat.trim()) {
      onNotify('error', 'Nama Operator / Pencatat wajib diisi.');
      return;
    }
    if (!pengirim.trim() || !perihal.trim()) {
      onNotify('error', 'Pengirim dan Perihal surat masuk wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const { letter } = await storageService.saveLetter(previewRecord, true);
      onSaved(letter, true);
      onNotify('success', `Surat Masuk ${letter.nomorSurat} tercatat & siap cetak disposisi.`);
      resetForm();
    } catch {
      onNotify('error', 'Gagal mencatat surat masuk.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = async (rec: LetterRecord) => {
    try {
      const fname = await exportLetterToPdf(rec, settings);
      onNotify('success', `Lembar Disposisi diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal membuat PDF Lembar Disposisi.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1F1A12]">
            Agenda Surat Masuk & Lembar Disposisi
          </h1>
          <p className="text-xs text-[#645946] mt-0.5">
            Nomor agenda berikutnya:{' '}
            <span className="font-mono font-semibold text-[#6B4F12]">
              {nextAgenda.formatted}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E5DAC2] text-[#1F1A12] hover:bg-[#F2ECE0] rounded-xl transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          {showPreview ? 'Tutup Pratinjau Disposisi' : 'Lihat Pratinjau Disposisi'}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* Form Registrasi SM */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#F2ECE0]">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-[#6B4F12]" />
              <h2 className="text-sm font-semibold text-[#1F1A12]">Catat Surat Masuk Baru</h2>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#645946] hover:text-[#1F1A12]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Nomor Surat Asal
              </label>
              <input
                type="text"
                value={nomorSuratAsal}
                onChange={(e) => setNomorSuratAsal(e.target.value)}
                placeholder="Contoh: UND-1077/KW.31.SJ/2026"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Sifat Surat
              </label>
              <select
                value={sifat}
                onChange={(e) => setSifat(e.target.value as SifatSurat)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              >
                {SIFAT_SURAT_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Pengirim / Instansi Asal <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={pengirim}
              onChange={(e) => setPengirim(e.target.value)}
              placeholder="Contoh: Kantor Kementerian Haji dan Umrah Provinsi Maluku"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Tanggal Surat
              </label>
              <input
                type="date"
                min="2026-01-01"
                max="2035-12-31"
                value={tanggalSurat}
                onChange={(e) => setTanggalSurat(e.target.value)}
                className="w-full px-2.5 py-2 text-xs tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Tanggal Terima
              </label>
              <input
                type="date"
                min="2026-01-01"
                max="2035-12-31"
                value={tanggalTerima}
                onChange={(e) => setTanggalTerima(e.target.value)}
                className="w-full px-2.5 py-2 text-xs tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Tgl. Disposisi
              </label>
              <input
                type="date"
                min="2026-01-01"
                max="2035-12-31"
                value={tanggalDisposisi}
                onChange={(e) => setTanggalDisposisi(e.target.value)}
                className="w-full px-2.5 py-2 text-xs tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Nama Operator / Pencatat <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={pembuat}
              onChange={(e) => setPembuat(e.target.value)}
              placeholder="Contoh: Muh Afif Rahamyamtel"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Perihal Surat Masuk <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={perihal}
              onChange={(e) => setPerihal(e.target.value)}
              placeholder="Contoh: Undangan Kegiatan Penguatan Tata Kelola BMN"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Ringkasan Isi
            </label>
            <textarea
              rows={2}
              value={ringkasanIsi}
              onChange={(e) => setRingkasanIsi(e.target.value)}
              placeholder="Uraian singkat isi surat masuk..."
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>

          {/* Exact 7 Official Disposisi Units */}
          <div className="pt-2 border-t border-[#F2ECE0]">
            <label className="block text-xs font-semibold text-[#1F1A12] mb-2">
              Disposisi Kepada (7 Unit Resmi)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DISPOSISI_UNITS.map((unit, idx) => {
                const checked = disposisiKepada.includes(unit);
                return (
                  <label
                    key={unit}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#F5ECD2] border-[#C59B27] text-[#1F1A12] font-semibold'
                        : 'bg-[#FAF7F0] border-[#E5DAC2] text-[#645946] hover:bg-[#F2ECE0]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleUnit(unit)}
                      className="rounded border-[#C59B27] text-[#6B4F12] focus:ring-[#C59B27]"
                    />
                    <span>
                      {idx + 1}. {unit}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Isi Disposisi / Instruksi
              </label>
              <textarea
                rows={2}
                value={isiDisposisi}
                onChange={(e) => setIsiDisposisi(e.target.value)}
                placeholder="Harap ditindaklanjuti sesuai prosedur..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Catatan Tambahan
              </label>
              <textarea
                rows={2}
                value={catatanDisposisi}
                onChange={(e) => setCatatanDisposisi(e.target.value)}
                placeholder="Opsional..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] disabled:opacity-60 rounded-xl transition-colors"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Simpan Agenda SM'}
            </button>
            <button
              type="button"
              onClick={() => handleExportPdf(previewRecord)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1F1A12] bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-xl transition-colors"
            >
              <Download className="w-4 h-4" />
              PDF Lembar Disposisi
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1F1A12] bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-xl transition-colors"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </button>
          </div>
        </form>

        {/* Right: Preview OR Agenda Table */}
        <div className="space-y-5">
          {showPreview ? (
            <div className="overflow-x-auto">
              <LetterPreviewA4 id="print-area" letter={previewRecord} settings={settings} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5DAC2] shadow-[0_2px_10px_rgba(43,33,11,0.03)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5DAC2] flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#1F1A12]">
                    Daftar Agenda Surat Masuk ({incomingList.length})
                  </h2>
                  <p className="text-xs text-[#645946]">
                    Klik baris untuk membuka dan mencetak Lembar Disposisi
                  </p>
                </div>
              </div>
              <div className="divide-y divide-[#F2ECE0] max-h-[600px] overflow-y-auto">
                {incomingList.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#645946]">
                    Belum ada surat masuk tercatat.
                  </div>
                ) : (
                  incomingList.map((sm) => (
                    <div
                      key={sm.id}
                      onClick={() => onSelectLetter(sm)}
                      className="p-4 hover:bg-[#FAF7F0] cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#645946]">
                            <span className="font-mono font-semibold text-[#6B4F12] tabular-nums">
                              {sm.nomorSurat}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatIndonesianDate(sm.tanggalTerima || sm.tanggalSurat)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#1F1A12]">{sm.sifat}</span>
                          </div>
                          <p className="text-sm font-semibold text-[#1F1A12] mt-1">
                            {sm.perihal}
                          </p>
                          <p className="text-xs text-[#645946] mt-0.5">
                            Dari: {sm.pengirim} ({sm.nomorSuratAsal || 'tanpa no. asal'})
                          </p>
                          {(sm.disposisiKepada ?? []).length > 0 && (
                            <p className="text-xs text-[#6B4F12] mt-1.5">
                              Disposisi: {(sm.disposisiKepada ?? []).join(' · ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportPdf(sm);
                          }}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#6B4F12] bg-[#FAF7F0] border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-lg"
                          title="Unduh PDF Lembar Disposisi"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
