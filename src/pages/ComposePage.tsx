import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Eye,
  FileText,
  Hash,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  EmployeeRow,
  formatIndonesianDate,
  LETTER_TYPES,
  LetterRecord,
  LetterTemplate,
  LetterType,
  OfficeSettings,
  SIFAT_SURAT_LIST,
  SifatSurat,
  YEARS_RANGE,
} from '../types';
import { BMN_ST_SAMPLE } from '../data/defaultData';
import { storageService } from '../services/storageService';
import { LetterPreviewA4 } from '../components/LetterPreviewA4';
import { exportLetterToPdf, exportLetterToWord } from '../services/exportService';

interface ComposePageProps {
  settings: OfficeSettings;
  letters: LetterRecord[];
  templates: LetterTemplate[];
  editingLetter: LetterRecord | null;
  selectedTemplateId?: string | null;
  onClearEditing: () => void;
  onSaved: (letter: LetterRecord, isNew: boolean) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const OUTGOING_TYPES = LETTER_TYPES.filter((t) => t.code !== 'SM');

function defaultDateWithinRange(): string {
  const iso = new Date().toISOString().slice(0, 10);
  return iso.startsWith('202') ? iso : '2026-12-30';
}

function makeEmptyEmployee(): EmployeeRow {
  return {
    id: `emp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    nama: '',
    nip: '',
    pangkatGol: '',
  };
}

export function ComposePage({
  settings,
  letters,
  templates,
  editingLetter,
  selectedTemplateId,
  onClearEditing,
  onSaved,
  onNotify,
}: ComposePageProps) {
  const [composeMode, setComposeMode] = useState<'draft' | 'number_only'>('draft');
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [saving, setSaving] = useState(false);

  // Common form state
  const [jenis, setJenis] = useState<Exclude<LetterType, 'SM'>>('ST');
  const [tanggalSurat, setTanggalSurat] = useState<string>(defaultDateWithinRange());
  const [sifat, setSifat] = useState<SifatSurat>('Penting');
  const [perihal, setPerihal] = useState('');
  const [tujuan, setTujuan] = useState('');
  const [lampiran, setLampiran] = useState('');
  const [pembuat, setPembuat] = useState('');
  const [templateId, setTemplateId] = useState<string>('');

  // ST specific
  const [menimbang, setMenimbang] = useState<string[]>([
    'bahwa dalam rangka kelancaran pelaksanaan tugas kedinasan pada Kantor Kementerian Haji dan Umrah Kota Ambon, dipandang perlu menugaskan pegawai;',
    'bahwa berdasarkan pertimbangan sebagaimana dalam huruf a, perlu menetapkan surat tugas.',
  ]);
  const [dasarTugas, setDasarTugas] = useState<string[]>([
    'Peraturan Menteri Haji dan Umrah Nomor 1 Tahun 2025 tentang Organisasi dan Tata Kerja;',
  ]);
  const [pegawai, setPegawai] = useState<EmployeeRow[]>([makeEmptyEmployee()]);
  const [untukKegiatan, setUntukKegiatan] = useState('');
  const [tanggalPelaksanaan, setTanggalPelaksanaan] = useState('');
  const [waktuPelaksanaan, setWaktuPelaksanaan] = useState('');
  const [tempatTugas, setTempatTugas] = useState('');

  // S / ND / U / SK body
  const [salamPembuka, setSalamPembuka] = useState("Assalamu'alaikum Wr. Wb.");
  const [isiSurat, setIsiSurat] = useState('');
  const [salamPenutup, setSalamPenutup] = useState(
    "Demikian disampaikan, atas perhatian dan kerja samanya diucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb."
  );
  const [tembusan, setTembusan] = useState('');
  const [tentang, setTentang] = useState('');
  const [memutuskanMenetapkan, setMemutuskanMenetapkan] = useState('');
  const [hariTanggalAcara, setHariTanggalAcara] = useState('');
  const [waktuAcara, setWaktuAcara] = useState('');
  const [tempatAcara, setTempatAcara] = useState('');
  const [acara, setAcara] = useState('');

  // Signatory
  const [tempatTtd, setTempatTtd] = useState(settings.tempatDefault);
  const [jabatanPenandatangan, setJabatanPenandatangan] = useState(
    settings.jabatanPenandatanganDefault
  );
  const [penandatangan, setPenandatangan] = useState(settings.penandatanganDefault);
  const [nipPenandatangan, setNipPenandatangan] = useState(settings.nipPenandatanganDefault);
  const [tampilkanNip, setTampilkanNip] = useState(settings.tampilkanNipDefault);

  // Reservation result
  const [lastReserved, setLastReserved] = useState<string | null>(null);

  // Populate when editing existing letter (or completing a "No. Saja" reservation)
  useEffect(() => {
    if (!editingLetter || editingLetter.jenis === 'SM') return;
    setComposeMode('draft');
    setJenis(editingLetter.jenis);
    setTanggalSurat(editingLetter.tanggalSurat || defaultDateWithinRange());
    setSifat(editingLetter.sifat || 'Biasa');
    setPerihal(editingLetter.perihal || '');
    setTujuan(editingLetter.tujuan || '');
    setLampiran(editingLetter.lampiran || '');
    setPembuat(editingLetter.pembuat || '');
    setTemplateId(editingLetter.templateId || '');
    setMenimbang(editingLetter.menimbang?.length ? editingLetter.menimbang : ['']);
    setDasarTugas(editingLetter.dasarTugas?.length ? editingLetter.dasarTugas : ['']);
    setPegawai(editingLetter.pegawai?.length ? editingLetter.pegawai : [makeEmptyEmployee()]);
    setUntukKegiatan(editingLetter.untukKegiatan || '');
    setTanggalPelaksanaan(editingLetter.tanggalPelaksanaan || '');
    setWaktuPelaksanaan(editingLetter.waktuPelaksanaan || '');
    setTempatTugas(editingLetter.tempatTugas || '');
    setSalamPembuka(editingLetter.salamPembuka ?? "Assalamu'alaikum Wr. Wb.");
    setIsiSurat(editingLetter.isiSurat || '');
    setSalamPenutup(editingLetter.salamPenutup ?? '');
    setTembusan(editingLetter.tembusan || '');
    setTentang(editingLetter.tentang || '');
    setMemutuskanMenetapkan(editingLetter.memutuskanMenetapkan || '');
    setHariTanggalAcara(editingLetter.hariTanggalAcara || '');
    setWaktuAcara(editingLetter.waktuAcara || '');
    setTempatAcara(editingLetter.tempatAcara || '');
    setAcara(editingLetter.acara || '');
    setTempatTtd(editingLetter.tempatTtd || settings.tempatDefault);
    setJabatanPenandatangan(
      editingLetter.jabatanPenandatangan || settings.jabatanPenandatanganDefault
    );
    setPenandatangan(editingLetter.penandatangan || settings.penandatanganDefault);
    setNipPenandatangan(editingLetter.nipPenandatangan || settings.nipPenandatanganDefault);
    setTampilkanNip(editingLetter.tampilkanNip ?? settings.tampilkanNipDefault);
  }, [editingLetter, settings]);

  // Apply selected template from TemplatesPage
  useEffect(() => {
    if (!selectedTemplateId) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    if (!tpl) return;
    applyTemplate(tpl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTemplateId]);

  const selectedYear = useMemo(() => {
    const y = parseInt(tanggalSurat.slice(0, 4), 10);
    return YEARS_RANGE.includes(y) ? y : 2026;
  }, [tanggalSurat]);

  const selectedMonth = useMemo(() => {
    return Math.min(12, Math.max(1, parseInt(tanggalSurat.slice(5, 7), 10) || 1));
  }, [tanggalSurat]);

  const nextNumberInfo = useMemo(() => {
    return storageService.computeNextNumber(jenis, selectedYear, settings, undefined, letters);
  }, [jenis, selectedYear, settings, letters]);

  const activeNomorSurat = editingLetter ? editingLetter.nomorSurat : nextNumberInfo.formatted;
  const activeNomorUrut = editingLetter ? editingLetter.nomorUrut : nextNumberInfo.nextNumber;

  const availableTemplates = useMemo(
    () => templates.filter((t) => t.jenis === jenis),
    [templates, jenis]
  );

  const previewLetter: LetterRecord = useMemo(
    () => ({
      id: editingLetter?.id || 'preview',
      nomorSurat: activeNomorSurat,
      nomorUrut: activeNomorUrut,
      jenis,
      kodeSatker: editingLetter?.kodeSatker || settings.kodeSatker,
      tahun: selectedYear,
      bulan: selectedMonth,
      tanggalSurat,
      sifat,
      status: composeMode === 'number_only' ? 'nomor_saja' : 'draft_lengkap',
      perihal,
      tujuan,
      lampiran,
      pembuat,
      templateId,
      menimbang,
      dasarTugas,
      pegawai,
      untukKegiatan,
      tanggalPelaksanaan,
      waktuPelaksanaan,
      tempatTugas,
      salamPembuka,
      isiSurat,
      salamPenutup,
      tembusan,
      tentang,
      memutuskanMenetapkan,
      hariTanggalAcara,
      waktuAcara,
      tempatAcara,
      acara,
      tempatTtd,
      jabatanPenandatangan,
      penandatangan,
      nipPenandatangan,
      tampilkanNip,
      createdAt: editingLetter?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [
      editingLetter,
      activeNomorSurat,
      activeNomorUrut,
      jenis,
      settings.kodeSatker,
      selectedYear,
      selectedMonth,
      tanggalSurat,
      sifat,
      composeMode,
      perihal,
      tujuan,
      lampiran,
      pembuat,
      templateId,
      menimbang,
      dasarTugas,
      pegawai,
      untukKegiatan,
      tanggalPelaksanaan,
      waktuPelaksanaan,
      tempatTugas,
      salamPembuka,
      isiSurat,
      salamPenutup,
      tembusan,
      tentang,
      memutuskanMenetapkan,
      hariTanggalAcara,
      waktuAcara,
      tempatAcara,
      acara,
      tempatTtd,
      jabatanPenandatangan,
      penandatangan,
      nipPenandatangan,
      tampilkanNip,
    ]
  );

  const loadSampleBmn = () => {
    setJenis('ST');
    setPerihal(BMN_ST_SAMPLE.perihal);
    setTujuan(BMN_ST_SAMPLE.tujuan);
    setMenimbang([...BMN_ST_SAMPLE.menimbang]);
    setDasarTugas([...BMN_ST_SAMPLE.dasarTugas]);
    setPegawai(BMN_ST_SAMPLE.pegawai.map((p) => ({ ...p, id: `${p.id}-${Date.now()}` })));
    setUntukKegiatan(BMN_ST_SAMPLE.untukKegiatan);
    setTanggalPelaksanaan(BMN_ST_SAMPLE.tanggalPelaksanaan);
    setWaktuPelaksanaan(BMN_ST_SAMPLE.waktuPelaksanaan);
    setTempatTugas(BMN_ST_SAMPLE.tempatTugas);
    setJabatanPenandatangan(BMN_ST_SAMPLE.jabatanPenandatangan);
    setPenandatangan(BMN_ST_SAMPLE.penandatangan);
    setNipPenandatangan(BMN_ST_SAMPLE.nipPenandatangan);
    setTampilkanNip(false);
    if (!pembuat) setPembuat('Aida Nurmala Umarella');
    onNotify('info', 'Contoh resmi Surat Tugas BMN Kota Ambon berhasil dimuat.');
  };

  const applyTemplate = (tpl: LetterTemplate) => {
    setJenis(tpl.jenis);
    setTemplateId(tpl.id);
    if (tpl.menimbangDefault?.length) setMenimbang([...tpl.menimbangDefault]);
    if (tpl.dasarDefault?.length) setDasarTugas([...tpl.dasarDefault]);
    if (tpl.salamPembukaDefault !== undefined) setSalamPembuka(tpl.salamPembukaDefault);
    if (tpl.salamPenutupDefault !== undefined) setSalamPenutup(tpl.salamPenutupDefault);

    // Substitute variables into body preview
    const pegawaiListText = pegawai
      .filter((p) => p.nama.trim())
      .map((p, i) => `${i + 1}. ${p.nama} (NIP ${p.nip}) — ${p.pangkatGol}`)
      .join('\n');

    const interpolated = tpl.konten
      .replaceAll('{{nomor_surat}}', activeNomorSurat)
      .replaceAll('{{tanggal_surat}}', formatIndonesianDate(tanggalSurat))
      .replaceAll('{{tujuan}}', tujuan || '[Tujuan]')
      .replaceAll('{{perihal}}', perihal || '[Perihal]')
      .replaceAll('{{daftar_pegawai}}', pegawaiListText || '[Daftar Pegawai]')
      .replaceAll('{{menimbang}}', menimbang.map((m, i) => `${String.fromCharCode(97 + i)}. ${m}`).join('\n'))
      .replaceAll('{{dasar_tugas}}', dasarTugas.map((d, i) => `${i + 1}. ${d}`).join('\n'))
      .replaceAll('{{tempat_tugas}}', tempatTugas || tujuan || '[Tempat]')
      .replaceAll('{{tanggal_pelaksanaan}}', tanggalPelaksanaan || '[Tanggal Pelaksanaan]')
      .replaceAll('{{waktu_pelaksanaan}}', waktuPelaksanaan || '[Waktu]')
      .replaceAll('{{penandatangan}}', penandatangan || settings.penandatanganDefault)
      .replaceAll('{{nip_penandatangan}}', nipPenandatangan || settings.nipPenandatanganDefault)
      .replaceAll('{{jabatan}}', jabatanPenandatangan.replace(/\n/g, ' '))
      .replaceAll('{{pembuat}}', pembuat || '[Operator]');

    if (tpl.jenis !== 'ST') {
      setIsiSurat(interpolated);
    }
    onNotify('info', `Template "${tpl.nama}" diterapkan.`);
  };

  const handleResetForm = () => {
    onClearEditing();
    setPerihal('');
    setTujuan('');
    setLampiran('');
    setIsiSurat('');
    setUntukKegiatan('');
    setTanggalPelaksanaan('');
    setWaktuPelaksanaan('');
    setTempatTugas('');
    setPegawai([makeEmptyEmployee()]);
    setLastReserved(null);
  };

  const handleReserveNumberOnly = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pembuat.trim()) {
      onNotify('error', 'Nama Pembuat Laporan / Operator wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const payload: LetterRecord = {
        ...previewLetter,
        id: '',
        status: 'nomor_saja',
        perihal: perihal.trim() || `Reservasi Nomor ${jenis}`,
      };
      const { letter } = await storageService.saveLetter(payload, true);
      onSaved(letter, true);
      setLastReserved(letter.nomorSurat);
      try {
        await navigator.clipboard.writeText(letter.nomorSurat);
        onNotify('success', `Nomor ${letter.nomorSurat} dipesan, dikunci & disalin ke clipboard!`);
      } catch {
        onNotify('success', `Nomor ${letter.nomorSurat} dipesan dan dicatat di histori.`);
      }
    } catch {
      onNotify('error', 'Gagal memesan nomor surat.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pembuat.trim()) {
      onNotify('error', 'Nama Pembuat Laporan / Operator wajib diisi agar pengambil surat tercatat.');
      return;
    }
    if (!perihal.trim()) {
      onNotify('error', 'Perihal / Kegiatan surat wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const isNew = !editingLetter;
      const payload: LetterRecord = {
        ...previewLetter,
        status: 'draft_lengkap',
      };
      const { letter } = await storageService.saveLetter(payload, isNew);
      onSaved(letter, isNew);
      onNotify(
        'success',
        isNew
          ? `Surat ${letter.nomorSurat} disimpan ke histori.`
          : `Perubahan pada ${letter.nomorSurat} berhasil disimpan.`
      );
    } catch {
      onNotify('error', 'Gagal menyimpan surat ke histori.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      const fname = await exportLetterToPdf(previewLetter, settings);
      onNotify('success', `PDF diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal mengunduh PDF.');
    }
  };

  const handleExportWord = async () => {
    try {
      const fname = await exportLetterToWord(previewLetter, settings);
      onNotify('success', `File Word (.doc) diunduh: ${fname}`);
    } catch {
      onNotify('error', 'Gagal mengunduh file Word.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1F1A12]">
            {editingLetter
              ? editingLetter.status === 'nomor_saja'
                ? `Lengkapi Reservasi ${editingLetter.nomorSurat}`
                : `Edit Surat ${editingLetter.nomorSurat}`
              : 'Buat Surat & Ambil Nomor'}
          </h1>
          <p className="text-xs text-[#645946] mt-0.5">
            Nomor otomatis terkunci format{' '}
            <span className="font-mono font-medium text-[#6B4F12]">
              {activeNomorSurat}
            </span>
          </p>
        </div>

        {!editingLetter && (
          <div className="inline-flex p-1 bg-[#F2ECE0] border border-[#E5DAC2] rounded-xl self-start">
            <button
              type="button"
              onClick={() => setComposeMode('number_only')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                composeMode === 'number_only'
                  ? 'bg-[#6B4F12] text-white shadow-sm'
                  : 'text-[#645946] hover:text-[#1F1A12]'
              }`}
            >
              Ambil Nomor Saja
            </button>
            <button
              type="button"
              onClick={() => setComposeMode('draft')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                composeMode === 'draft'
                  ? 'bg-[#6B4F12] text-white shadow-sm'
                  : 'text-[#645946] hover:text-[#1F1A12]'
              }`}
            >
              Buat Surat + Nomor
            </button>
          </div>
        )}
      </div>

      {/* Mode A: Ambil Nomor Saja */}
      {composeMode === 'number_only' && !editingLetter ? (
        <div className="max-w-2xl bg-white rounded-2xl border border-[#E5DAC2] p-6 shadow-[0_2px_12px_rgba(43,33,11,0.04)]">
          <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#F2ECE0]">
            <div>
              <h2 className="text-base font-semibold text-[#1F1A12]">
                Reservasi Nomor Surat Cepat
              </h2>
              <p className="text-xs text-[#645946] mt-0.5">
                Pesan nomor resmi, kunci counter agar tidak dobel, salin ke clipboard, dan lengkapi draft kapan saja.
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F5ECD2] text-[#6B4F12] shrink-0">
              <Hash className="w-5 h-5" />
            </div>
          </div>

          {lastReserved && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  Nomor terakhir berhasil dipesan & tercatat sebagai &ldquo;No. Saja&rdquo;:
                </p>
                <p className="text-lg font-mono font-bold tabular-nums text-emerald-900 mt-0.5">
                  {lastReserved}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(lastReserved);
                    onNotify('info', `Nomor ${lastReserved} disalin ulang.`);
                  } catch {
                    onNotify('info', `Salin manual: ${lastReserved}`);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-lg hover:bg-emerald-800"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Ulang
              </button>
            </div>
          )}

          <form onSubmit={handleReserveNumberOnly} className="space-y-4">
            <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2] flex items-center justify-between">
              <span className="text-xs font-medium text-[#645946]">Nomor Berikutnya yang Akan Dikunci</span>
              <span className="font-mono text-lg font-bold tabular-nums text-[#6B4F12]">
                {nextNumberInfo.formatted}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
                  Jenis Naskah
                </label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as Exclude<LetterType, 'SM'>)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                >
                  {OUTGOING_TYPES.map((t) => (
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
                placeholder="Wajib diisi agar pengambil nomor tercatat"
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
                placeholder="Contoh: ST Pendampingan Manasik Kecamatan Sirimau"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] disabled:opacity-60 rounded-xl transition-colors"
              >
                <Copy className="w-4 h-4" />
                {saving ? 'Memproses...' : 'Ambil & Salin Nomor'}
              </button>
              <button
                type="button"
                onClick={() => setComposeMode('draft')}
                className="px-4 py-2.5 text-sm font-medium text-[#1F1A12] bg-[#FAF7F0] hover:bg-[#F2ECE0] border border-[#E5DAC2] rounded-xl transition-colors"
              >
                Buat Surat Lengkap
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Mode B: Buat Surat + Nomor (Split Form + Live A4 Preview) */
        <>
          {/* Mobile Tab Switch */}
          <div className="flex xl:hidden p-1 bg-[#F2ECE0] border border-[#E5DAC2] rounded-xl">
            <button
              type="button"
              onClick={() => setMobileTab('form')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                mobileTab === 'form' ? 'bg-white text-[#1F1A12] shadow-sm' : 'text-[#645946]'
              }`}
            >
              Formulir Draft
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                mobileTab === 'preview' ? 'bg-white text-[#1F1A12] shadow-sm' : 'text-[#645946]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Pratinjau A4
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-5 items-start">
            {/* LEFT: Composer Form */}
            <form
              onSubmit={handleSaveDraft}
              className={`space-y-4 ${mobileTab === 'preview' ? 'hidden xl:block' : 'block'}`}
            >
              <div className="bg-white rounded-2xl border border-[#E5DAC2] p-5 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2ECE0]">
                  <h2 className="text-sm font-semibold text-[#1F1A12]">Identitas & Penomoran</h2>
                  <div className="flex items-center gap-2">
                    {jenis === 'ST' && (
                      <button
                        type="button"
                        onClick={loadSampleBmn}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#6B4F12] bg-[#F5ECD2] hover:bg-[#EBDCB0] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Muat Contoh ST BMN
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#645946] hover:text-[#1F1A12] hover:bg-[#F2ECE0] rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Jenis Naskah
                    </label>
                    <select
                      value={jenis}
                      disabled={Boolean(editingLetter)}
                      onChange={(e) => setJenis(e.target.value as Exclude<LetterType, 'SM'>)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg disabled:bg-[#FAF7F0] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                    >
                      {OUTGOING_TYPES.map((t) => (
                        <option key={t.code} value={t.code}>
                          {t.code} — {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Nama Pembuat Laporan / Operator <span className="text-red-600">*</span>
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
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Sifat Surat
                    </label>
                    <select
                      value={sifat}
                      onChange={(e) => setSifat(e.target.value as SifatSurat)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                    >
                      {SIFAT_SURAT_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {availableTemplates.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Pilih Konsep / Template (Opsional)
                    </label>
                    <select
                      value={templateId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTemplateId(val);
                        const tpl = templates.find((t) => t.id === val);
                        if (tpl) applyTemplate(tpl);
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#FAF7F0] border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                    >
                      <option value="">-- Format Bawaan Standar --</option>
                      {availableTemplates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                    {jenis === 'ST' ? 'Nama Kegiatan / Perihal ST' : 'Perihal / Hal'}{' '}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={perihal}
                    onChange={(e) => setPerihal(e.target.value)}
                    placeholder={
                      jenis === 'ST'
                        ? 'Contoh: Kegiatan Penguatan Tata Kelola BMN'
                        : 'Contoh: Permohonan Keputusan PSP BMN'
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                    required
                  />
                </div>

                {jenis !== 'ST' && (
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                        Tujuan Surat (Yth.)
                      </label>
                      <textarea
                        rows={2}
                        value={tujuan}
                        onChange={(e) => setTujuan(e.target.value)}
                        placeholder="Sekretaris Jenderal Kementerian Haji dan Umrah R.I."
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                      />
                    </div>
                    {(jenis === 'S' || jenis === 'U') && (
                      <div>
                        <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                          Lampiran
                        </label>
                        <input
                          type="text"
                          value={lampiran}
                          onChange={(e) => setLampiran(e.target.value)}
                          placeholder="Satu berkas"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40 focus:border-[#6B4F12]"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Content Card per LetterType */}
              {jenis === 'ST' ? (
                <div className="bg-white rounded-2xl border border-[#E5DAC2] p-5 space-y-5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
                  {/* Menimbang */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#1F1A12]">
                        Menimbang (poin a, b, ...)
                      </label>
                      <button
                        type="button"
                        onClick={() => setMenimbang([...menimbang, ''])}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B4F12] hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Poin
                      </button>
                    </div>
                    {menimbang.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-2 w-5 text-xs font-mono font-semibold text-[#645946]">
                          {String.fromCharCode(97 + idx)}.
                        </span>
                        <textarea
                          rows={2}
                          value={item}
                          onChange={(e) => {
                            const next = [...menimbang];
                            next[idx] = e.target.value;
                            setMenimbang(next);
                          }}
                          className="flex-1 px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40"
                        />
                        {menimbang.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setMenimbang(menimbang.filter((_, i) => i !== idx))}
                            className="mt-1.5 p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            aria-label="Hapus poin menimbang"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Dasar */}
                  <div className="space-y-2 pt-3 border-t border-[#F2ECE0]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#1F1A12]">
                        Dasar Hukum / Surat (poin 1, 2, 3, 4)
                      </label>
                      <button
                        type="button"
                        onClick={() => setDasarTugas([...dasarTugas, ''])}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B4F12] hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Dasar
                      </button>
                    </div>
                    {dasarTugas.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-2 w-5 text-xs font-mono font-semibold text-[#645946]">
                          {idx + 1}.
                        </span>
                        <textarea
                          rows={2}
                          value={item}
                          onChange={(e) => {
                            const next = [...dasarTugas];
                            next[idx] = e.target.value;
                            setDasarTugas(next);
                          }}
                          className="flex-1 px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40"
                        />
                        {dasarTugas.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setDasarTugas(dasarTugas.filter((_, i) => i !== idx))}
                            className="mt-1.5 p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            aria-label="Hapus poin dasar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Daftar Pegawai */}
                  <div className="space-y-2.5 pt-3 border-t border-[#F2ECE0]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#1F1A12]">
                        Memberi Tugas Kepada (NO | NAMA | NIP | Pangkat/Gol)
                      </label>
                      <button
                        type="button"
                        onClick={() => setPegawai([...pegawai, makeEmptyEmployee()])}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B4F12] hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Pegawai
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {pegawai.map((p, idx) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2] grid grid-cols-1 sm:grid-cols-3 gap-2.5 relative"
                        >
                          <div>
                            <label className="block text-[11px] font-medium text-[#645946] mb-0.5">
                              Nama #{idx + 1}
                            </label>
                            <input
                              type="text"
                              value={p.nama}
                              onChange={(e) => {
                                const next = [...pegawai];
                                next[idx] = { ...p, nama: e.target.value };
                                setPegawai(next);
                              }}
                              placeholder="Nama lengkap"
                              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[#645946] mb-0.5">
                              NIP
                            </label>
                            <input
                              type="text"
                              value={p.nip}
                              onChange={(e) => {
                                const next = [...pegawai];
                                next[idx] = { ...p, nip: e.target.value };
                                setPegawai(next);
                              }}
                              placeholder="197909192009012006"
                              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
                            />
                          </div>
                          <div className="flex items-end gap-1.5">
                            <div className="flex-1">
                              <label className="block text-[11px] font-medium text-[#645946] mb-0.5">
                                Pangkat/Gol
                              </label>
                              <input
                                type="text"
                                value={p.pangkatGol}
                                onChange={(e) => {
                                  const next = [...pegawai];
                                  next[idx] = { ...p, pangkatGol: e.target.value };
                                  setPegawai(next);
                                }}
                                placeholder="Penata III/C"
                                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                              />
                            </div>
                            {pegawai.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setPegawai(pegawai.filter((_, i) => i !== idx))}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg mb-0.5"
                                aria-label="Hapus pegawai"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Untuk / Pelaksanaan */}
                  <div className="space-y-3 pt-3 border-t border-[#F2ECE0]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                          Hari / Tanggal Pelaksanaan
                        </label>
                        <input
                          type="text"
                          value={tanggalPelaksanaan}
                          onChange={(e) => setTanggalPelaksanaan(e.target.value)}
                          placeholder="Minggu, 29 s.d. Senin, 30 Nov 2026"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                          Tempat Tugas
                        </label>
                        <input
                          type="text"
                          value={tempatTugas}
                          onChange={(e) => setTempatTugas(e.target.value)}
                          placeholder="Asrama Haji Kelas II Ambon"
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                        Uraian Lengkap &ldquo;Untuk&rdquo; (Kosongkan untuk otomatis)
                      </label>
                      <textarea
                        rows={3}
                        value={untukKegiatan}
                        onChange={(e) => setUntukKegiatan(e.target.value)}
                        placeholder="Mengikuti Kegiatan ..., yang akan dilaksanakan pada hari ..., bertempat di ..."
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ) : jenis === 'SK' ? (
                <div className="bg-white rounded-2xl border border-[#E5DAC2] p-5 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      TENTANG (Judul Keputusan)
                    </label>
                    <input
                      type="text"
                      value={tentang}
                      onChange={(e) => setTentang(e.target.value)}
                      placeholder={perihal || 'Judul Surat Keputusan'}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Menimbang (pisahkan per baris)
                    </label>
                    <textarea
                      rows={3}
                      value={menimbang.join('\n')}
                      onChange={(e) => setMenimbang(e.target.value.split('\n'))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Mengingat (pisahkan per baris)
                    </label>
                    <textarea
                      rows={3}
                      value={dasarTugas.join('\n')}
                      onChange={(e) => setDasarTugas(e.target.value.split('\n'))}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Menetapkan
                    </label>
                    <textarea
                      rows={4}
                      value={memutuskanMenetapkan}
                      onChange={(e) => setMemutuskanMenetapkan(e.target.value)}
                      placeholder="KESATU: ...\nKEDUA: ..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-[#E5DAC2] p-5 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
                  {(jenis === 'S' || jenis === 'U') && (
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                        Salam Pembuka
                      </label>
                      <input
                        type="text"
                        value={salamPembuka}
                        onChange={(e) => setSalamPembuka(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Isi Surat
                    </label>
                    <textarea
                      rows={6}
                      value={isiSurat}
                      onChange={(e) => setIsiSurat(e.target.value)}
                      placeholder="Tulis isi pokok surat resmi di sini..."
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg leading-relaxed"
                    />
                  </div>

                  {jenis === 'U' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2]">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#1F1A12] mb-1">
                          Hari / Tanggal Acara
                        </label>
                        <input
                          type="text"
                          value={hariTanggalAcara}
                          onChange={(e) => setHariTanggalAcara(e.target.value)}
                          placeholder="Kamis, 14 Mei 2026"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#1F1A12] mb-1">
                          Waktu
                        </label>
                        <input
                          type="text"
                          value={waktuAcara}
                          onChange={(e) => setWaktuAcara(e.target.value)}
                          placeholder="09.00 WIT s.d. Selesai"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#1F1A12] mb-1">
                          Tempat
                        </label>
                        <input
                          type="text"
                          value={tempatAcara}
                          onChange={(e) => setTempatAcara(e.target.value)}
                          placeholder="Aula Kemenhaj Kota Ambon"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#1F1A12] mb-1">
                          Acara
                        </label>
                        <input
                          type="text"
                          value={acara}
                          onChange={(e) => setAcara(e.target.value)}
                          placeholder="Rapat Koordinasi"
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5DAC2] rounded-lg"
                        />
                      </div>
                    </div>
                  )}

                  {(jenis === 'S' || jenis === 'U') && (
                    <div>
                      <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                        Penutup
                      </label>
                      <textarea
                        rows={2}
                        value={salamPenutup}
                        onChange={(e) => setSalamPenutup(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Signatory Card */}
              <div className="bg-white rounded-2xl border border-[#E5DAC2] p-5 space-y-3.5 shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
                <h2 className="text-sm font-semibold text-[#1F1A12]">Blok Tanda Tangan</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Kota / Tempat TTD
                    </label>
                    <input
                      type="text"
                      value={tempatTtd}
                      onChange={(e) => setTempatTtd(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Nama Penandatangan
                    </label>
                    <input
                      type="text"
                      value={penandatangan}
                      onChange={(e) => setPenandatangan(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      Jabatan (Enter untuk baris baru)
                    </label>
                    <textarea
                      rows={2}
                      value={jabatanPenandatangan}
                      onChange={(e) => setJabatanPenandatangan(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                      NIP Penandatangan (Opsional)
                    </label>
                    <input
                      type="text"
                      value={nipPenandatangan}
                      onChange={(e) => setNipPenandatangan(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5DAC2] rounded-lg"
                    />
                    <label className="inline-flex items-center gap-2 mt-2 text-xs text-[#645946] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tampilkanNip}
                        onChange={(e) => setTampilkanNip(e.target.checked)}
                        className="rounded border-[#C59B27] text-[#6B4F12] focus:ring-[#C59B27]"
                      />
                      Tampilkan NIP di bawah nama
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] disabled:opacity-60 rounded-xl transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {saving
                    ? 'Menyimpan...'
                    : editingLetter
                    ? 'Simpan Perubahan'
                    : 'Simpan ke Histori'}
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1F1A12] bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-xl transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handleExportWord}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1F1A12] bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-xl transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  Word (.doc)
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

            {/* RIGHT: Live A4 Preview */}
            <div
              className={`xl:sticky xl:top-20 space-y-3 ${
                mobileTab === 'form' ? 'hidden xl:block' : 'block'
              }`}
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-[#645946]">
                  Live Preview A4 — Format Resmi Kemenhaj Kota Ambon
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-[#6B4F12] text-white rounded-md hover:bg-[#563F0E]"
                  >
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportWord}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-[#E5DAC2] text-[#1F1A12] rounded-md hover:bg-[#F2ECE0]"
                  >
                    .DOC
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto pb-4">
                <LetterPreviewA4 id="print-area" letter={previewLetter} settings={settings} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
