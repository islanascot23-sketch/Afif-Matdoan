import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  buildPdfFileName,
  DISPOSISI_UNITS,
  formatIndonesianDate,
  getLetterTypeLabel,
  LetterRecord,
  MONTHS_ID,
  OfficeSettings,
  pad3,
} from '../types';

// Cache logo base64 so PDF and Word exports work offline without broken URLs
let cachedLogoDataUrl: string | null = null;

async function getLogoDataUrl(logoUrl: string): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const res = await fetch(logoUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : null;
        cachedLogoDataUrl = result;
        resolve(result);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function triggerDownloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportJsonBackup(data: unknown, filename?: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerDownloadBlob(blob, filename ?? `SiSurat-Backup-Kemenhaj-Ambon-${dateTag}.json`);
}

function mapLetterRow(l: LetterRecord, idx: number) {
  return {
    No: idx + 1,
    'Nomor Surat': l.nomorSurat,
    'Jenis Naskah': `${l.jenis} - ${getLetterTypeLabel(l.jenis)}`,
    Tanggal: formatIndonesianDate(l.tanggalSurat),
    Bulan: MONTHS_ID[l.bulan - 1]?.label ?? l.bulan,
    Tahun: l.tahun,
    Status:
      l.status === 'nomor_saja'
        ? 'No. Saja (Reservasi)'
        : l.status === 'tercatat'
        ? 'Tercatat (Masuk)'
        : 'Draft Lengkap',
    Sifat: l.sifat,
    'Perihal / Hal': l.perihal || '-',
    'Tujuan / Pengirim': l.jenis === 'SM' ? l.pengirim || '-' : l.tujuan || '-',
    'Operator / Pembuat': l.pembuat || '-',
    Penandatangan: l.penandatangan || '-',
  };
}

export function exportFullExcel(letters: LetterRecord[], settings: OfficeSettings): void {
  const wb = XLSX.utils.book_new();

  const allSheet = XLSX.utils.json_to_sheet(letters.map(mapLetterRow));
  allSheet['!cols'] = [
    { wch: 5 },
    { wch: 24 },
    { wch: 22 },
    { wch: 18 },
    { wch: 12 },
    { wch: 8 },
    { wch: 20 },
    { wch: 10 },
    { wch: 44 },
    { wch: 30 },
    { wch: 24 },
    { wch: 24 },
  ];
  XLSX.utils.book_append_sheet(wb, allSheet, 'Semua Surat');

  const stLetters = letters.filter((l) => l.jenis === 'ST');
  const stSheet = XLSX.utils.json_to_sheet(
    stLetters.map((l, idx) => ({
      No: idx + 1,
      'Nomor ST': l.nomorSurat,
      'Tanggal Surat': formatIndonesianDate(l.tanggalSurat),
      Status: l.status === 'nomor_saja' ? 'No. Saja' : 'Draft Lengkap',
      Perihal: l.perihal || '-',
      'Pegawai Ditugaskan': (l.pegawai ?? []).map((p) => `${p.nama} (${p.nip})`).join('; ') || '-',
      'Jumlah Pegawai': (l.pegawai ?? []).length,
      'Tempat Tugas': l.tempatTugas || l.tujuan || '-',
      'Tanggal Pelaksanaan': l.tanggalPelaksanaan || '-',
      'Operator / Pembuat': l.pembuat || '-',
    }))
  );
  stSheet['!cols'] = [
    { wch: 5 },
    { wch: 24 },
    { wch: 18 },
    { wch: 14 },
    { wch: 42 },
    { wch: 48 },
    { wch: 14 },
    { wch: 28 },
    { wch: 28 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, stSheet, 'Surat Tugas (ST)');

  const smLetters = letters.filter((l) => l.jenis === 'SM');
  const smSheet = XLSX.utils.json_to_sheet(
    smLetters.map((l, idx) => ({
      No: idx + 1,
      'No. Agenda': l.nomorSurat,
      'No. Surat Asal': l.nomorSuratAsal || '-',
      Pengirim: l.pengirim || '-',
      'Tanggal Terima': formatIndonesianDate(l.tanggalTerima || l.tanggalSurat),
      Perihal: l.perihal || '-',
      'Disposisi Kepada': (l.disposisiKepada ?? []).join(', ') || '-',
      'Isi Disposisi': l.isiDisposisi || '-',
      Operator: l.pembuat || '-',
    }))
  );
  smSheet['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 24 },
    { wch: 32 },
    { wch: 18 },
    { wch: 42 },
    { wch: 36 },
    { wch: 36 },
    { wch: 22 },
  ];
  XLSX.utils.book_append_sheet(wb, smSheet, 'Surat Masuk (SM)');

  const dateTag = new Date().toISOString().slice(0, 10);
  const satker = settings.kodeSatker.replace(/\W+/g, '_');
  XLSX.writeFile(wb, `SiSurat-Rekap-${satker}-${dateTag}.xlsx`);
}

export function exportSuratTugasExcel(
  letters: LetterRecord[],
  tahun: number,
  bulan: number | 'all'
): void {
  const filtered = letters.filter(
    (l) => l.jenis === 'ST' && l.tahun === tahun && (bulan === 'all' || l.bulan === bulan)
  );
  const monthLabel =
    bulan === 'all' ? 'Semua-Bulan' : MONTHS_ID[bulan - 1]?.label ?? `Bulan-${bulan}`;

  const rows = filtered.map((l, idx) => ({
    NO: idx + 1,
    'NOMOR ST': l.nomorSurat,
    'TANGGAL SURAT': formatIndonesianDate(l.tanggalSurat),
    STATUS: l.status === 'nomor_saja' ? 'No. Saja' : 'Draft Lengkap',
    'KEGIATAN / PERIHAL': l.perihal || '-',
    'NAMA PEGAWAI': (l.pegawai ?? []).map((p) => p.nama).join('\n') || '-',
    NIP: (l.pegawai ?? []).map((p) => p.nip).join('\n') || '-',
    'PANGKAT / GOL': (l.pegawai ?? []).map((p) => p.pangkatGol).join('\n') || '-',
    'TANGGAL PELAKSANAAN': l.tanggalPelaksanaan || '-',
    TEMPAT: l.tempatTugas || l.tujuan || '-',
    PENANDATANGAN: l.penandatangan || '-',
    'PEMBUAT / OPERATOR': l.pembuat || '-',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 18 },
    { wch: 14 },
    { wch: 42 },
    { wch: 30 },
    { wch: 22 },
    { wch: 28 },
    { wch: 28 },
    { wch: 26 },
    { wch: 24 },
    { wch: 24 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `ST ${monthLabel} ${tahun}`.slice(0, 31));
  XLSX.writeFile(wb, `Data-Surat-Tugas-ST-${monthLabel}-${tahun}.xlsx`);
}

export function exportSuratTugasCSV(
  letters: LetterRecord[],
  tahun: number,
  bulan: number | 'all'
): void {
  const filtered = letters.filter(
    (l) => l.jenis === 'ST' && l.tahun === tahun && (bulan === 'all' || l.bulan === bulan)
  );
  const monthLabel =
    bulan === 'all' ? 'Semua-Bulan' : MONTHS_ID[bulan - 1]?.label ?? `Bulan-${bulan}`;

  const headers = [
    'NO',
    'NOMOR ST',
    'TANGGAL SURAT',
    'STATUS',
    'KEGIATAN / PERIHAL',
    'NAMA PEGAWAI',
    'NIP',
    'PANGKAT/GOL',
    'TANGGAL PELAKSANAAN',
    'TEMPAT',
    'PENANDATANGAN',
    'OPERATOR',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.join(','),
    ...filtered.map((l, idx) =>
      [
        idx + 1,
        l.nomorSurat,
        formatIndonesianDate(l.tanggalSurat),
        l.status === 'nomor_saja' ? 'No. Saja' : 'Draft Lengkap',
        l.perihal || '',
        (l.pegawai ?? []).map((p) => p.nama).join(' | '),
        (l.pegawai ?? []).map((p) => `'${p.nip}`).join(' | '),
        (l.pegawai ?? []).map((p) => p.pangkatGol).join(' | '),
        l.tanggalPelaksanaan || '',
        l.tempatTugas || l.tujuan || '',
        l.penandatangan || '',
        l.pembuat || '',
      ]
        .map(escapeCsv)
        .join(',')
    ),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownloadBlob(blob, `Data-Surat-Tugas-ST-${monthLabel}-${tahun}.csv`);
}

function drawKopPdf(
  doc: jsPDF,
  settings: OfficeSettings,
  logoDataUrl: string | null
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 18;
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, 'PNG', marginX, 11, 22, 22);
    } catch {
      // Skip if image fails
    }
  }
  const centerX = logoDataUrl ? pageW / 2 + 10 : pageW / 2;
  doc.setFont('times', 'bold');
  doc.setFontSize(12.5);
  doc.text(settings.namaKementerian, centerX, 17, { align: 'center' });

  doc.setFontSize(11);
  doc.text(settings.namaKantor, centerX, 22.5, { align: 'center' });

  doc.setFont('times', 'normal');
  doc.setFontSize(9.2);
  doc.text(settings.alamatKantor, centerX, 27.3, { align: 'center' });
  doc.text(settings.kontakKantor, centerX, 31.6, { align: 'center' });

  doc.setLineWidth(0.9);
  doc.line(marginX, 35.5, pageW - marginX, 35.5);
  doc.setLineWidth(0.3);
  doc.line(marginX, 36.7, pageW - marginX, 36.7);

  return 44;
}

function drawSignatureBlock(
  doc: jsPDF,
  letter: LetterRecord,
  startY: number,
  includeDate = true
): void {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  let y = startY;
  if (y > pageH - 55) {
    doc.addPage();
    y = 24;
  }
  const x = pageW - 86;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);

  if (includeDate) {
    doc.text(`${letter.tempatTtd || 'Ambon'}, ${formatIndonesianDate(letter.tanggalSurat)}`, x, y);
    y += 5.2;
  }

  const jabatanLines = (letter.jabatanPenandatangan || 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  jabatanLines.forEach((line, idx) => {
    const text = idx === jabatanLines.length - 1 && !line.endsWith(',') ? `${line},` : line;
    doc.text(text, x, y);
    y += 5;
  });

  y += 20;
  doc.setFont('helvetica', 'bold');
  doc.text(letter.penandatangan || 'Amir Machmud Latar', x, y);
  if (letter.tampilkanNip && letter.nipPenandatangan) {
    doc.setFont('helvetica', 'normal');
    doc.text(`NIP ${letter.nipPenandatangan}`, x, y + 5);
  }
}

export async function exportLetterToPdf(
  letter: LetterRecord,
  settings: OfficeSettings
): Promise<string> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoDataUrl = await getLogoDataUrl(settings.logoUrl);
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 18;
  const contentW = pageW - marginX * 2;
  let y = drawKopPdf(doc, settings, logoDataUrl);

  if (letter.jenis === 'SM') {
    // Lembar Disposisi Resmi
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('LEMBAR DISPOSISI', pageW / 2, y, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`No. Agenda: ${letter.nomorSurat}`, pageW / 2, y + 5.5, { align: 'center' });
    y += 11;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: { fontSize: 9.5, cellPadding: 3, textColor: [0, 0, 0], lineColor: [60, 60, 60] },
      body: [
        [
          { content: 'Surat Dari', styles: { fontStyle: 'bold', cellWidth: 38 } },
          { content: letter.pengirim || '-' },
          { content: 'Diterima Tanggal', styles: { fontStyle: 'bold', cellWidth: 36 } },
          { content: formatIndonesianDate(letter.tanggalTerima || letter.tanggalSurat) },
        ],
        [
          { content: 'Nomor Surat Asal', styles: { fontStyle: 'bold' } },
          { content: letter.nomorSuratAsal || '-' },
          { content: 'Tanggal Surat', styles: { fontStyle: 'bold' } },
          { content: formatIndonesianDate(letter.tanggalSurat) },
        ],
        [
          { content: 'Sifat Surat', styles: { fontStyle: 'bold' } },
          { content: letter.sifat },
          { content: 'Dicatat Oleh', styles: { fontStyle: 'bold' } },
          { content: letter.pembuat || '-' },
        ],
        [
          { content: 'Perihal / Ringkasan', styles: { fontStyle: 'bold' } },
          { content: `${letter.perihal || '-'}\n\n${letter.ringkasanIsi || ''}`, colSpan: 3 },
        ],
      ],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

    const unitRows = DISPOSISI_UNITS.map((unit, idx) => {
      const checked = (letter.disposisiKepada ?? []).includes(unit);
      return [`${idx + 1}.`, unit, checked ? '[ X ]' : '[   ]'];
    });

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      head: [['No', 'DISPOSISI KEPADA', 'Pilih']],
      headStyles: { fillColor: [107, 79, 18], textColor: [255, 255, 255], fontSize: 9.5 },
      styles: { fontSize: 9.5, cellPadding: 2.8, textColor: [0, 0, 0], lineColor: [60, 60, 60] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        2: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
      },
      body: unitRows,
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      styles: { fontSize: 9.5, cellPadding: 3.5, textColor: [0, 0, 0], lineColor: [60, 60, 60], minCellHeight: 28 },
      head: [['ISI DISPOSISI / INSTRUKSI PIMPINAN', 'CATATAN TAMBAHAN']],
      headStyles: { fillColor: [242, 236, 224], textColor: [31, 26, 18], fontSize: 9 },
      body: [[letter.isiDisposisi || '-', letter.catatanDisposisi || '-']],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 12;
    drawSignatureBlock(
      doc,
      { ...letter, tanggalSurat: letter.tanggalDisposisi || letter.tanggalTerima || letter.tanggalSurat },
      y
    );

    const fname = `Disposisi - ${letter.jenis}-${pad3(letter.nomorUrut)} - ${letter.tahun}.pdf`;
    doc.save(fname);
    return fname;
  }

  if (letter.jenis === 'ST') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('SURAT TUGAS', pageW / 2, y, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(`Nomor : ${letter.nomorSurat}`, pageW / 2, y + 5.2, { align: 'center' });
    y += 12;

    const labelX = marginX;
    const colonX = marginX + 27;
    const listX = marginX + 32;
    const listW = pageW - marginX - listX;

    doc.setFontSize(10);
    doc.text('Menimbang', labelX, y);
    doc.text(':', colonX, y);
    const menimbang = (letter.menimbang ?? []).filter((m) => m.trim());
    if (menimbang.length === 0) {
      doc.text('-', listX, y);
      y += 6;
    } else {
      menimbang.forEach((item, idx) => {
        const prefix = `${String.fromCharCode(97 + idx)}.`;
        doc.text(prefix, listX, y);
        const lines = doc.splitTextToSize(item, listW - 6);
        doc.text(lines, listX + 6, y, { align: 'justify', maxWidth: listW - 6 });
        y += lines.length * 4.7 + 1.5;
      });
    }

    y += 3;
    doc.text('Dasar', labelX, y);
    doc.text(':', colonX, y);
    const dasar = (letter.dasarTugas ?? []).filter((d) => d.trim());
    if (dasar.length === 0) {
      doc.text('-', listX, y);
      y += 6;
    } else {
      dasar.forEach((item, idx) => {
        doc.text(`${idx + 1}.`, listX, y);
        const lines = doc.splitTextToSize(item, listW - 6);
        doc.text(lines, listX + 6, y, { align: 'justify', maxWidth: listW - 6 });
        y += lines.length * 4.7 + 1.5;
      });
    }

    y += 5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Memberi Tugas Kepada:', pageW / 2, y, { align: 'center' });
    y += 4;

    const pegawaiRows =
      (letter.pegawai ?? []).length > 0
        ? (letter.pegawai ?? []).map((p, idx) => [String(idx + 1), p.nama, p.nip, p.pangkatGol])
        : [['1', '-', '-', '-']];

    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      theme: 'grid',
      head: [['NO', 'NAMA', 'NIP', 'Pangkat/Gol']],
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        halign: 'center',
        lineColor: [0, 0, 0],
        lineWidth: 0.35,
      },
      styles: {
        fontSize: 9.8,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.3,
        cellPadding: 3,
        valign: 'middle',
      },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 56 },
        2: { cellWidth: 50, halign: 'center' },
        3: { halign: 'center' },
      },
      body: pegawaiRows,
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Untuk', labelX, y);
    doc.text(':', colonX, y);
    const untukText =
      letter.untukKegiatan ||
      `${letter.perihal || '-'}, yang akan dilaksanakan pada ${letter.tanggalPelaksanaan || '-'}${
        letter.waktuPelaksanaan ? ` pukul ${letter.waktuPelaksanaan}` : ''
      }, bertempat di ${letter.tempatTugas || letter.tujuan || '-'}.`;
    const untukLines = doc.splitTextToSize(untukText, listW);
    doc.text(untukLines, listX, y, { align: 'justify', maxWidth: listW });
    y += untukLines.length * 4.8 + 14;

    drawSignatureBlock(doc, letter, y, true);
  } else if (letter.jenis === 'SK') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text('KEPUTUSAN KEPALA KANTOR KEMENTERIAN HAJI DAN UMRAH', pageW / 2, y, { align: 'center' });
    doc.text('KOTA AMBON', pageW / 2, y + 5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.2);
    doc.text(`NOMOR : ${letter.nomorSurat}`, pageW / 2, y + 10.5, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text('TENTANG', pageW / 2, y + 17, { align: 'center' });
    const tentangLines = doc.splitTextToSize((letter.tentang || letter.perihal || '').toUpperCase(), contentW - 10);
    doc.text(tentangLines, pageW / 2, y + 22.5, { align: 'center' });
    y += 28 + tentangLines.length * 4.8;

    const listX = marginX + 32;
    const listW = pageW - marginX - listX;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Menimbang', marginX, y);
    doc.text(':', marginX + 27, y);
    (letter.menimbang ?? []).forEach((item, idx) => {
      doc.text(`${String.fromCharCode(97 + idx)}.`, listX, y);
      const lines = doc.splitTextToSize(item, listW - 6);
      doc.text(lines, listX + 6, y);
      y += lines.length * 4.6 + 1.5;
    });
    y += 3;
    doc.text('Mengingat', marginX, y);
    doc.text(':', marginX + 27, y);
    (letter.dasarTugas ?? []).forEach((item, idx) => {
      doc.text(`${idx + 1}.`, listX, y);
      const lines = doc.splitTextToSize(item, listW - 6);
      doc.text(lines, listX + 6, y);
      y += lines.length * 4.6 + 1.5;
    });
    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.text('MEMUTUSKAN:', pageW / 2, y, { align: 'center' });
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.text('Menetapkan', marginX, y);
    doc.text(':', marginX + 27, y);
    const decideLines = doc.splitTextToSize(letter.memutuskanMenetapkan || letter.isiSurat || '-', listW);
    doc.text(decideLines, listX, y);
    y += decideLines.length * 4.8 + 14;
    drawSignatureBlock(doc, letter, y, true);
  } else if (letter.jenis === 'ND') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('NOTA DINAS', pageW / 2, y, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(`Nomor : ${letter.nomorSurat}`, pageW / 2, y + 5.2, { align: 'center' });
    y += 12;

    const meta: [string, string][] = [
      ['Yth.', letter.tujuan || '-'],
      ['Dari', (letter.jabatanPenandatangan || '-').replace(/\n/g, ' ')],
      ['Tanggal', formatIndonesianDate(letter.tanggalSurat)],
      ['Sifat', letter.sifat],
      ['Hal', letter.perihal || '-'],
    ];
    doc.setFontSize(10.2);
    meta.forEach(([k, v]) => {
      doc.text(k, marginX, y);
      doc.text(':', marginX + 22, y);
      const vLines = doc.splitTextToSize(v, contentW - 26);
      doc.text(vLines, marginX + 26, y);
      y += vLines.length * 4.8 + 1;
    });
    doc.setLineWidth(0.4);
    doc.line(marginX, y + 1, pageW - marginX, y + 1);
    y += 8;

    const bodyLines = doc.splitTextToSize(letter.isiSurat || letter.customBody || '-', contentW);
    doc.text(bodyLines, marginX, y, { align: 'justify', maxWidth: contentW });
    y += bodyLines.length * 4.9 + 14;
    drawSignatureBlock(doc, letter, y, false);
  } else {
    // S (Surat Biasa) & U (Undangan)
    doc.setFontSize(10.2);
    doc.setFont('helvetica', 'normal');
    doc.text('Nomor', marginX, y);
    doc.text(`:  ${letter.nomorSurat}`, marginX + 22, y);
    doc.text(formatIndonesianDate(letter.tanggalSurat), pageW - marginX, y, { align: 'right' });
    y += 5;
    doc.text('Lampiran', marginX, y);
    doc.text(`:  ${letter.lampiran || '-'}`, marginX + 22, y);
    y += 5;
    doc.text('Hal', marginX, y);
    doc.setFont('helvetica', 'bold');
    const halLines = doc.splitTextToSize(letter.perihal || '-', 110);
    doc.text(`:`, marginX + 22, y);
    doc.text(halLines, marginX + 26, y);
    y += halLines.length * 4.8 + 8;

    doc.setFont('helvetica', 'normal');
    const tujuanLines = doc.splitTextToSize(`Yth. ${letter.tujuan || '-'}`, contentW - 20);
    doc.text(tujuanLines, marginX, y);
    y += tujuanLines.length * 4.9 + 7;

    if (letter.salamPembuka) {
      doc.setFont('helvetica', 'italic');
      doc.text(letter.salamPembuka, marginX, y);
      y += 7;
    }

    doc.setFont('helvetica', 'normal');
    const isi = letter.isiSurat || letter.customBody || '';
    if (isi) {
      const isiLines = doc.splitTextToSize(isi, contentW);
      doc.text(isiLines, marginX, y, { align: 'justify', maxWidth: contentW });
      y += isiLines.length * 4.9 + 5;
    }

    if (letter.jenis === 'U') {
      const rows: [string, string][] = [
        ['Hari / Tanggal', letter.hariTanggalAcara || letter.tanggalPelaksanaan || '-'],
        ['Waktu', letter.waktuAcara || letter.waktuPelaksanaan || '-'],
        ['Tempat', letter.tempatAcara || letter.tempatTugas || '-'],
        ['Acara', letter.acara || letter.perihal || '-'],
      ];
      rows.forEach(([k, v]) => {
        doc.text(k, marginX + 8, y);
        doc.text(':', marginX + 42, y);
        const lines = doc.splitTextToSize(v, contentW - 46);
        doc.text(lines, marginX + 46, y);
        y += lines.length * 4.8 + 1.5;
      });
      y += 4;
    }

    if (letter.salamPenutup) {
      const penLines = doc.splitTextToSize(letter.salamPenutup, contentW);
      doc.text(penLines, marginX, y);
      y += penLines.length * 4.9 + 10;
    } else {
      y += 8;
    }

    drawSignatureBlock(doc, letter, y, false);
  }

  const filename = buildPdfFileName(letter);
  doc.save(filename);
  return filename;
}

export async function exportLetterToWord(
  letter: LetterRecord,
  settings: OfficeSettings
): Promise<string> {
  const logoDataUrl = await getLogoDataUrl(settings.logoUrl);
  const logoHtml = logoDataUrl
    ? `<img src="${logoDataUrl}" width="76" height="76" alt="Logo" style="display:block;" />`
    : '';

  const escapeHtml = (str = '') =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

  let bodyHtml = '';

  if (letter.jenis === 'ST') {
    const menimbangHtml = (letter.menimbang ?? [])
      .map((m, i) => `<tr><td style="vertical-align:top;width:22px;">${String.fromCharCode(97 + i)}.</td><td style="text-align:justify;">${escapeHtml(m)}</td></tr>`)
      .join('');
    const dasarHtml = (letter.dasarTugas ?? [])
      .map((d, i) => `<tr><td style="vertical-align:top;width:22px;">${i + 1}.</td><td style="text-align:justify;">${escapeHtml(d)}</td></tr>`)
      .join('');
    const pegHtml = (letter.pegawai ?? [])
      .map(
        (p, i) =>
          `<tr><td style="border:1px solid #000;padding:6px;text-align:center;">${i + 1}</td><td style="border:1px solid #000;padding:6px;">${escapeHtml(p.nama)}</td><td style="border:1px solid #000;padding:6px;text-align:center;">${escapeHtml(p.nip)}</td><td style="border:1px solid #000;padding:6px;text-align:center;">${escapeHtml(p.pangkatGol)}</td></tr>`
      )
      .join('');

    bodyHtml = `
      <div style="text-align:center;margin:12px 0 18px 0;">
        <div style="font-weight:bold;font-size:13pt;">SURAT TUGAS</div>
        <div>Nomor : ${escapeHtml(letter.nomorSurat)}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:10.5pt;">
        <tr><td style="width:100px;vertical-align:top;">Menimbang</td><td style="width:16px;vertical-align:top;">:</td><td><table style="width:100%;border-collapse:collapse;">${menimbangHtml}</table></td></tr>
        <tr><td colspan="3" style="height:8px;"></td></tr>
        <tr><td style="width:100px;vertical-align:top;">Dasar</td><td style="width:16px;vertical-align:top;">:</td><td><table style="width:100%;border-collapse:collapse;">${dasarHtml}</table></td></tr>
      </table>
      <div style="text-align:center;font-weight:bold;margin:16px 0 8px 0;">Memberi Tugas Kepada:</div>
      <table style="width:100%;border-collapse:collapse;font-size:10.5pt;">
        <thead><tr>
          <th style="border:1px solid #000;padding:6px;width:40px;">NO</th>
          <th style="border:1px solid #000;padding:6px;">NAMA</th>
          <th style="border:1px solid #000;padding:6px;">NIP</th>
          <th style="border:1px solid #000;padding:6px;">Pangkat/Gol</th>
        </tr></thead>
        <tbody>${pegHtml}</tbody>
      </table>
      <table style="width:100%;border-collapse:collapse;font-size:10.5pt;margin-top:14px;">
        <tr><td style="width:100px;vertical-align:top;">Untuk</td><td style="width:16px;vertical-align:top;">:</td><td style="text-align:justify;">${escapeHtml(
          letter.untukKegiatan ||
            `${letter.perihal}, dilaksanakan pada ${letter.tanggalPelaksanaan || '-'}, bertempat di ${letter.tempatTugas || letter.tujuan || '-'}.`
        )}</td></tr>
      </table>
    `;
  } else {
    bodyHtml = `
      <table style="width:100%;font-size:10.5pt;margin:10px 0 16px 0;">
        <tr><td style="width:90px;">Nomor</td><td>: ${escapeHtml(letter.nomorSurat)}</td><td style="text-align:right;">${formatIndonesianDate(letter.tanggalSurat)}</td></tr>
        <tr><td>Lampiran</td><td colspan="2">: ${escapeHtml(letter.lampiran || '-')}</td></tr>
        <tr><td>Hal</td><td colspan="2">: <b>${escapeHtml(letter.perihal)}</b></td></tr>
      </table>
      <p>Yth. ${escapeHtml(letter.tujuan || '-')}</p>
      ${letter.salamPembuka ? `<p><i>${escapeHtml(letter.salamPembuka)}</i></p>` : ''}
      <p style="text-align:justify;">${escapeHtml(letter.isiSurat || letter.customBody || '')}</p>
      ${letter.salamPenutup ? `<p>${escapeHtml(letter.salamPenutup)}</p>` : ''}
    `;
  }

  const jabatanHtml = escapeHtml(letter.jabatanPenandatangan || settings.jabatanPenandatanganDefault);
  const wordHtml = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head><meta charset="utf-8"><title>${escapeHtml(letter.nomorSurat)}</title></head>
  <body style="font-family:Arial,sans-serif;font-size:11pt;color:#000;margin:2cm;">
    <table style="width:100%;border-bottom:3px solid #000;padding-bottom:8px;margin-bottom:16px;">
      <tr>
        <td style="width:86px;vertical-align:middle;">${logoHtml}</td>
        <td style="text-align:center;font-family:'Times New Roman',serif;">
          <div style="font-size:13pt;font-weight:bold;">${escapeHtml(settings.namaKementerian)}</div>
          <div style="font-size:11.5pt;font-weight:bold;">${escapeHtml(settings.namaKantor)}</div>
          <div style="font-size:9.5pt;">${escapeHtml(settings.alamatKantor)}</div>
          <div style="font-size:9.5pt;">${escapeHtml(settings.kontakKantor)}</div>
        </td>
      </tr>
    </table>
    ${bodyHtml}
    <table style="width:100%;margin-top:34px;">
      <tr>
        <td style="width:55%;"></td>
        <td style="width:45%;font-size:10.5pt;">
          ${escapeHtml(letter.tempatTtd || 'Ambon')}, ${formatIndonesianDate(letter.tanggalSurat)}<br/>
          ${jabatanHtml},<br/><br/><br/><br/>
          <b>${escapeHtml(letter.penandatangan || settings.penandatanganDefault)}</b>
          ${letter.tampilkanNip && letter.nipPenandatangan ? `<br/>NIP ${escapeHtml(letter.nipPenandatangan)}` : ''}
        </td>
      </tr>
    </table>
  </body></html>`;

  const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword' });
  const filename = buildPdfFileName(letter).replace(/\.pdf$/i, '.doc');
  triggerDownloadBlob(blob, filename);
  return filename;
}
