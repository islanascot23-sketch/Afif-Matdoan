import { useMemo } from 'react';
import {
  ArrowRight,
  Copy,
  FilePlus2,
  Hash,
  Inbox,
  ScrollText,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatIndonesianDate,
  getLetterTypeLabel,
  LETTER_TYPES,
  LetterRecord,
  MONTHS_ID,
  OfficeSettings,
  PageRoute,
  YEARS_RANGE,
} from '../types';
import { storageService } from '../services/storageService';

interface DashboardPageProps {
  letters: LetterRecord[];
  settings: OfficeSettings;
  selectedYear: number;
  onChangeYear: (year: number) => void;
  onNavigate: (route: PageRoute) => void;
  onOpenQuickNumber: () => void;
  onSelectLetter: (letter: LetterRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function DashboardPage({
  letters,
  settings,
  selectedYear,
  onChangeYear,
  onNavigate,
  onOpenQuickNumber,
  onSelectLetter,
  onNotify,
}: DashboardPageProps) {
  const yearLetters = useMemo(
    () => letters.filter((l) => l.tahun === selectedYear),
    [letters, selectedYear]
  );

  const stats = useMemo(() => {
    const total = yearLetters.length;
    const st = yearLetters.filter((l) => l.jenis === 'ST').length;
    const nomorSaja = yearLetters.filter((l) => l.status === 'nomor_saja').length;
    const sm = yearLetters.filter((l) => l.jenis === 'SM').length;
    return { total, st, nomorSaja, sm };
  }, [yearLetters]);

  const monthlyData = useMemo(() => {
    return MONTHS_ID.map((m) => {
      const inMonth = yearLetters.filter((l) => l.bulan === m.value);
      return {
        bulan: m.short,
        fullMonth: m.label,
        Total: inMonth.length,
        ST: inMonth.filter((l) => l.jenis === 'ST').length,
      };
    });
  }, [yearLetters]);

  const recentLetters = useMemo(() => {
    return [...letters]
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 7);
  }, [letters]);

  const nextNumbers = useMemo(() => {
    return LETTER_TYPES.filter((t) => t.code !== 'SM').map((t) => ({
      code: t.code,
      label: t.label,
      next: storageService.computeNextNumber(t.code, selectedYear, settings, undefined, letters)
        .formatted,
    }));
  }, [selectedYear, settings, letters]);

  const copyText = async (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      onNotify('success', `Nomor ${text} disalin ke clipboard.`);
    } catch {
      onNotify('info', `Salin manual: ${text}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#2B210B] via-[#3F3011] to-[#6B4F12] text-white p-6 sm:p-8 shadow-md border border-[#C59B27]/30 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5 max-w-2xl">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/95 p-1.5 shadow-lg shrink-0 flex items-center justify-center">
              <img
                src={settings.logoUrl}
                alt="Logo Kementerian Haji dan Umrah"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-[#F5D782]">
                {settings.namaKantor}
              </p>
              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight leading-snug mt-0.5 text-balance">
                SiSurat — Agenda, Penomoran & Arsip Surat Otomatis
              </h1>
              <p className="text-xs sm:text-sm text-[#EAE0C8] mt-1.5 leading-relaxed">
                Akses terbuka seluruh staf tanpa login · Kode Satker{' '}
                <span className="font-mono font-semibold text-white">{settings.kodeSatker}</span>{' '}
                · Arsip penuh 2026–2035
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenQuickNumber}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#C59B27] hover:bg-[#D4AA36] text-[#1F1A12] rounded-xl transition-colors whitespace-nowrap shadow-sm"
            >
              <Hash className="w-4 h-4" />
              Ambil No. Surat
            </button>
            <button
              type="button"
              onClick={() => onNavigate('compose')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/25 rounded-xl transition-colors whitespace-nowrap"
            >
              <FilePlus2 className="w-4 h-4" />
              Buat Surat
            </button>
          </div>
        </div>
      </section>

      {/* Year Filter + 4 KPI Cards */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#1F1A12]">Ringkasan Tahun {selectedYear}</h2>
          <p className="text-xs text-[#645946]">
            Statistik real-time nomor surat, tugas kedinasan, reservasi, dan surat masuk
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="dash-year" className="text-xs font-medium text-[#645946]">
            Tahun Arsip:
          </label>
          <select
            id="dash-year"
            value={selectedYear}
            onChange={(e) => onChangeYear(Number(e.target.value))}
            className="px-3 py-1.5 text-sm font-mono tabular-nums font-medium bg-white border border-[#E5DAC2] rounded-lg text-[#1F1A12] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
          >
            {YEARS_RANGE.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-xl border border-[#E5DAC2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
          <div className="flex items-center justify-between text-[#645946]">
            <span className="text-xs font-medium">Total Surat</span>
            <ScrollText className="w-4 h-4 text-[#6B4F12]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums font-mono text-[#1F1A12] mt-2">
            {stats.total}
          </p>
          <p className="text-xs text-[#645946] mt-1">Semua naskah {selectedYear}</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5DAC2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
          <div className="flex items-center justify-between text-[#645946]">
            <span className="text-xs font-medium">Surat Tugas (ST)</span>
            <Hash className="w-4 h-4 text-[#C59B27]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums font-mono text-[#6B4F12] mt-2">
            {stats.st}
          </p>
          <p className="text-xs text-[#645946] mt-1">Siap ekspor XLSX / CSV</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5DAC2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
          <div className="flex items-center justify-between text-[#645946]">
            <span className="text-xs font-medium">Reservasi No. Saja</span>
            <Copy className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums font-mono text-amber-800 mt-2">
            {stats.nomorSaja}
          </p>
          <p className="text-xs text-[#645946] mt-1">Menunggu dilengkapi</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5DAC2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
          <div className="flex items-center justify-between text-[#645946]">
            <span className="text-xs font-medium">Surat Masuk (SM)</span>
            <Inbox className="w-4 h-4 text-[#6B4F12]" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold tabular-nums font-mono text-[#1F1A12] mt-2">
            {stats.sm}
          </p>
          <p className="text-xs text-[#645946] mt-1">Agenda & lembar disposisi</p>
        </div>
      </section>

      {/* Chart + Next Available Numbers */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E5DAC2] p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1F1A12]">
                Aktivitas Surat Bulanan ({selectedYear})
              </h3>
              <p className="text-xs text-[#645946]">
                Perbandingan total seluruh naskah dan Surat Tugas (ST)
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B4F12] hover:text-[#563F0E] whitespace-nowrap"
            >
              Histori 1 Tahun
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D5" vertical={false} />
                <XAxis
                  dataKey="bulan"
                  tick={{ fontSize: 11, fill: '#645946' }}
                  axisLine={{ stroke: '#E5DAC2' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#645946' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E5DAC2',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#1F1A12',
                  }}
                />
                <Bar dataKey="Total" name="Total Surat" fill="#6B4F12" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ST" name="Surat Tugas (ST)" fill="#C59B27" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E5DAC2] p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#1F1A12]">Nomor Berikutnya ({selectedYear})</h3>
            <p className="text-xs text-[#645946] mb-3.5">
              Mode:{' '}
              <span className="font-semibold text-[#1F1A12]">
                {settings.counterMode === 'gabungan' ? 'Gabungan' : 'Terpisah per Jenis'}
              </span>
            </p>
            <div className="divide-y divide-[#F2ECE0]">
              {nextNumbers.map((item) => (
                <div
                  key={item.code}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1F1A12]">{item.code}</p>
                    <p className="text-[#645946]">{item.label}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => copyText(item.next, e)}
                    title="Salin nomor pratinjau"
                    className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium text-[#6B4F12] hover:bg-[#FAF7F0] px-2 py-1 rounded-md transition-colors"
                  >
                    {item.next}
                    <Copy className="w-3 h-3 opacity-70" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('incoming')}
            className="mt-4 w-full py-2 px-3 text-xs font-semibold text-[#6B4F12] bg-[#FAF7F0] hover:bg-[#F2ECE0] border border-[#E5DAC2] rounded-lg transition-colors"
          >
            Catat Surat Masuk & Disposisi
          </button>
        </div>
      </section>

      {/* Recent Letters Table */}
      <section className="bg-white rounded-xl border border-[#E5DAC2] shadow-[0_2px_10px_rgba(43,33,11,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5DAC2] flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#1F1A12]">Aktivitas Surat Terbaru</h3>
            <p className="text-xs text-[#645946]">
              Klik baris untuk membuka pratinjau A4, unduh PDF/Word, atau melengkapi reservasi
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-[#6B4F12] hover:text-[#563F0E] whitespace-nowrap"
          >
            Lihat Semua
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF7F0] border-b border-[#E5DAC2] text-[11px] font-semibold text-[#645946]">
                <th className="py-2.5 px-4 whitespace-nowrap">Nomor Surat</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Jenis</th>
                <th className="py-2.5 px-4">Perihal</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Tanggal</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Operator</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0] text-[13px]">
              {recentLetters.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[#645946]">
                    Belum ada arsip surat. Klik <strong>Ambil No. Surat</strong> atau{' '}
                    <strong>Buat Surat</strong> untuk memulai.
                  </td>
                </tr>
              ) : (
                recentLetters.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => onSelectLetter(l)}
                    className="hover:bg-[#FAF7F0]/80 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono tabular-nums font-medium text-[#6B4F12] whitespace-nowrap">
                      {l.nomorSurat}
                    </td>
                    <td className="py-2.5 px-4 text-[#1F1A12] whitespace-nowrap">
                      {l.jenis} <span className="text-[#645946] text-xs hidden sm:inline">· {getLetterTypeLabel(l.jenis)}</span>
                    </td>
                    <td className="py-2.5 px-4 text-[#1F1A12] max-w-[300px] truncate">
                      {l.perihal || '-'}
                    </td>
                    <td className="py-2.5 px-4 text-[#645946] tabular-nums whitespace-nowrap">
                      {formatIndonesianDate(l.tanggalSurat)}
                    </td>
                    <td className="py-2.5 px-4 text-[#1F1A12] whitespace-nowrap">{l.pembuat}</td>
                    <td className="py-2.5 px-4 whitespace-nowrap text-xs font-medium">
                      {l.status === 'nomor_saja' ? (
                        <span className="text-amber-800">No. Saja</span>
                      ) : l.status === 'tercatat' ? (
                        <span className="text-[#6B4F12]">Surat Masuk</span>
                      ) : (
                        <span className="text-emerald-800">Draft Lengkap</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => copyText(l.nomorSurat, e)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#6B4F12] hover:bg-[#F2ECE0] rounded-md transition-colors"
                        title="Salin nomor surat"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Salin
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
