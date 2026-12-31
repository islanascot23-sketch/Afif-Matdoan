import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarRange,
  Cloud,
  Download,
  FileCode2,
  FilePlus2,
  FileSpreadsheet,
  HardDrive,
  Home,
  Inbox,
  Settings,
  Upload,
} from 'lucide-react';
import {
  CounterRecord,
  LetterRecord,
  LetterTemplate,
  OfficeSettings,
  PageRoute,
  StorageBackupPayload,
  StorageMode,
} from './types';
import { storageService } from './services/storageService';
import { exportFullExcel, exportJsonBackup } from './services/exportService';
import { DashboardPage } from './pages/DashboardPage';
import { ComposePage } from './pages/ComposePage';
import { IncomingPage } from './pages/IncomingPage';
import { HistoryPage } from './pages/HistoryPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { SettingsPage } from './pages/SettingsPage';
import { QuickNumberModal } from './components/QuickNumberModal';
import { LetterDetailModal } from './components/LetterDetailModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer, ToastItem } from './components/Toast';

const NAV_ITEMS: {
  id: PageRoute;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}[] = [
  { id: 'dashboard', label: 'Beranda', shortLabel: 'Beranda', icon: Home },
  { id: 'compose', label: 'Buat Surat', shortLabel: 'Buat', icon: FilePlus2 },
  { id: 'incoming', label: 'Surat Masuk', shortLabel: 'Masuk', icon: Inbox },
  { id: 'history', label: 'Histori 1 Tahun', shortLabel: 'Histori', icon: CalendarRange },
  { id: 'templates', label: 'Kelola Konsep', shortLabel: 'Konsep', icon: FileCode2 },
  { id: 'settings', label: 'Pengaturan', shortLabel: 'Atur', icon: Settings },
];

export default function App() {
  const [route, setRoute] = useState<PageRoute>('dashboard');
  const [settings, setSettings] = useState<OfficeSettings>(() => storageService.getSettings());
  const [letters, setLetters] = useState<LetterRecord[]>([]);
  const [templates, setTemplates] = useState<LetterTemplate[]>([]);
  const [counters, setCounters] = useState<CounterRecord[]>([]);
  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [loading, setLoading] = useState<boolean>(true);

  // Interactive states & modals
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [detailLetter, setDetailLetter] = useState<LetterRecord | null>(null);
  const [editingLetter, setEditingLetter] = useState<LetterRecord | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LetterRecord | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  const notify = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await storageService.loadAll();
      setSettings(storageService.getSettings());
      setLetters(data.letters);
      setTemplates(data.templates);
      setCounters(data.counters);
      setStorageMode(data.mode);
      if (data.syncWarning) {
        notify('info', data.syncWarning);
      }
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleNavigate = (target: PageRoute) => {
    if (target !== 'compose') {
      setEditingLetter(null);
      setSelectedTemplateId(null);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLetterSaved = (saved: LetterRecord, isNew: boolean) => {
    setLetters((prev) => {
      if (isNew) return [saved, ...prev];
      const exists = prev.some((l) => l.id === saved.id);
      return exists ? prev.map((l) => (l.id === saved.id ? saved : l)) : [saved, ...prev];
    });
    setCounters(storageService.getCountersLocal());
    setSelectedYear(saved.tahun);
    if (route === 'compose' && saved.status === 'draft_lengkap' && saved.jenis !== 'SM') {
      setEditingLetter(saved);
    }
  };

  const handleEditLetter = (letter: LetterRecord) => {
    setDetailLetter(null);
    if (letter.jenis === 'SM') {
      setRoute('incoming');
      notify('info', 'Buka menu Surat Masuk untuk menambah agenda baru.');
      return;
    }
    setEditingLetter(letter);
    setSelectedTemplateId(null);
    setRoute('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseTemplate = (tpl: LetterTemplate) => {
    setEditingLetter(null);
    setSelectedTemplateId(tpl.id);
    setRoute('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setDetailLetter(null);
    const updated = await storageService.deleteLetter(target.id);
    setLetters(updated);
    notify('success', `Surat ${target.nomorSurat} telah dihapus dari arsip.`);
  };

  const handleBackupJson = () => {
    const payload = storageService.createBackupPayload();
    exportJsonBackup(payload);
    notify('success', 'Backup JSON berhasil diunduh.');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StorageBackupPayload;
      await storageService.restoreBackupPayload(parsed);
      await refreshData();
      notify('success', `Restore berhasil (${parsed.letters?.length ?? 0} surat dipulihkan).`);
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'File backup JSON tidak valid.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleExportFullExcel = () => {
    if (letters.length === 0) {
      notify('info', 'Belum ada data surat untuk diekspor ke Excel.');
      return;
    }
    exportFullExcel(letters, settings);
    notify('success', `Rekap Excel (${letters.length} surat) berhasil diunduh.`);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === route)?.label ?? 'Beranda';

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1F1A12] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:fixed lg:inset-y-0 lg:left-0 bg-[#2B210B] text-[#FAF7F0] border-r border-[#C59B27]/20 z-30">
        {/* Brand Block */}
        <div className="px-5 py-5 border-b border-[#C59B27]/20 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-white p-1 shrink-0 flex items-center justify-center shadow-sm">
            <img
              src={settings.logoUrl}
              alt="Logo Kementerian Haji dan Umrah"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold tracking-tight text-white leading-none">
              SiSurat
            </p>
            <p className="text-[11px] text-[#E6CE8A] leading-tight mt-1 truncate">
              Kemenhaj Kota Ambon
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#C59B27] text-[#1F1A12] font-semibold shadow-sm'
                    : 'text-[#EAE0C8] hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quiet Footer Info */}
        <div className="px-5 py-4 border-t border-[#C59B27]/20 text-[11px] text-[#D8C798] leading-relaxed">
          <p className="font-medium text-[#F5D782]">Arsip Terbuka 2026–2035</p>
          <p className="font-mono mt-0.5 text-[#EAE0C8]">Satker: {settings.kodeSatker}</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[252px]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E5DAC2] px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={settings.logoUrl}
              alt="Logo Kemenhaj"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-contain lg:hidden shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-semibold text-[#1F1A12] truncate">
                {activeNavLabel}
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#645946] pl-3 border-l border-[#E5DAC2] whitespace-nowrap">
              {storageMode === 'supabase' ? (
                <>
                  <Cloud className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-800 font-semibold">Terhubung Supabase</span>
                </>
              ) : (
                <>
                  <HardDrive className="w-3.5 h-3.5 text-[#6B4F12]" />
                  <span>Mode Lokal (Browser)</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <input
              ref={restoreInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleBackupJson}
              title="Unduh Backup JSON"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1F1A12] bg-[#FAF7F0] hover:bg-[#F2ECE0] border border-[#E5DAC2] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#6B4F12]" />
              <span className="hidden md:inline">Backup JSON</span>
            </button>
            <button
              type="button"
              onClick={() => restoreInputRef.current?.click()}
              title="Restore dari file JSON"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#1F1A12] bg-[#FAF7F0] hover:bg-[#F2ECE0] border border-[#E5DAC2] rounded-lg transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#6B4F12]" />
              <span className="hidden md:inline">Restore JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportFullExcel}
              title="Export semua surat ke Excel (.xlsx)"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white bg-[#6B4F12] hover:bg-[#563F0E] rounded-lg transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Excel</span>
            </button>
          </div>
        </header>

        {/* Mobile Storage Mode Notice */}
        <div className="sm:hidden px-4 py-1.5 bg-[#F2ECE0] border-b border-[#E5DAC2] text-[11px] flex items-center justify-between text-[#645946]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            {storageMode === 'supabase' ? (
              <>
                <Cloud className="w-3 h-3 text-emerald-700" />
                Terhubung Supabase
              </>
            ) : (
              <>
                <HardDrive className="w-3 h-3 text-[#6B4F12]" />
                Mode Lokal (Browser)
              </>
            )}
          </span>
          <span className="font-mono">Satker {settings.kodeSatker}</span>
        </div>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 lg:pb-10">
          {loading ? (
            <div className="space-y-4">
              <div className="h-32 rounded-2xl bg-[#F2ECE0] animate-pulse" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 rounded-xl bg-[#F2ECE0] animate-pulse" />
                ))}
              </div>
              <div className="h-64 rounded-2xl bg-[#F2ECE0] animate-pulse" />
            </div>
          ) : (
            <>
              {route === 'dashboard' && (
                <DashboardPage
                  letters={letters}
                  settings={settings}
                  selectedYear={selectedYear}
                  onChangeYear={setSelectedYear}
                  onNavigate={handleNavigate}
                  onOpenQuickNumber={() => setQuickModalOpen(true)}
                  onSelectLetter={(l) => setDetailLetter(l)}
                  onNotify={notify}
                />
              )}

              {route === 'compose' && (
                <ComposePage
                  settings={settings}
                  letters={letters}
                  templates={templates}
                  editingLetter={editingLetter}
                  selectedTemplateId={selectedTemplateId}
                  onClearEditing={() => {
                    setEditingLetter(null);
                    setSelectedTemplateId(null);
                  }}
                  onSaved={handleLetterSaved}
                  onNotify={notify}
                />
              )}

              {route === 'incoming' && (
                <IncomingPage
                  settings={settings}
                  letters={letters}
                  onSaved={handleLetterSaved}
                  onSelectLetter={(l) => setDetailLetter(l)}
                  onNotify={notify}
                />
              )}

              {route === 'history' && (
                <HistoryPage
                  letters={letters}
                  settings={settings}
                  selectedYear={selectedYear}
                  onChangeYear={setSelectedYear}
                  onSelectLetter={(l) => setDetailLetter(l)}
                  onEditLetter={handleEditLetter}
                  onDeleteLetter={(l) => setDeleteTarget(l)}
                  onNotify={notify}
                />
              )}

              {route === 'templates' && (
                <TemplatesPage
                  templates={templates}
                  onChangeTemplates={setTemplates}
                  onUseTemplate={handleUseTemplate}
                  onNotify={notify}
                />
              )}

              {route === 'settings' && (
                <SettingsPage
                  settings={settings}
                  counters={counters}
                  storageMode={storageMode}
                  onSettingsSaved={setSettings}
                  onDataChanged={refreshData}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#2B210B] border-t border-[#C59B27]/30 px-1 py-1 grid grid-cols-6"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = route === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-medium transition-colors ${
                active ? 'text-[#F5D782] bg-white/10' : 'text-[#D8C798]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Toasts */}
      <QuickNumberModal
        open={quickModalOpen}
        settings={settings}
        letters={letters}
        onClose={() => setQuickModalOpen(false)}
        onReserved={(l) => handleLetterSaved(l, true)}
        onNotify={notify}
      />

      <LetterDetailModal
        letter={detailLetter}
        settings={settings}
        onClose={() => setDetailLetter(null)}
        onEdit={handleEditLetter}
        onDelete={(l) => setDeleteTarget(l)}
        onNotify={notify}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Arsip Surat?"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus ${deleteTarget.nomorSurat} (${deleteTarget.perihal || 'tanpa perihal'}) dari arsip? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
