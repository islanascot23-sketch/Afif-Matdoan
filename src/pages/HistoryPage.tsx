import { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  FileSpreadsheet,
  FileText,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildPdfFileName,
  formatIndonesianDate,
  getLetterTypeLabel,
  LETTER_TYPES,
  LetterRecord,
  LetterType,
  MONTHS_ID,
  OfficeSettings,
  SIFAT_SURAT_LIST,
  SifatSurat,
  YEARS_RANGE,
} from '../types';
import {
  exportLetterToPdf,
  exportLetterToWord,
  exportSuratTugasCSV,
  exportSuratTugasExcel,
} from '../services/exportService';

interface HistoryPageProps {
  letters: LetterRecord[];
  settings: OfficeSettings;
  selectedYear: number;
  onChangeYear: (year: number) => void;
  onSelectLetter: (letter: LetterRecord) => void;
  onEditLetter: (letter: LetterRecord) => void;
  onDeleteLetter: (letter: LetterRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function HistoryPage({
  letters,
  settings,
  selectedYear,
  onChangeYear,
  onSelectLetter,
  onEditLetter,
  onDeleteLetter,
  onNotify,
}: HistoryPageProps) {
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all');
  const [jenisFilter, setJenisFilter] = useState<LetterType | 'all'>('all');
  const [sifatFilter, setSifatFilter] = useState<SifatSurat | 'all'>('all');
  const [operatorFilter, setOperatorFilter] = useState<string>('all');
  const [keyword, setKeyword] = useState('');

  const yearLetters = useMemo(
    () => letters.filter((l) => l.tahun === selectedYear),
    [letters, selectedYear]
  );

  const operators = useMemo(() => {
    const set = new Set<string>();
    letters.forEach((l) => {
      if (l.pembuat?.trim()) set.add(l.pembuat.trim());
    });
    return Array.from(set).sort();
  }, [letters]);

  const monthCards = useMemo(() => {
    return MONTHS_ID.map((m) => {
      const inMonth = yearLetters.filter((l) => l.bulan === m.value);
      return {
        ...m,
        total: inMonth.length,
        st: inMonth.filter((l) => l.jenis === 'ST').length,
        sm: inMonth.filter((l) => l.jenis === 'SM').length,
        noSaja: inMonth.filter((l) => l.status === 'nomor_saja').length,
      };
    });
  }, [yearLetters]);

  const filteredLetters = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return yearLetters
      .filter((l) => (selectedMonth === 'all' ? true : l.bulan === selectedMonth))
      .filter((l) => (jenisFilter === 'all' ? true : l.jenis === jenisFilter))
      .filter((l) => (sifatFilter === 'all' ? true : l.sifat === sifatFilter))
      .filter((l) => (operatorFilter === 'all' ? true : l.pembuat === operatorFilter))
      .filter((l) => {
        if (!q) return true;
        const empNames = (l.pegawai ?? []).map((p) => `${p.nama} ${p.nip}`).join(' ');
        const haystack = [
          l.nomorSurat,
          l.perihal,
          l.tujuan,
          l.pengirim,
          l.pembuat,
          l.nomorSuratAsal,
          empNames,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => (b.tanggalSurat || '').localeCompare(a.tanggalSurat || '') || b.nomorUrut - a.nomorUrut);
  }, [yearLetters, selectedMonth, jenisFilter, sifatFilter, operatorFilter, keyword]);

  const stFilteredCount = useMemo(() => {
    return yearLetters.filter(
      (l) => l.jenis === 'ST' && (selectedMonth === 'all' || l.bulan === selectedMonth)
    ).length;
  }, [yearLetters, selectedMonth]);

  const handleExportStExcel = () => {
    if (stFilteredCount === 0) {
      onNotify('info', 'Tidak ada data Surat Tugas (ST) pada periode yang dipilih.');
      return;
    }
    exportSuratTugasExcel(letters, selectedYear, selectedMonth);
    onNotify('success', `Excel Surat Tugas (${stFilteredCount} data) berhasil diunduh.`);
  };

  const handleExportStCsv = () => {
    if (stFilteredCount === 0) {
      onNotify('info', 'Tidak ada data Surat Tugas (ST) pada periode yang dipilih.');
      return;
    }
    exportSuratTugasCSV(letters, selectedYear, selectedMonth);
    onNotify('success', `CSV Surat Tugas (${stFilteredCount} data) berhasil diunduh.`);
  };

  const handleCopy = async (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      onNotify('success', `Nomor ${text} disalin ke clipboard.`);
    } catch {
      onNotify('info', `Salin manual: ${text}`);
    }
  };

  const handleRowPdf = async (letter: LetterRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const fname = await exportLetterToPdf(letter, settings);
      onNotify('success', `Diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal mengunduh PDF.');
    }
  };

  const handleRowWord = async (letter: LetterRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const fname = await exportLetterToWord(letter, settings);
      onNotify('success', `Diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal mengunduh Word.');
    }
  };

  const activeMonthLabel =
    selectedMonth === 'all' ? 'Semua 12 Bulan' : MONTHS_ID[selectedMonth - 1]?.label ?? '';

  return (
    <div className="space-y-6">
      {/* Header & Year Selector + Dedicated ST Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1F1A12]">
            Histori & Arsip Penuh 1 Tahun ({selectedYear})
          </h1>
          <p className="text-xs text-[#645946] mt-0.5">
            Kalender bulanan Januari–Desember (2026–2035) · Menampilkan {filteredLetters.length} dokumen
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => onChangeYear(Number(e.target.value))}
            aria-label="Pilih Tahun Arsip"
            className="px-3 py-2 text-sm font-mono font-semibold tabular-nums bg-white border border-[#E5DAC2] rounded-xl text-[#1F1A12]"
          >
            {YEARS_RANGE.map((y) => (
              <option key={y} value={y}>
                Tahun {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportStExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#6B4F12] hover:bg-[#563F0E] text-white rounded-xl transition-colors whitespace-nowrap"
            title={`Download Excel Surat Tugas (${activeMonthLabel} ${selectedYear})`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel ST ({stFilteredCount})
          </button>
          <button
            type="button"
            onClick={handleExportStCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] text-[#1F1A12] rounded-xl transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            CSV ST
          </button>
        </div>
      </div>

      {/* 12-Month Calendar Grid */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-4 sm:p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-semibold text-[#1F1A12]">
            Timeline Bulanan {selectedYear}
          </h2>
          <button
            type="button"
            onClick={() => setSelectedMonth('all')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
              selectedMonth === 'all'
                ? 'bg-[#6B4F12] text-white'
                : 'bg-[#FAF7F0] text-[#645946] hover:bg-[#F2ECE0] border border-[#E5DAC2]'
            }`}
          >
            Semua 12 Bulan ({yearLetters.length})
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {monthCards.map((m) => {
            const active = selectedMonth === m.value;
            return (
              <button
                key={m.value}
                type="button"
                onClick={() => setSelectedMonth(active ? 'all' : m.value)}
                className={`text-left p-3 rounded-xl border transition-colors ${
                  active
                    ? 'bg-[#2B210B] text-white border-[#2B210B]'
                    : m.total > 0
                    ? 'bg-[#FAF7F0] text-[#1F1A12] border-[#E5DAC2] hover:border-[#C59B27]'
                    : 'bg-white text-[#645946] border-[#F2ECE0] hover:bg-[#FAF7F0]'
                }`}
              >
                <p className={`text-xs font-semibold ${active ? 'text-[#F5D782]' : 'text-[#1F1A12]'}`}>
                  {m.label}
                </p>
                <p className="text-lg font-mono font-bold tabular-nums mt-0.5">{m.total}</p>
                <p className={`text-[11px] tabular-nums ${active ? 'text-[#EAE0C8]' : 'text-[#645946]'}`}>
                  ST: {m.st} · SM: {m.sm}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Annual Activity Chart */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <h2 className="text-sm font-semibold text-[#1F1A12] mb-3">
          Grafik Aktivitas Persuratan Tahun {selectedYear}
        </h2>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthCards} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D5" vertical={false} />
              <XAxis
                dataKey="short"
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
                  backgroundColor: '#fff',
                  borderColor: '#E5DAC2',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="total" name="Total Surat" fill="#6B4F12" radius={[4, 4, 0, 0]} />
              <Bar dataKey="st" name="Surat Tugas (ST)" fill="#C59B27" radius={[4, 4, 0, 0]} />
              <Bar dataKey="sm" name="Surat Masuk (SM)" fill="#8B7355" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Full Filters */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] p-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#645946] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Cari nomor, perihal, nama pegawai, NIP, pengirim..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7F0] border border-[#E5DAC2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:bg-white"
            />
          </div>

          <select
            value={jenisFilter}
            onChange={(e) => setJenisFilter(e.target.value as LetterType | 'all')}
            aria-label="Filter Jenis Naskah"
            className="px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-xl"
          >
            <option value="all">Semua Jenis Naskah</option>
            {LETTER_TYPES.map((t) => (
              <option key={t.code} value={t.code}>
                {t.code} — {t.label}
              </option>
            ))}
          </select>

          <select
            value={sifatFilter}
            onChange={(e) => setSifatFilter(e.target.value as SifatSurat | 'all')}
            aria-label="Filter Sifat Surat"
            className="px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-xl"
          >
            <option value="all">Semua Sifat Surat</option>
            {SIFAT_SURAT_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={operatorFilter}
            onChange={(e) => setOperatorFilter(e.target.value)}
            aria-label="Filter Nama Operator"
            className="px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-xl"
          >
            <option value="all">Semua Operator</option>
            {operators.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Archive Table */}
      <section className="bg-white rounded-2xl border border-[#E5DAC2] shadow-[0_2px_10px_rgba(43,33,11,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF7F0] border-b border-[#E5DAC2] text-[11px] font-semibold text-[#645946]">
                <th className="py-3 px-4 whitespace-nowrap">Nomor Surat</th>
                <th className="py-3 px-4 whitespace-nowrap">Jenis</th>
                <th className="py-3 px-4">Perihal / Tujuan</th>
                <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                <th className="py-3 px-4 whitespace-nowrap">Operator</th>
                <th className="py-3 px-4 whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0] text-[13px]">
              {filteredLetters.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-[#645946]">
                    Tidak ada surat ditemukan untuk filter <strong>{activeMonthLabel}</strong> tahun{' '}
                    <strong>{selectedYear}</strong>.
                  </td>
                </tr>
              ) : (
                filteredLetters.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => onSelectLetter(l)}
                    className="hover:bg-[#FAF7F0] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-[#6B4F12] whitespace-nowrap">
                      {l.nomorSurat}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-[#1F1A12]">{l.jenis}</span>
                      <span className="text-xs text-[#645946] hidden md:inline">
                        {' '}· {getLetterTypeLabel(l.jenis)}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-[300px]">
                      <p className="font-medium text-[#1F1A12] truncate">{l.perihal || '-'}</p>
                      <p className="text-xs text-[#645946] truncate">
                        {l.jenis === 'SM'
                          ? `Pengirim: ${l.pengirim || '-'}`
                          : l.jenis === 'ST' && (l.pegawai?.length ?? 0) > 0
                          ? `Pegawai: ${l.pegawai?.map((p) => p.nama).join(', ')}`
                          : l.tujuan
                          ? `Kepada: ${l.tujuan.split('\n')[0]}`
                          : `Sifat: ${l.sifat}`}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-[#645946] tabular-nums whitespace-nowrap">
                      {formatIndonesianDate(l.tanggalSurat)}
                    </td>
                    <td className="py-3 px-4 text-[#1F1A12] whitespace-nowrap">{l.pembuat}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold">
                      {l.status === 'nomor_saja' ? (
                        <span className="text-amber-800">No. Saja</span>
                      ) : l.status === 'tercatat' ? (
                        <span className="text-[#6B4F12]">Surat Masuk</span>
                      ) : (
                        <span className="text-emerald-800">Draft Lengkap</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => handleCopy(l.nomorSurat, e)}
                          className="p-1.5 text-[#645946] hover:text-[#6B4F12] hover:bg-[#F2ECE0] rounded-lg"
                          title="Salin Nomor"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleRowPdf(l, e)}
                          className="p-1.5 text-[#6B4F12] hover:bg-[#F5ECD2] rounded-lg"
                          title={`Unduh PDF: ${buildPdfFileName(l)}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {l.jenis !== 'SM' && (
                          <button
                            type="button"
                            onClick={(e) => handleRowWord(l, e)}
                            className="p-1.5 text-[#645946] hover:text-[#1F1A12] hover:bg-[#F2ECE0] rounded-lg"
                            title="Unduh Word (.doc)"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {l.jenis !== 'SM' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditLetter(l);
                            }}
                            className="p-1.5 text-[#645946] hover:text-[#6B4F12] hover:bg-[#F2ECE0] rounded-lg"
                            title={l.status === 'nomor_saja' ? 'Lengkapi Draft' : 'Edit'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteLetter(l);
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
