import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  CounterRecord,
  formatLetterNumber,
  LetterRecord,
  LetterTemplate,
  LetterType,
  OfficeSettings,
  StorageBackupPayload,
  StorageMode,
  SupabaseConfig,
} from '../types';
import {
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATES,
  INITIAL_COUNTERS,
  INITIAL_LETTERS,
} from '../data/defaultData';

const KEYS = {
  letters: 'sisurat_ambon_letters_v1',
  templates: 'sisurat_ambon_templates_v1',
  counters: 'sisurat_ambon_counters_v1',
  settings: 'sisurat_ambon_settings_v1',
  supabase: 'sisurat_ambon_supabase_v1',
};

export const SUPABASE_SQL_SCHEMA = `-- Skema SQL SiSurat — Kantor Kementerian Haji dan Umrah Kota Ambon
-- Jalankan di SQL Editor proyek Supabase Anda (mode akses terbuka tanpa login).

create table if not exists public.letters (
  id text primary key,
  nomor_surat text not null,
  nomor_urut integer not null,
  jenis text not null,
  tahun integer not null,
  bulan integer not null,
  tanggal_surat text not null,
  status text not null,
  pembuat text not null,
  perihal text,
  data jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_letters_tahun_bulan on public.letters (tahun, bulan);
create index if not exists idx_letters_jenis on public.letters (jenis);

create table if not exists public.templates (
  id text primary key,
  nama text not null,
  jenis text not null,
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.counters (
  key text primary key,
  tahun integer not null,
  jenis text not null,
  last_number integer not null default 0,
  updated_at timestamptz default now()
);

-- Buka akses baca/tulis anon untuk penggunaan internal tanpa login
-- (disarankan tetap membatasi jaringan atau menggunakan kebijakan RLS sesuai kebutuhan satker).
alter table public.letters enable row level security;
alter table public.templates enable row level security;
alter table public.counters enable row level security;

drop policy if exists "sisurat_letters_open" on public.letters;
create policy "sisurat_letters_open" on public.letters for all using (true) with check (true);

drop policy if exists "sisurat_templates_open" on public.templates;
create policy "sisurat_templates_open" on public.templates for all using (true) with check (true);

drop policy if exists "sisurat_counters_open" on public.counters;
create policy "sisurat_counters_open" on public.counters for all using (true) with check (true);`;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getCounterKey(jenis: LetterType, tahun: number, mode: 'terpisah' | 'gabungan'): string {
  return mode === 'gabungan' ? `GABUNGAN-${tahun}` : `${jenis}-${tahun}`;
}

function createSupabaseClient(cfg: SupabaseConfig): SupabaseClient | null {
  if (!cfg.url?.trim() || !cfg.anonKey?.trim()) return null;
  try {
    return createClient(cfg.url.trim(), cfg.anonKey.trim(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

class StorageService {
  // Supabase config & active mode
  getSupabaseConfig(): SupabaseConfig {
    return safeParse<SupabaseConfig>(localStorage.getItem(KEYS.supabase), {
      url: '',
      anonKey: '',
      enabled: false,
    });
  }

  saveSupabaseConfig(cfg: SupabaseConfig): void {
    localStorage.setItem(KEYS.supabase, JSON.stringify(cfg));
  }

  getStorageMode(): StorageMode {
    const cfg = this.getSupabaseConfig();
    return cfg.enabled && cfg.url.trim() && cfg.anonKey.trim() ? 'supabase' : 'local';
  }

  private getClient(): SupabaseClient | null {
    const cfg = this.getSupabaseConfig();
    if (!cfg.enabled) return null;
    return createSupabaseClient(cfg);
  }

  // Initialization (seeds realistic 2026 sample data once if empty)
  ensureSeeded(): void {
    if (!localStorage.getItem(KEYS.settings)) {
      localStorage.setItem(KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(KEYS.templates)) {
      localStorage.setItem(KEYS.templates, JSON.stringify(DEFAULT_TEMPLATES));
    }
    if (!localStorage.getItem(KEYS.letters)) {
      localStorage.setItem(KEYS.letters, JSON.stringify(INITIAL_LETTERS));
    }
    if (!localStorage.getItem(KEYS.counters)) {
      localStorage.setItem(KEYS.counters, JSON.stringify(INITIAL_COUNTERS));
    }
  }

  // Settings
  getSettings(): OfficeSettings {
    this.ensureSeeded();
    return {
      ...DEFAULT_SETTINGS,
      ...safeParse<Partial<OfficeSettings>>(localStorage.getItem(KEYS.settings), {}),
    };
  }

  saveSettings(settings: OfficeSettings): OfficeSettings {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    return settings;
  }

  // Local read/write helpers
  getLettersLocal(): LetterRecord[] {
    this.ensureSeeded();
    return safeParse<LetterRecord[]>(localStorage.getItem(KEYS.letters), []);
  }

  private setLettersLocal(letters: LetterRecord[]): void {
    localStorage.setItem(KEYS.letters, JSON.stringify(letters));
  }

  getTemplatesLocal(): LetterTemplate[] {
    this.ensureSeeded();
    return safeParse<LetterTemplate[]>(localStorage.getItem(KEYS.templates), DEFAULT_TEMPLATES);
  }

  private setTemplatesLocal(templates: LetterTemplate[]): void {
    localStorage.setItem(KEYS.templates, JSON.stringify(templates));
  }

  getCountersLocal(): CounterRecord[] {
    this.ensureSeeded();
    return safeParse<CounterRecord[]>(localStorage.getItem(KEYS.counters), INITIAL_COUNTERS);
  }

  private setCountersLocal(counters: CounterRecord[]): void {
    localStorage.setItem(KEYS.counters, JSON.stringify(counters));
  }

  // Unified async loaders (read Supabase if enabled, fallback to localStorage)
  async loadAll(): Promise<{
    letters: LetterRecord[];
    templates: LetterTemplate[];
    counters: CounterRecord[];
    mode: StorageMode;
    syncWarning?: string;
  }> {
    this.ensureSeeded();
    const client = this.getClient();
    if (!client) {
      return {
        letters: this.getLettersLocal(),
        templates: this.getTemplatesLocal(),
        counters: this.getCountersLocal(),
        mode: 'local',
      };
    }

    try {
      const [lettersRes, templatesRes, countersRes] = await Promise.all([
        client.from('letters').select('data').order('created_at', { ascending: false }),
        client.from('templates').select('data'),
        client.from('counters').select('*'),
      ]);

      if (lettersRes.error) throw lettersRes.error;
      if (templatesRes.error) throw templatesRes.error;
      if (countersRes.error) throw countersRes.error;

      const letters = (lettersRes.data ?? []).map((row) => row.data as LetterRecord);
      const templates = (templatesRes.data ?? []).map((row) => row.data as LetterTemplate);
      const counters = (countersRes.data ?? []).map((row) => ({
        key: String(row.key),
        tahun: Number(row.tahun),
        jenis: String(row.jenis),
        lastNumber: Number(row.last_number),
        updatedAt: String(row.updated_at ?? new Date().toISOString()),
      }));

      // Keep local mirror updated for offline safety
      this.setLettersLocal(letters);
      if (templates.length > 0) this.setTemplatesLocal(templates);
      this.setCountersLocal(counters);

      return {
        letters,
        templates: templates.length > 0 ? templates : this.getTemplatesLocal(),
        counters,
        mode: 'supabase',
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat dari Supabase';
      return {
        letters: this.getLettersLocal(),
        templates: this.getTemplatesLocal(),
        counters: this.getCountersLocal(),
        mode: 'local',
        syncWarning: `Koneksi Supabase gagal (${msg}). Menampilkan cache lokal browser.`,
      };
    }
  }

  // Numbering & Counter Logic
  computeNextNumber(
    jenis: LetterType,
    tahun: number,
    settings?: OfficeSettings,
    countersOverride?: CounterRecord[],
    lettersOverride?: LetterRecord[]
  ): { nextNumber: number; formatted: string; key: string } {
    const activeSettings = settings ?? this.getSettings();
    const counters = countersOverride ?? this.getCountersLocal();
    const letters = lettersOverride ?? this.getLettersLocal();
    const key = getCounterKey(jenis, tahun, activeSettings.counterMode);

    const existingCounter = counters.find((c) => c.key === key);
    const counterVal = existingCounter?.lastNumber ?? 0;

    // Also guard against duplicate numbers already in letters list
    const maxInLetters = letters
      .filter((l) =>
        activeSettings.counterMode === 'gabungan'
          ? l.tahun === tahun
          : l.tahun === tahun && l.jenis === jenis
      )
      .reduce((acc, l) => Math.max(acc, l.nomorUrut || 0), 0);

    const nextNumber = Math.max(counterVal, maxInLetters) + 1;
    const formatted = formatLetterNumber(jenis, nextNumber, activeSettings.kodeSatker, tahun);
    return { nextNumber, formatted, key };
  }

  async setCounterValue(
    key: string,
    tahun: number,
    jenis: string,
    lastNumber: number
  ): Promise<CounterRecord[]> {
    const counters = this.getCountersLocal();
    const now = new Date().toISOString();
    const idx = counters.findIndex((c) => c.key === key);
    const record: CounterRecord = {
      key,
      tahun,
      jenis,
      lastNumber: Math.max(0, Math.floor(lastNumber)),
      updatedAt: now,
    };
    if (idx >= 0) counters[idx] = record;
    else counters.push(record);
    this.setCountersLocal(counters);

    const client = this.getClient();
    if (client) {
      await client.from('counters').upsert({
        key: record.key,
        tahun: record.tahun,
        jenis: record.jenis,
        last_number: record.lastNumber,
        updated_at: record.updatedAt,
      });
    }
    return [...counters];
  }

  // Save (create new or update existing) letter record, locking counter for new numbers
  async saveLetter(
    letter: LetterRecord,
    isNew: boolean
  ): Promise<{ letter: LetterRecord; counters: CounterRecord[] }> {
    const settings = this.getSettings();
    const letters = this.getLettersLocal();
    const now = new Date().toISOString();
    let finalLetter: LetterRecord = { ...letter, updatedAt: now };
    let counters = this.getCountersLocal();

    if (isNew) {
      // Lock counter strictly so duplicates cannot happen
      const { nextNumber, formatted, key } = this.computeNextNumber(
        letter.jenis,
        letter.tahun,
        settings,
        counters,
        letters
      );
      finalLetter = {
        ...finalLetter,
        id: finalLetter.id || `ltr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        nomorUrut: nextNumber,
        nomorSurat: formatted,
        kodeSatker: settings.kodeSatker,
        createdAt: now,
        updatedAt: now,
      };
      const counterJenis = settings.counterMode === 'gabungan' ? 'GABUNGAN' : letter.jenis;
      counters = await this.setCounterValue(key, letter.tahun, counterJenis, nextNumber);
      letters.unshift(finalLetter);
    } else {
      const idx = letters.findIndex((l) => l.id === finalLetter.id);
      if (idx >= 0) letters[idx] = finalLetter;
      else letters.unshift(finalLetter);
    }

    this.setLettersLocal(letters);

    const client = this.getClient();
    if (client) {
      await client.from('letters').upsert({
        id: finalLetter.id,
        nomor_surat: finalLetter.nomorSurat,
        nomor_urut: finalLetter.nomorUrut,
        jenis: finalLetter.jenis,
        tahun: finalLetter.tahun,
        bulan: finalLetter.bulan,
        tanggal_surat: finalLetter.tanggalSurat,
        status: finalLetter.status,
        pembuat: finalLetter.pembuat,
        perihal: finalLetter.perihal,
        data: finalLetter,
        created_at: finalLetter.createdAt,
        updated_at: finalLetter.updatedAt,
      });
    }

    return { letter: finalLetter, counters };
  }

  async deleteLetter(id: string): Promise<LetterRecord[]> {
    const letters = this.getLettersLocal().filter((l) => l.id !== id);
    this.setLettersLocal(letters);
    const client = this.getClient();
    if (client) {
      await client.from('letters').delete().eq('id', id);
    }
    return letters;
  }

  // Templates CRUD
  async saveTemplate(template: LetterTemplate): Promise<LetterTemplate[]> {
    const templates = this.getTemplatesLocal();
    const updated: LetterTemplate = { ...template, updatedAt: new Date().toISOString() };
    const idx = templates.findIndex((t) => t.id === updated.id);
    if (idx >= 0) templates[idx] = updated;
    else templates.unshift(updated);
    this.setTemplatesLocal(templates);

    const client = this.getClient();
    if (client) {
      await client.from('templates').upsert({
        id: updated.id,
        nama: updated.nama,
        jenis: updated.jenis,
        data: updated,
        updated_at: updated.updatedAt,
      });
    }
    return [...templates];
  }

  async deleteTemplate(id: string): Promise<LetterTemplate[]> {
    const templates = this.getTemplatesLocal().filter((t) => t.id !== id);
    this.setTemplatesLocal(templates);
    const client = this.getClient();
    if (client) {
      await client.from('templates').delete().eq('id', id);
    }
    return [...templates];
  }

  resetDefaultTemplates(): LetterTemplate[] {
    this.setTemplatesLocal(DEFAULT_TEMPLATES);
    return [...DEFAULT_TEMPLATES];
  }

  // Backup & Restore JSON
  createBackupPayload(): StorageBackupPayload {
    return {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      letters: this.getLettersLocal(),
      templates: this.getTemplatesLocal(),
      counters: this.getCountersLocal(),
    };
  }

  async restoreBackupPayload(payload: StorageBackupPayload): Promise<void> {
    if (!payload || !Array.isArray(payload.letters)) {
      throw new Error('Format file backup JSON tidak valid.');
    }
    if (payload.settings) this.saveSettings({ ...DEFAULT_SETTINGS, ...payload.settings });
    this.setLettersLocal(payload.letters);
    if (Array.isArray(payload.templates) && payload.templates.length > 0) {
      this.setTemplatesLocal(payload.templates);
    }
    if (Array.isArray(payload.counters)) {
      this.setCountersLocal(payload.counters);
    }
  }

  resetSampleData(): void {
    localStorage.setItem(KEYS.settings, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(KEYS.templates, JSON.stringify(DEFAULT_TEMPLATES));
    localStorage.setItem(KEYS.letters, JSON.stringify(INITIAL_LETTERS));
    localStorage.setItem(KEYS.counters, JSON.stringify(INITIAL_COUNTERS));
  }

  clearAllData(): void {
    localStorage.setItem(KEYS.letters, JSON.stringify([]));
    localStorage.setItem(KEYS.counters, JSON.stringify([]));
  }

  // Supabase actions
  async testSupabaseConnection(url: string, anonKey: string): Promise<{ ok: boolean; message: string }> {
    const client = createSupabaseClient({ url, anonKey, enabled: true });
    if (!client) {
      return { ok: false, message: 'URL atau Anon Key Supabase belum valid.' };
    }
    try {
      const { error } = await client.from('letters').select('id').limit(1);
      if (error) {
        return {
          ok: false,
          message: `Terhubung ke proyek, namun tabel belum siap: ${error.message}`,
        };
      }
      return { ok: true, message: 'Koneksi Supabase berhasil dan tabel siap digunakan.' };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal menghubungi server Supabase.',
      };
    }
  }

  async pushLocalToSupabase(url: string, anonKey: string): Promise<{ ok: boolean; message: string }> {
    const client = createSupabaseClient({ url, anonKey, enabled: true });
    if (!client) return { ok: false, message: 'URL atau Anon Key Supabase belum valid.' };

    try {
      const letters = this.getLettersLocal();
      const templates = this.getTemplatesLocal();
      const counters = this.getCountersLocal();

      if (letters.length > 0) {
        const { error } = await client.from('letters').upsert(
          letters.map((l) => ({
            id: l.id,
            nomor_surat: l.nomorSurat,
            nomor_urut: l.nomorUrut,
            jenis: l.jenis,
            tahun: l.tahun,
            bulan: l.bulan,
            tanggal_surat: l.tanggalSurat,
            status: l.status,
            pembuat: l.pembuat,
            perihal: l.perihal,
            data: l,
            created_at: l.createdAt,
            updated_at: l.updatedAt,
          }))
        );
        if (error) throw error;
      }

      if (templates.length > 0) {
        const { error } = await client.from('templates').upsert(
          templates.map((t) => ({
            id: t.id,
            nama: t.nama,
            jenis: t.jenis,
            data: t,
            updated_at: t.updatedAt,
          }))
        );
        if (error) throw error;
      }

      if (counters.length > 0) {
        const { error } = await client.from('counters').upsert(
          counters.map((c) => ({
            key: c.key,
            tahun: c.tahun,
            jenis: c.jenis,
            last_number: c.lastNumber,
            updated_at: c.updatedAt,
          }))
        );
        if (error) throw error;
      }

      return {
        ok: true,
        message: `Berhasil mengunggah ${letters.length} surat, ${templates.length} template, dan ${counters.length} counter ke Supabase.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal mengunggah data ke Supabase.',
      };
    }
  }

  async pullSupabaseToLocal(url: string, anonKey: string): Promise<{ ok: boolean; message: string }> {
    const client = createSupabaseClient({ url, anonKey, enabled: true });
    if (!client) return { ok: false, message: 'URL atau Anon Key Supabase belum valid.' };

    try {
      const [lettersRes, templatesRes, countersRes] = await Promise.all([
        client.from('letters').select('data').order('created_at', { ascending: false }),
        client.from('templates').select('data'),
        client.from('counters').select('*'),
      ]);

      if (lettersRes.error) throw lettersRes.error;
      if (templatesRes.error) throw templatesRes.error;
      if (countersRes.error) throw countersRes.error;

      const letters = (lettersRes.data ?? []).map((r) => r.data as LetterRecord);
      const templates = (templatesRes.data ?? []).map((r) => r.data as LetterTemplate);
      const counters = (countersRes.data ?? []).map((r) => ({
        key: String(r.key),
        tahun: Number(r.tahun),
        jenis: String(r.jenis),
        lastNumber: Number(r.last_number),
        updatedAt: String(r.updated_at ?? new Date().toISOString()),
      }));

      this.setLettersLocal(letters);
      if (templates.length > 0) this.setTemplatesLocal(templates);
      this.setCountersLocal(counters);

      return {
        ok: true,
        message: `Berhasil menarik ${letters.length} surat, ${templates.length} template, dan ${counters.length} counter dari Supabase.`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal menarik data dari Supabase.',
      };
    }
  }
}

export const storageService = new StorageService();
