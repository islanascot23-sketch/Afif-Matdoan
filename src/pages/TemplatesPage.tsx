import { useRef, useState } from 'react';
import {
  FileCode2,
  FilePlus2,
  Paperclip,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  LETTER_TYPES,
  LetterTemplate,
  LetterType,
  TEMPLATE_VARIABLES,
  TemplateAttachment,
} from '../types';
import { storageService } from '../services/storageService';

interface TemplatesPageProps {
  templates: LetterTemplate[];
  onChangeTemplates: (templates: LetterTemplate[]) => void;
  onUseTemplate: (template: LetterTemplate) => void;
  onNotify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const TEMPLATE_TYPES = LETTER_TYPES.filter((t) => t.code !== 'SM') as {
  code: Exclude<LetterType, 'SM'>;
  label: string;
}[];

export function TemplatesPage({
  templates,
  onChangeTemplates,
  onUseTemplate,
  onNotify,
}: TemplatesPageProps) {
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? '');
  const activeTemplate = templates.find((t) => t.id === selectedId) ?? templates[0] ?? null;

  const [nama, setNama] = useState(activeTemplate?.nama ?? '');
  const [jenis, setJenis] = useState<Exclude<LetterType, 'SM'>>(activeTemplate?.jenis ?? 'ST');
  const [deskripsi, setDeskripsi] = useState(activeTemplate?.deskripsi ?? '');
  const [konten, setKonten] = useState(activeTemplate?.konten ?? '');
  const [attachment, setAttachment] = useState<TemplateAttachment | undefined>(
    activeTemplate?.attachment
  );
  const [isCreating, setIsCreating] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadTemplate = (tpl: LetterTemplate) => {
    setIsCreating(false);
    setSelectedId(tpl.id);
    setNama(tpl.nama);
    setJenis(tpl.jenis);
    setDeskripsi(tpl.deskripsi);
    setKonten(tpl.konten);
    setAttachment(tpl.attachment);
  };

  const startNewTemplate = () => {
    setIsCreating(true);
    setSelectedId('');
    setNama('');
    setJenis('S');
    setDeskripsi('');
    setKonten(
      `Nomor : {{nomor_surat}}\nTanggal : {{tanggal_surat}}\nHal : {{perihal}}\n\nYth. {{tujuan}}\n\nIsi surat...\n\n{{jabatan}}\n\n{{penandatangan}}`
    );
    setAttachment(undefined);
  };

  const insertVariable = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setKonten((prev) => `${prev}${prev ? ' ' : ''}${token}`);
      return;
    }
    const start = el.selectionStart ?? konten.length;
    const end = el.selectionEnd ?? konten.length;
    const next = konten.slice(0, start) + token + konten.slice(end);
    setKonten(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 0);
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      onNotify('error', 'Ukuran file acuan maksimal 2.5 MB untuk penyimpanan browser.');
      return;
    }
    const isText =
      file.type.startsWith('text/') ||
      /\.(txt|md|html|htm)$/i.test(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const newAtt: TemplateAttachment = {
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
      };
      if (isText) {
        const textReader = new FileReader();
        textReader.onload = () => {
          const text = typeof textReader.result === 'string' ? textReader.result : '';
          newAtt.textContent = text;
          setAttachment(newAtt);
          if (text && confirmReplaceKonten(konten)) {
            setKonten(text);
          }
          onNotify('success', `File acuan "${file.name}" dimuat & teks diekstrak.`);
        };
        textReader.readAsText(file);
      } else {
        setAttachment(newAtt);
        onNotify('success', `File acuan "${file.name}" dilampirkan ke konsep.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const confirmReplaceKonten = (current: string) => current.trim().length < 25;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      onNotify('error', 'Nama template wajib diisi.');
      return;
    }
    const tpl: LetterTemplate = {
      id: isCreating || !selectedId ? `tpl-${Date.now()}` : selectedId,
      nama: nama.trim(),
      jenis,
      deskripsi: deskripsi.trim(),
      konten,
      attachment,
      updatedAt: new Date().toISOString(),
    };
    const updated = await storageService.saveTemplate(tpl);
    onChangeTemplates(updated);
    setSelectedId(tpl.id);
    setIsCreating(false);
    onNotify('success', `Template "${tpl.nama}" disimpan.`);
  };

  const handleDelete = async (id: string) => {
    const updated = await storageService.deleteTemplate(id);
    onChangeTemplates(updated);
    if (updated[0]) loadTemplate(updated[0]);
    else startNewTemplate();
    onNotify('info', 'Template dihapus.');
  };

  const handleResetDefaults = () => {
    const defaults = storageService.resetDefaultTemplates();
    onChangeTemplates(defaults);
    if (defaults[0]) loadTemplate(defaults[0]);
    onNotify('success', 'Template bawaan resmi Kemenhaj Kota Ambon dipulihkan.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1F1A12]">Kelola Konsep / Template Surat</h1>
          <p className="text-xs text-[#645946] mt-0.5">
            Atur template otomatis dengan variabel dinamis dan unggah file acuan (.txt, .md, .html, .png, .jpg, .pdf)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E5DAC2] text-[#1F1A12] hover:bg-[#F2ECE0] rounded-xl"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Pulihkan Bawaan
          </button>
          <button
            type="button"
            onClick={startNewTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#6B4F12] text-white hover:bg-[#563F0E] rounded-xl"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            Template Baru
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
        {/* Left: Template List */}
        <div className="bg-white rounded-2xl border border-[#E5DAC2] overflow-hidden shadow-[0_2px_10px_rgba(43,33,11,0.03)]">
          <div className="px-4 py-3 bg-[#FAF7F0] border-b border-[#E5DAC2] text-xs font-semibold text-[#645946]">
            Daftar Template ({templates.length})
          </div>
          <div className="divide-y divide-[#F2ECE0] max-h-[600px] overflow-y-auto">
            {templates.map((tpl) => {
              const active = !isCreating && tpl.id === selectedId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => loadTemplate(tpl)}
                  className={`w-full text-left p-4 transition-colors ${
                    active ? 'bg-[#F5ECD2]/70' : 'hover:bg-[#FAF7F0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-bold text-[#6B4F12]">{tpl.jenis}</span>
                    {tpl.attachment && (
                      <span className="inline-flex items-center gap-1 text-[#645946]">
                        <Paperclip className="w-3 h-3" />
                        Acuan
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-[#1F1A12] mt-1 leading-snug">
                    {tpl.nama}
                  </p>
                  <p className="text-xs text-[#645946] mt-0.5 line-clamp-2">{tpl.deskripsi}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Editor */}
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#E5DAC2] p-5 sm:p-6 space-y-4 shadow-[0_2px_10px_rgba(43,33,11,0.03)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2ECE0]">
            <h2 className="text-sm font-semibold text-[#1F1A12]">
              {isCreating ? 'Buat Template Baru' : 'Edit Template Surat'}
            </h2>
            {!isCreating && activeTemplate && (
              <button
                type="button"
                onClick={() => onUseTemplate(activeTemplate)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#6B4F12] bg-[#F5ECD2] hover:bg-[#EBDCB0] rounded-lg"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                Gunakan di Buat Surat
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Nama Konsep / Template <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Surat Permohonan PSP BMN"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
                Jenis Naskah
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as Exclude<LetterType, 'SM'>)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
              >
                {TEMPLATE_TYPES.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Deskripsi Singkat
            </label>
            <input
              type="text"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Keterangan kapan template ini digunakan..."
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5DAC2] rounded-lg"
            />
          </div>

          {/* Clickable Variables Toolbar */}
          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1.5">
              Sisipkan Variabel Otomatis (Klik untuk menyisipkan di posisi kursor)
            </label>
            <div className="flex flex-wrap gap-1.5 p-2.5 bg-[#FAF7F0] border border-[#E5DAC2] rounded-xl">
              {TEMPLATE_VARIABLES.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() => insertVariable(v.token)}
                  title={v.label}
                  className="px-2 py-1 text-[11px] font-mono bg-white border border-[#E5DAC2] hover:border-[#C59B27] hover:text-[#6B4F12] rounded-md transition-colors"
                >
                  {v.token}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1F1A12] mb-1">
              Konten Template
            </label>
            <textarea
              ref={textareaRef}
              rows={11}
              value={konten}
              onChange={(e) => setKonten(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#E5DAC2] rounded-xl leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C59B27]/40"
            />
          </div>

          {/* Reference File Upload */}
          <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DAC2] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#1F1A12]">
                  Lampiran File / Gambar Acuan
                </p>
                <p className="text-[11px] text-[#645946]">
                  Format didukung: .txt, .md, .html, .png, .jpg, .pdf (maks. 2.5 MB)
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.html,.htm,.png,.jpg,.jpeg,.pdf"
                onChange={handleUploadFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-[#E5DAC2] hover:bg-[#F2ECE0] rounded-lg"
              >
                <Upload className="w-3.5 h-3.5" />
                Unggah Acuan
              </button>
            </div>

            {attachment && (
              <div className="flex items-center justify-between gap-3 p-2.5 bg-white border border-[#E5DAC2] rounded-lg">
                <div className="flex items-center gap-2 min-w-0">
                  <Paperclip className="w-4 h-4 text-[#6B4F12] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1F1A12] truncate">
                      {attachment.name}
                    </p>
                    <p className="text-[11px] text-[#645946]">
                      {(attachment.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {attachment.textContent && (
                    <button
                      type="button"
                      onClick={() => setKonten(attachment.textContent || '')}
                      className="px-2 py-1 text-[11px] font-medium text-[#6B4F12] bg-[#F5ECD2] rounded-md"
                    >
                      Salin ke Isi
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAttachment(undefined)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                    aria-label="Hapus lampiran"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] rounded-xl transition-colors"
            >
              <Save className="w-4 h-4" />
              Simpan Template
            </button>
            {!isCreating && activeTemplate && (
              <button
                type="button"
                onClick={() => handleDelete(activeTemplate.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-xl"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Template
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
