import {
  DISPOSISI_UNITS,
  formatIndonesianDate,
  LetterRecord,
  OfficeSettings,
} from '../types';

interface LetterPreviewA4Props {
  letter: LetterRecord;
  settings: OfficeSettings;
  id?: string;
}

export function LetterPreviewA4({ letter, settings, id }: LetterPreviewA4Props) {
  const jabatanLines = (letter.jabatanPenandatangan || settings.jabatanPenandatanganDefault)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const renderKop = () => (
    <div className="flex items-center gap-3 pb-2.5 mb-5 border-b-[3px] border-double border-black">
      <div className="w-[74px] h-[74px] shrink-0 flex items-center justify-center">
        <img
          src={settings.logoUrl}
          alt="Logo Kementerian Haji dan Umrah"
          referrerPolicy="no-referrer"
          className="w-[72px] h-[72px] object-contain"
        />
      </div>
      <div className="flex-1 text-center kop-serif leading-tight pr-4">
        <p className="text-[13.5px] font-bold tracking-[0.01em] uppercase text-black">
          {settings.namaKementerian}
        </p>
        <p className="text-[11.8px] font-bold uppercase text-black mt-0.5">
          {settings.namaKantor}
        </p>
        <p className="text-[10.2px] text-black mt-1">{settings.alamatKantor}</p>
        <p className="text-[10.2px] text-black">{settings.kontakKantor}</p>
      </div>
    </div>
  );

  const renderSignature = (showDate = true, dateOverride?: string) => (
    <div className="mt-10 flex justify-end">
      <div className="w-[46%] text-[11pt] leading-[1.38] text-black">
        {showDate && (
          <p>
            {letter.tempatTtd || settings.tempatDefault},{' '}
            {formatIndonesianDate(dateOverride || letter.tanggalSurat)}
          </p>
        )}
        {jabatanLines.map((line, i) => (
          <p key={i}>
            {line}
            {i === jabatanLines.length - 1 && !line.endsWith(',') ? ',' : ''}
          </p>
        ))}
        <div className="h-16" />
        <p className="font-bold">{letter.penandatangan || settings.penandatanganDefault}</p>
        {letter.tampilkanNip && letter.nipPenandatangan && (
          <p className="text-[10.5pt]">NIP {letter.nipPenandatangan}</p>
        )}
      </div>
    </div>
  );

  // If Surat Masuk (SM), render official Lembar Disposisi
  if (letter.jenis === 'SM') {
    return (
      <div id={id} className="w-full">
        <div className="a4-paper text-[10.5pt]">
          {renderKop()}
          <div className="text-center mb-4">
            <h2 className="text-[13.5pt] font-bold tracking-wide uppercase">LEMBAR DISPOSISI</h2>
            <p className="text-[10pt] mt-0.5">No. Agenda: {letter.nomorSurat}</p>
          </div>

          <table className="w-full border-collapse border border-black text-[10pt] mb-4">
            <tbody>
              <tr>
                <td className="border border-black p-2 font-bold w-[22%] bg-[#fafafa]">
                  Surat Dari
                </td>
                <td className="border border-black p-2 w-[30%]">{letter.pengirim || '-'}</td>
                <td className="border border-black p-2 font-bold w-[22%] bg-[#fafafa]">
                  Diterima Tanggal
                </td>
                <td className="border border-black p-2 w-[26%]">
                  {formatIndonesianDate(letter.tanggalTerima || letter.tanggalSurat)}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-[#fafafa]">No. Surat Asal</td>
                <td className="border border-black p-2 font-mono text-[9.5pt]">
                  {letter.nomorSuratAsal || '-'}
                </td>
                <td className="border border-black p-2 font-bold bg-[#fafafa]">Tanggal Surat</td>
                <td className="border border-black p-2">
                  {formatIndonesianDate(letter.tanggalSurat)}
                </td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-[#fafafa]">Sifat Surat</td>
                <td className="border border-black p-2">{letter.sifat}</td>
                <td className="border border-black p-2 font-bold bg-[#fafafa]">Operator / Agenda</td>
                <td className="border border-black p-2">{letter.pembuat || '-'}</td>
              </tr>
              <tr>
                <td className="border border-black p-2 font-bold bg-[#fafafa] align-top">
                  Perihal / Isi Ringkas
                </td>
                <td colSpan={3} className="border border-black p-2 align-top">
                  <p className="font-semibold mb-1">{letter.perihal || '-'}</p>
                  {letter.ringkasanIsi && (
                    <p className="whitespace-pre-line text-[9.8pt]">{letter.ringkasanIsi}</p>
                  )}
                </td>
              </tr>
            </tbody>
          </table>

          <table className="w-full border-collapse border border-black text-[10pt] mb-4">
            <thead>
              <tr className="bg-[#f2ece0]">
                <th className="border border-black py-1.5 px-2 w-[8%] text-center">NO</th>
                <th className="border border-black py-1.5 px-2 text-left">DISPOSISI KEPADA</th>
                <th className="border border-black py-1.5 px-2 w-[14%] text-center">PARAF / CEK</th>
              </tr>
            </thead>
            <tbody>
              {DISPOSISI_UNITS.map((unit, idx) => {
                const checked = (letter.disposisiKepada ?? []).includes(unit);
                return (
                  <tr key={unit}>
                    <td className="border border-black py-1.5 px-2 text-center">{idx + 1}.</td>
                    <td className="border border-black py-1.5 px-3">{unit}</td>
                    <td className="border border-black py-1.5 px-2 text-center font-bold">
                      {checked ? '✓' : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-[#f2ece0]">
                <th className="border border-black py-1.5 px-2 text-left w-[55%]">
                  ISI DISPOSISI / INSTRUKSI
                </th>
                <th className="border border-black py-1.5 px-2 text-left w-[45%]">
                  CATATAN TAMBAHAN
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-3 align-top min-h-[100px] h-[110px] whitespace-pre-line">
                  {letter.isiDisposisi || ''}
                </td>
                <td className="border border-black p-3 align-top h-[110px] whitespace-pre-line">
                  {letter.catatanDisposisi || ''}
                </td>
              </tr>
            </tbody>
          </table>

          {renderSignature(true, letter.tanggalDisposisi || letter.tanggalTerima || letter.tanggalSurat)}
        </div>
      </div>
    );
  }

  // Surat Tugas (ST) — Matches Surat_Tugas_BMN_Ambon_1031551c.pdf
  if (letter.jenis === 'ST') {
    const menimbang = (letter.menimbang ?? []).filter((m) => m.trim());
    const dasar = (letter.dasarTugas ?? []).filter((d) => d.trim());
    const pegawai = letter.pegawai ?? [];

    return (
      <div id={id} className="w-full">
        <div className="a4-paper">
          {renderKop()}
          <div className="text-center mb-5">
            <h2 className="text-[12pt] font-bold tracking-[0.02em]">SURAT TUGAS</h2>
            <p className="text-[11pt]">Nomor : {letter.nomorSurat}</p>
          </div>

          {/* Menimbang */}
          <div className="grid grid-cols-[100px_14px_1fr] gap-y-1 text-[10.5pt] mb-3.5">
            <div>Menimbang</div>
            <div>:</div>
            <div className="space-y-1.5">
              {menimbang.length === 0 ? (
                <p>-</p>
              ) : (
                menimbang.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-[20px_1fr] gap-1 text-justify">
                    <span>{String.fromCharCode(97 + idx)}.</span>
                    <span>{item}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Dasar */}
          <div className="grid grid-cols-[100px_14px_1fr] gap-y-1 text-[10.5pt] mb-5">
            <div>Dasar</div>
            <div>:</div>
            <div className="space-y-1.5">
              {dasar.length === 0 ? (
                <p>-</p>
              ) : (
                dasar.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-[20px_1fr] gap-1 text-justify">
                    <span>{idx + 1}.</span>
                    <span>{item}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Memberi Tugas Kepada */}
          <p className="text-center font-bold text-[11pt] mb-2.5">Memberi Tugas Kepada:</p>
          <table className="w-full border-collapse border border-black text-[10.3pt] mb-5">
            <thead>
              <tr>
                <th className="border border-black py-1.5 px-2 text-center font-bold w-[42px]">
                  NO
                </th>
                <th className="border border-black py-1.5 px-2 text-center font-bold">NAMA</th>
                <th className="border border-black py-1.5 px-2 text-center font-bold w-[168px]">
                  NIP
                </th>
                <th className="border border-black py-1.5 px-2 text-center font-bold w-[178px]">
                  Pangkat/Gol
                </th>
              </tr>
            </thead>
            <tbody>
              {pegawai.length === 0 ? (
                <tr>
                  <td className="border border-black py-2 px-2 text-center">1</td>
                  <td className="border border-black py-2 px-2 text-neutral-400">
                    Belum ada pegawai ditambahkan
                  </td>
                  <td className="border border-black py-2 px-2 text-center">-</td>
                  <td className="border border-black py-2 px-2 text-center">-</td>
                </tr>
              ) : (
                pegawai.map((p, idx) => (
                  <tr key={p.id || idx}>
                    <td className="border border-black py-2 px-2 text-center align-middle">
                      {idx + 1}
                    </td>
                    <td className="border border-black py-2 px-2.5 align-middle">{p.nama}</td>
                    <td className="border border-black py-2 px-2 text-center align-middle tabular-nums">
                      {p.nip}
                    </td>
                    <td className="border border-black py-2 px-2 text-center align-middle">
                      {p.pangkatGol}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Untuk */}
          <div className="grid grid-cols-[100px_14px_1fr] text-[10.5pt]">
            <div>Untuk</div>
            <div>:</div>
            <p className="text-justify whitespace-pre-line">
              {letter.untukKegiatan ||
                `${letter.perihal || '-'}, yang akan dilaksanakan pada ${
                  letter.tanggalPelaksanaan || '-'
                }${letter.waktuPelaksanaan ? ` pukul ${letter.waktuPelaksanaan}` : ''}, bertempat di ${
                  letter.tempatTugas || letter.tujuan || '-'
                }.`}
            </p>
          </div>

          {renderSignature(true)}
        </div>
      </div>
    );
  }

  // Surat Keputusan (SK)
  if (letter.jenis === 'SK') {
    const menimbang = (letter.menimbang ?? []).filter((m) => m.trim());
    const dasar = (letter.dasarTugas ?? []).filter((d) => d.trim());
    return (
      <div id={id} className="w-full">
        <div className="a4-paper">
          {renderKop()}
          <div className="text-center mb-5 leading-snug">
            <h2 className="text-[11.5pt] font-bold uppercase">
              KEPUTUSAN KEPALA KANTOR KEMENTERIAN HAJI DAN UMRAH KOTA AMBON
            </h2>
            <p className="text-[10.8pt] mt-0.5">NOMOR : {letter.nomorSurat}</p>
            <p className="text-[10.8pt] font-bold mt-3">TENTANG</p>
            <p className="text-[10.8pt] font-bold uppercase max-w-[85%] mx-auto mt-1">
              {letter.tentang || letter.perihal || '-'}
            </p>
          </div>

          <div className="grid grid-cols-[102px_14px_1fr] text-[10.3pt] mb-3">
            <div>Menimbang</div>
            <div>:</div>
            <div className="space-y-1">
              {menimbang.map((m, i) => (
                <div key={i} className="grid grid-cols-[20px_1fr] gap-1 text-justify">
                  <span>{String.fromCharCode(97 + i)}.</span>
                  <span>{m}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[102px_14px_1fr] text-[10.3pt] mb-4">
            <div>Mengingat</div>
            <div>:</div>
            <div className="space-y-1">
              {dasar.map((d, i) => (
                <div key={i} className="grid grid-cols-[20px_1fr] gap-1 text-justify">
                  <span>{i + 1}.</span>
                  <span>{d}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center font-bold tracking-wide my-4">MEMUTUSKAN:</p>

          <div className="grid grid-cols-[102px_14px_1fr] text-[10.3pt]">
            <div>Menetapkan</div>
            <div>:</div>
            <p className="text-justify whitespace-pre-line">
              {letter.memutuskanMenetapkan || letter.isiSurat || '-'}
            </p>
          </div>

          {renderSignature(true)}
        </div>
      </div>
    );
  }

  // Nota Dinas (ND)
  if (letter.jenis === 'ND') {
    return (
      <div id={id} className="w-full">
        <div className="a4-paper">
          {renderKop()}
          <div className="text-center mb-5">
            <h2 className="text-[12pt] font-bold">NOTA DINAS</h2>
            <p className="text-[10.8pt]">Nomor : {letter.nomorSurat}</p>
          </div>
          <div className="space-y-1 text-[10.5pt] pb-3 mb-5 border-b border-black">
            <div className="grid grid-cols-[88px_14px_1fr]">
              <span>Yth.</span>
              <span>:</span>
              <span className="whitespace-pre-line">{letter.tujuan || '-'}</span>
            </div>
            <div className="grid grid-cols-[88px_14px_1fr]">
              <span>Dari</span>
              <span>:</span>
              <span>{(letter.jabatanPenandatangan || settings.jabatanPenandatanganDefault).replace(/\n/g, ' ')}</span>
            </div>
            <div className="grid grid-cols-[88px_14px_1fr]">
              <span>Tanggal</span>
              <span>:</span>
              <span>{formatIndonesianDate(letter.tanggalSurat)}</span>
            </div>
            <div className="grid grid-cols-[88px_14px_1fr]">
              <span>Sifat</span>
              <span>:</span>
              <span>{letter.sifat}</span>
            </div>
            <div className="grid grid-cols-[88px_14px_1fr]">
              <span>Hal</span>
              <span>:</span>
              <span className="font-bold">{letter.perihal || '-'}</span>
            </div>
          </div>

          <p className="text-justify whitespace-pre-line text-[10.8pt] leading-[1.55]">
            {letter.isiSurat || letter.customBody || ''}
          </p>

          {renderSignature(false)}
        </div>
      </div>
    );
  }

  // Surat Biasa (S) & Undangan (U)
  return (
    <div id={id} className="w-full">
      <div className="a4-paper">
        {renderKop()}
        <div className="flex justify-between items-start gap-4 text-[10.6pt] mb-6">
          <div className="space-y-0.5 flex-1">
            <div className="grid grid-cols-[82px_12px_1fr]">
              <span>Nomor</span>
              <span>:</span>
              <span>{letter.nomorSurat}</span>
            </div>
            <div className="grid grid-cols-[82px_12px_1fr]">
              <span>Lampiran</span>
              <span>:</span>
              <span>{letter.lampiran || '-'}</span>
            </div>
            <div className="grid grid-cols-[82px_12px_1fr]">
              <span>Hal</span>
              <span>:</span>
              <span className="font-bold">{letter.perihal || '-'}</span>
            </div>
          </div>
          <div className="text-right shrink-0 whitespace-nowrap">
            {formatIndonesianDate(letter.tanggalSurat)}
          </div>
        </div>

        <div className="mb-5 text-[10.6pt] whitespace-pre-line">
          <p>Yth. {letter.tujuan || '-'}</p>
        </div>

        {letter.salamPembuka && (
          <p className="italic text-[10.6pt] mb-3.5">{letter.salamPembuka}</p>
        )}

        <p className="text-justify whitespace-pre-line text-[10.6pt] leading-[1.52] mb-4">
          {letter.isiSurat || letter.customBody || ''}
        </p>

        {letter.jenis === 'U' && (
          <div className="ml-8 mb-4 space-y-1 text-[10.6pt]">
            <div className="grid grid-cols-[130px_14px_1fr]">
              <span>Hari / Tanggal</span>
              <span>:</span>
              <span>{letter.hariTanggalAcara || letter.tanggalPelaksanaan || '-'}</span>
            </div>
            <div className="grid grid-cols-[130px_14px_1fr]">
              <span>Waktu</span>
              <span>:</span>
              <span>{letter.waktuAcara || letter.waktuPelaksanaan || '-'}</span>
            </div>
            <div className="grid grid-cols-[130px_14px_1fr]">
              <span>Tempat</span>
              <span>:</span>
              <span>{letter.tempatAcara || letter.tempatTugas || '-'}</span>
            </div>
            <div className="grid grid-cols-[130px_14px_1fr]">
              <span>Acara</span>
              <span>:</span>
              <span>{letter.acara || letter.perihal || '-'}</span>
            </div>
          </div>
        )}

        {letter.salamPenutup && (
          <p className="text-justify whitespace-pre-line text-[10.6pt] leading-[1.5]">
            {letter.salamPenutup}
          </p>
        )}

        {renderSignature(false)}

        {letter.tembusan && (
          <div className="mt-10 text-[9.5pt] whitespace-pre-line">
            <p className="font-bold">Tembusan:</p>
            <p>{letter.tembusan}</p>
          </div>
        )}
      </div>
    </div>
  );
}
