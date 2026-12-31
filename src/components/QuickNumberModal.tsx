import { useMemo, useState } from 'react';
import { Check, Copy, Hash, X } from 'lucide-react';
import {
  LETTER_TYPES,
  LetterRecord,
  LetterType,
  OfficeSettings,
  YEARS_RANGE,
} from '../types';
import { storageService } from '../services/storageService';

interface QuickNumberModalProps {
  open: boolean;
  settings: OfficeSettings;
  letters: LetterRecord[];
  onClose: () => void;
  onReserved: (record: LetterRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function QuickNumberModal({
  open,
  settings,
  letters,
  onClose,
  onReserved,
  onNotify,
}: QuickNumberModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultDate = todayIso.startsWith('202') ? todayIso : '2026-12-30';
  const [jenis, setJenis] = useState<LetterType>('ST');
  const [tanggalSurat, setTanggalSurat] = useState(defaultDate);
  const [perihal, setPerihal] = useState('');
  const [pembuat, setPembuat] = useState('');
  const [reservedNumber, setReservedNumber] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedYear = useMemo(() => {
    const y = parseInt(tanggalSurat.slice(0, 4), 10);
    return YEARS_RANGE.includes(y) ? y : 2026;
  }, [tanggalSurat]);

  const preview = useMemo(() => {
    return storageService.computeNextNumber(jenis, selectedYear, settings, undefined, letters);
  }, [jenis, selectedYear, settings, letters]);

  if (!open) return null;

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pembuat.trim()) {
      onNotify('error', 'Nama Pembuat Laporan / Operator wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      const month = Math.min(12, Math.max(1, parseInt(tanggalSurat.slice(5, 7), 10) || 1));
      const draft: LetterRecord = {
        id: '',
        nomorSurat: preview.formatted,
        nomorUrut: preview.nextNumber,
        jenis,
        kodeSatker: settings.kodeSatker,
        tahun: selectedYear,
        bulan: month,
        tanggalSurat,
        sifat: 'Biasa',
        status: 'nomor_saja',
        perihal: perihal.trim() || `Reservasi Nomor ${jenis}`,
        tujuan: '',
        pembuat: pembuat.trim(),
        tempatTtd: settings.tempatDefault,
        jabatanPenandatangan: settings.jabatanPenandatanganDefault,
        penandatangan: settings.penandatanganDefault,
        nipPenandatangan: settings.nipPenandatanganDefault,
        tampilkanNip: settings.tampilkanNipDefault,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const { letter } = await storageService.saveLetter(draft, true);
      setReservedNumber(letter.nomorSurat);
      onReserved(letter);

      try {
        await navigator.clipboard.writeText(letter.nomorSurat);
        onNotify('success', `Nomor ${letter.nomorSurat} berhasil dipesan & disalin ke clipboard.`);
      } catch {
        onNotify('success', `Nomor ${letter.nomorSurat} berhasil dipesan dan dicatat di histori.`);
      }
    } catch {
      onNotify('error', 'Gagal memesan nomor surat. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyAgain = async () => {
    if (!reservedNumber) return;
    try {
      await navigator.clipboard.writeText(reservedNumber);
      onNotify('info', `Nomor ${reservedNumber} disalin ulang.`);
    } catch {
      onNotify('info', `Salin manual: ${reservedNumber}`);
    }
  };

  const handleClose = () => {
    setReservedNumber(null);
    setPerihal('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-[#E5DAC2] shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DAC2] bg-[#FAF7F0]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#6B4F12] text-white">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#1F1A12]">Ambil Nomor Surat Cepat</h3>
              <p className="text-xs text-[#645946]">
                Pesan nomor, kunci counter, & salin otomatis ke clipboard
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-[#645946] hover:text-[#1F1A12] p-1.5 rounded-lg"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {reservedNumber ? (
          <div className="p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6" />
            </div>
            <p className="text-xs uppercase tracking-wider text-[#645946] font-medium">
              Nomor Berhasil Dipesan & Dikunci
            </p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-[#6B4F12] mt-1.5 select-all">
              {reservedNumber}
            </p>
            <p className="text-xs text-[#645946] mt-2">
              Tercatat di Histori dengan penanda <span className="font-semibold">No. Saja</span> agar dapat dilengkapi kapan saja.
            </p>
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyAgain}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#6B4F12] hover:bg-[#563F0E] text-white rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4" />
                Salin Ulang
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] hover:bg-[#F2ECE0] rounded-lg transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReserve} className="p-6 space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2] flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#645946]">Nomor Berikutnya</span>
              <span className="font-mono font-semibold text-base tabular-nums text-[#6B4F12]">
                {preview.formatted}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
                  Jenis Naskah
                </label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as LetterType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                >
                  {LETTER_TYPES.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.code} — {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
                  Tanggal Surat (2026–2035)
                </label>
                <input
                  type="date"
                  min="2026-01-01"
                  max="2035-12-31"
                  value={tanggalSurat}
                  onChange={(e) => setTanggalSurat(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
                Nama Pengambil / Operator <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={pembuat}
                onChange={(e) => setPembuat(e.target.value)}
                placeholder="Contoh: Aida Nurmala Umarella"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
                Perihal Singkat (Opsional)
              </label>
              <input
                type="text"
                value={perihal}
                onChange={(e) => setPerihal(e.target.value)}
                placeholder="Contoh: ST Rapat Koordinasi BMN"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-[#1F1A12] bg-white border border-[#E5DAC2] rounded-lg hover:bg-[#F2ECE0] transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#6B4F12] hover:bg-[#563F0E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                <Copy className="w-4 h-4" />
                {submitting ? 'Memproses...' : 'Ambil & Salin Nomor'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
