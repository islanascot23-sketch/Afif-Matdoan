import {
  Copy,
  Download,
  Edit3,
  FileText,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatIndonesianDate,
  getLetterTypeLabel,
  LetterRecord,
  OfficeSettings,
} from '../types';
import { LetterPreviewA4 } from './LetterPreviewA4';
import { exportLetterToPdf, exportLetterToWord } from '../services/exportService';

interface LetterDetailModalProps {
  letter: LetterRecord | null;
  settings: OfficeSettings;
  onClose: () => void;
  onEdit: (letter: LetterRecord) => void;
  onDelete: (letter: LetterRecord) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export function LetterDetailModal({
  letter,
  settings,
  onClose,
  onEdit,
  onDelete,
  onNotify,
}: LetterDetailModalProps) {
  if (!letter) return null;

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(letter.nomorSurat);
      onNotify('success', `Nomor ${letter.nomorSurat} disalin ke clipboard.`);
    } catch {
      onNotify('info', `Salin manual: ${letter.nomorSurat}`);
    }
  };

  const handlePdf = async () => {
    try {
      const fname = await exportLetterToPdf(letter, settings);
      onNotify('success', `PDF diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal membuat file PDF.');
    }
  };

  const handleWord = async () => {
    try {
      const fname = await exportLetterToWord(letter, settings);
      onNotify('success', `Dokumen Word diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal membuat file Word.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-[1px] p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF7F0] rounded-2xl border border-[#E5DAC2] shadow-2xl max-w-5xl w-full max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 bg-white border-b border-[#E5DAC2] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#645946]">
              <span className="font-mono font-semibold text-[#6B4F12] tabular-nums">
                {letter.nomorSurat}
              </span>
              <span aria-hidden="true">·</span>
              <span>{getLetterTypeLabel(letter.jenis)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatIndonesianDate(letter.tanggalSurat)}</span>
              {letter.status === 'nomor_saja' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-800">No. Saja</span>
                </>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-semibold text-[#1F1A12] truncate mt-0.5">
              {letter.perihal || '(Belum ada perihal)'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[#645946] hover:text-[#1F1A12] p-1.5 rounded-lg hover:bg-[#F2ECE0] transition-colors"
            aria-label="Tutup pratinjau"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="px-5 py-2.5 bg-[#F2ECE0]/70 border-b border-[#E5DAC2] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] rounded-lg hover:bg-[#FAF7F0] transition-colors whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin Nomor
            </button>
            <button
              type="button"
              onClick={() => onEdit(letter)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#6B4F12] text-white rounded-lg hover:bg-[#563F0E] transition-colors whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {letter.status === 'nomor_saja' ? 'Lengkapi Draft' : 'Edit Surat'}
            </button>
            <button
              type="button"
              onClick={handlePdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] rounded-lg hover:bg-[#FAF7F0] transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {letter.jenis === 'SM' ? 'PDF Disposisi' : 'Download PDF'}
            </button>
            {letter.jenis !== 'SM' && (
              <button
                type="button"
                onClick={handleWord}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] rounded-lg hover:bg-[#FAF7F0] transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                Word (.doc)
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] rounded-lg hover:bg-[#FAF7F0] transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak
            </button>
          </div>
          <button
            type="button"
            onClick={() => onDelete(letter)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Hapus
          </button>
        </div>

        {/* Scrollable A4 Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="text-xs text-[#645946] mb-3 flex flex-wrap items-center gap-2">
            <span>Operator / Pembuat: <strong className="text-[#1F1A12]">{letter.pembuat}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Sifat: <strong className="text-[#1F1A12]">{letter.sifat}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Kode Satker: <strong className="font-mono text-[#1F1A12]">{letter.kodeSatker}</strong></span>
          </div>
          <LetterPreviewA4 id="print-area" letter={letter} settings={settings} />
        </div>
      </div>
    </div>
  );
}
