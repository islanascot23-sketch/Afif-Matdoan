export type LetterType = 'ST' | 'S' | 'ND' | 'U' | 'SK' | 'SM';

export type SifatSurat = 'Biasa' | 'Penting' | 'Segera' | 'Rahasia';

export type LetterStatus = 'draft_lengkap' | 'nomor_saja' | 'tercatat';

export type StorageMode = 'local' | 'supabase';

export type PageRoute =
  | 'dashboard'
  | 'compose'
  | 'incoming'
  | 'history'
  | 'templates'
  | 'settings';

export interface EmployeeRow {
  id: string;
  nama: string;
  nip: string;
  pangkatGol: string;
}

export interface LetterRecord {
  id: string;
  nomorSurat: string;
  nomorUrut: number;
  jenis: LetterType;
  kodeSatker: string;
  tahun: number;
  bulan: number; // 1-12
  tanggalSurat: string; // YYYY-MM-DD
  sifat: SifatSurat;
  status: LetterStatus;
  perihal: string;
  tujuan: string;
  lampiran?: string;
  pembuat: string; // Nama Pembuat Laporan / Operator (Wajib)
  templateId?: string;

  // Surat Tugas (ST) specific
  menimbang?: string[];
  dasarTugas?: string[];
  pegawai?: EmployeeRow[];
  untukKegiatan?: string;
  tanggalPelaksanaan?: string;
  waktuPelaksanaan?: string;
  tempatTugas?: string;

  // General body content (S, ND, U, SK)
  salamPembuka?: string;
  isiSurat?: string;
  salamPenutup?: string;
  tembusan?: string;

  // SK specific
  tentang?: string;
  memutuskanMenetapkan?: string;

  // Undangan (U) specific
  hariTanggalAcara?: string;
  waktuAcara?: string;
  tempatAcara?: string;
  acara?: string;

  // Signatory
  tempatTtd: string;
  jabatanPenandatangan: string;
  penandatangan: string;
  nipPenandatangan?: string;
  tampilkanNip?: boolean;

  // Surat Masuk (SM) & Disposisi specific
  nomorSuratAsal?: string;
  pengirim?: string;
  tanggalTerima?: string;
  ringkasanIsi?: string;
  disposisiKepada?: string[];
  isiDisposisi?: string;
  catatanDisposisi?: string;
  tanggalDisposisi?: string;

  // Custom template rendered HTML/text override
  customBody?: string;

  createdAt: string;
  updatedAt: string;
}

export interface TemplateAttachment {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  textContent?: string;
}

export interface LetterTemplate {
  id: string;
  nama: string;
  jenis: Exclude<LetterType, 'SM'>;
  deskripsi: string;
  isDefault?: boolean;
  konten: string; // Supports {{variables}}
  menimbangDefault?: string[];
  dasarDefault?: string[];
  salamPembukaDefault?: string;
  salamPenutupDefault?: string;
  attachment?: TemplateAttachment;
  updatedAt: string;
}

export interface CounterRecord {
  key: string; // e.g. "ST-2026" or "GABUNGAN-2026"
  tahun: number;
  jenis: string; // "ST" | "S" | "ND" | "U" | "SK" | "SM" | "GABUNGAN"
  lastNumber: number;
  updatedAt: string;
}

export interface OfficeSettings {
  namaKementerian: string;
  namaKantor: string;
  alamatKantor: string;
  kontakKantor: string;
  kodeSatker: string;
  counterMode: 'terpisah' | 'gabungan';
  tempatDefault: string;
  penandatanganDefault: string;
  nipPenandatanganDefault: string;
  jabatanPenandatanganDefault: string;
  tampilkanNipDefault: boolean;
  logoUrl: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  enabled: boolean;
}

export interface StorageBackupPayload {
  version: string;
  exportedAt: string;
  settings: OfficeSettings;
  letters: LetterRecord[];
  templates: LetterTemplate[];
  counters: CounterRecord[];
}

export const OFFICIAL_LOGO_URL = '/assets/aistudio/LOGO_KEMENHAJ_ed60ea7f.png';

export const YEARS_RANGE: number[] = Array.from({ length: 10 }, (_, i) => 2026 + i);

export const MONTHS_ID: { value: number; label: string; short: string }[] = [
  { value: 1, label: 'Januari', short: 'Jan' },
  { value: 2, label: 'Februari', short: 'Feb' },
  { value: 3, label: 'Maret', short: 'Mar' },
  { value: 4, label: 'April', short: 'Apr' },
  { value: 5, label: 'Mei', short: 'Mei' },
  { value: 6, label: 'Juni', short: 'Jun' },
  { value: 7, label: 'Juli', short: 'Jul' },
  { value: 8, label: 'Agustus', short: 'Agu' },
  { value: 9, label: 'September', short: 'Sep' },
  { value: 10, label: 'Oktober', short: 'Okt' },
  { value: 11, label: 'November', short: 'Nov' },
  { value: 12, label: 'Desember', short: 'Des' },
];

export const LETTER_TYPES: {
  code: LetterType;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  { code: 'ST', label: 'Surat Tugas', shortLabel: 'ST', description: 'Penugasan pegawai dinas & kegiatan resmi' },
  { code: 'S', label: 'Surat Biasa', shortLabel: 'S', description: 'Surat dinas keluar, permohonan, dan SPTJM' },
  { code: 'ND', label: 'Nota Dinas', shortLabel: 'ND', description: 'Korespondensi internal antar seksi / subbagian' },
  { code: 'U', label: 'Undangan', shortLabel: 'U', description: 'Undangan rapat, sosialisasi, dan kegiatan' },
  { code: 'SK', label: 'Surat Keputusan', shortLabel: 'SK', description: 'Keputusan resmi Kepala Kantor' },
  { code: 'SM', label: 'Agenda Surat Masuk', shortLabel: 'SM', description: 'Registrasi & lembar disposisi surat masuk' },
];

export const DISPOSISI_UNITS: string[] = [
  'Subbagian Tata Usaha',
  'Seksi Bina dan Pelayanan Haji dan Umrah',
  'TU Perencanaan',
  'Keuangan',
  'TU OSDM',
  'TU Informasi',
  'Sarpras dan Administrasi',
];

export const SIFAT_SURAT_LIST: SifatSurat[] = ['Biasa', 'Penting', 'Segera', 'Rahasia'];

export const TEMPLATE_VARIABLES: { token: string; label: string }[] = [
  { token: '{{nomor_surat}}', label: 'Nomor Surat' },
  { token: '{{tanggal_surat}}', label: 'Tanggal Surat' },
  { token: '{{tujuan}}', label: 'Tujuan Surat' },
  { token: '{{perihal}}', label: 'Perihal / Hal' },
  { token: '{{daftar_pegawai}}', label: 'Daftar Pegawai (ST)' },
  { token: '{{menimbang}}', label: 'Poin Menimbang' },
  { token: '{{dasar_tugas}}', label: 'Dasar Penugasan' },
  { token: '{{tempat_tugas}}', label: 'Tempat Tugas / Acara' },
  { token: '{{tanggal_pelaksanaan}}', label: 'Tanggal Pelaksanaan' },
  { token: '{{waktu_pelaksanaan}}', label: 'Waktu Pelaksanaan' },
  { token: '{{penandatangan}}', label: 'Nama Penandatangan' },
  { token: '{{nip_penandatangan}}', label: 'NIP Penandatangan' },
  { token: '{{jabatan}}', label: 'Jabatan Penandatangan' },
  { token: '{{pembuat}}', label: 'Nama Operator / Pembuat' },
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parseInt(parts[0], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = MONTHS_ID[monthIdx]?.label ?? '';
  if (!year || !monthName || !day) return isoDate;
  return `${day} ${monthName} ${year}`;
}

export function pad3(num: number): string {
  return String(Math.max(1, num)).padStart(3, '0');
}

export function formatLetterNumber(
  jenis: LetterType,
  nomorUrut: number,
  kodeSatker: string,
  tahun: number
): string {
  return `${jenis}-${pad3(nomorUrut)}/${kodeSatker}/${tahun}`;
}

export function getLetterTypeLabel(code: LetterType): string {
  return LETTER_TYPES.find((t) => t.code === code)?.label ?? code;
}

export function buildPdfFileName(letter: LetterRecord): string {
  const cleanTitle = (letter.perihal || letter.pegawai?.[0]?.nama || letter.pengirim || 'Dokumen')
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  return `${letter.jenis}-${pad3(letter.nomorUrut)} - ${cleanTitle} - ${letter.tahun}.pdf`;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
}
