import {
  CounterRecord,
  EmployeeRow,
  LetterRecord,
  LetterTemplate,
  OFFICIAL_LOGO_URL,
  OfficeSettings,
} from '../types';

export const DEFAULT_SETTINGS: OfficeSettings = {
  namaKementerian: 'KEMENTERIAN HAJI DAN UMRAH REPUBLIK INDONESIA',
  namaKantor: 'KANTOR KEMENTERIAN HAJI DAN UMRAH KOTA AMBON',
  alamatKantor: 'Jalan Jenderal Sudirman, Hative Kecil, Ambon',
  kontakKantor: 'Telepon / Email : ambonkota@haji.go.id',
  kodeSatker: 'Kk.31.01',
  counterMode: 'terpisah',
  tempatDefault: 'Ambon',
  penandatanganDefault: 'Amir Machmud Latar',
  nipPenandatanganDefault: '196910162005011002',
  jabatanPenandatanganDefault: 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon',
  tampilkanNipDefault: false,
  logoUrl: OFFICIAL_LOGO_URL,
};

export const BMN_ST_SAMPLE = {
  perihal: 'Kegiatan Penguatan Tata Kelola dan Optimalisasi Pengelolaan Barang Milik Negara',
  tujuan: 'Asrama Haji Kelas II Ambon',
  tanggalSurat: '2026-11-26',
  menimbang: [
    'bahwa dalam rangka meningkatkan kinerja, kapasitas dan koordinasi maka dipandang perlu untuk mengikutsertakan pegawai yang berkompeten dalam Kegiatan Penguatan Tata Kelola dan Optimalisasi Pengelolaan Barang Milik Negara;',
    'bahwa berdasarkan pertimbangan sebagaimana dalam huruf a, perlu menetapkan surat tugas.',
  ],
  dasarTugas: [
    'Undang-undang Nomor 17 Tahun 2003 tentang Keuangan Negara;',
    'Undang-undang Nomor 1 Tahun 2004 tentang Perbendaharaan Negara;',
    'Peraturan Menteri Keuangan Nomor 62 Tahun 2023 tentang Perencanaan Anggaran Keuangan, serta akuntansi dan pelaporan keuangan;',
    'Surat Kantor Kementerian Haji dan Umrah Provinsi Maluku Nomor UND-1077/KW.31.SJ/2026.',
  ],
  pegawai: [
    {
      id: 'emp-bmn-1',
      nama: 'Aida Nurmala Umarella',
      nip: '197909192009012006',
      pangkatGol: 'Penata Layanan Operasional (III/d)',
    },
    {
      id: 'emp-bmn-2',
      nama: 'Nurussama Pelupessy',
      nip: '198010042014112002',
      pangkatGol: 'Penata III/C',
    },
    {
      id: 'emp-bmn-3',
      nama: 'Muh Afif Rahamyamtel',
      nip: '199811092023211003',
      pangkatGol: 'Arsiparis Ahli Pertama IX',
    },
  ] as EmployeeRow[],
  untukKegiatan:
    'Mengikuti Kegiatan Penguatan Tata Kelola dan Optimalisasi Pengelolaan Barang Milik Negara, yang akan dilaksanakan pada hari Minggu tanggal 29 sampai hari Senin 30 November 2026, bertempat di Asrama Haji Kelas II Ambon.',
  tanggalPelaksanaan: 'Minggu, 29 November s.d. Senin, 30 November 2026',
  waktuPelaksanaan: '08.00 WIT s.d. Selesai',
  tempatTugas: 'Asrama Haji Kelas II Ambon',
  jabatanPenandatangan: 'Kepala Kementerian Haji dan Umrah\nKota Ambon',
  penandatangan: 'Amir Machmud Latar',
  nipPenandatangan: '196910162005011002',
  tampilkanNip: false,
};

export const DEFAULT_TEMPLATES: LetterTemplate[] = [
  {
    id: 'tpl-st-bmn',
    nama: 'Surat Tugas (ST) — Format Resmi BMN',
    jenis: 'ST',
    deskripsi: 'Format baku Surat Tugas Kantor Kemenhaj Kota Ambon sesuai dokumen resmi BMN (Menimbang, Dasar, Tabel 4 Kolom Pegawai, Untuk).',
    isDefault: true,
    menimbangDefault: BMN_ST_SAMPLE.menimbang,
    dasarDefault: BMN_ST_SAMPLE.dasarTugas,
    konten: `SURAT TUGAS
Nomor : {{nomor_surat}}

Menimbang :
{{menimbang}}

Dasar :
{{dasar_tugas}}

Memberi Tugas Kepada:
{{daftar_pegawai}}

Untuk :
{{perihal}}, dilaksanakan pada {{tanggal_pelaksanaan}} pukul {{waktu_pelaksanaan}}, bertempat di {{tempat_tugas}}.

Ambon, {{tanggal_surat}}
{{jabatan}}

{{penandatangan}}
{{nip_penandatangan}}`,
    updatedAt: '2026-11-26T08:00:00.000Z',
  },
  {
    id: 'tpl-s-resmi',
    nama: 'Surat Biasa (S) — Permohonan / Dinas',
    jenis: 'S',
    deskripsi: 'Format resmi Surat Biasa keluar dengan Nomor, Lampiran, Hal, Salam Pembuka, Isi, dan Penutup (contoh: Permohonan PSP BMN).',
    isDefault: true,
    salamPembukaDefault: "Assalamu'alaikum Wr. Wb.",
    salamPenutupDefault: "Wassalamu'alaikum Wr. Wb.",
    konten: `Nomor : {{nomor_surat}}
Lampiran : Satu berkas
Hal : {{perihal}}

Yth. {{tujuan}}

Assalamu'alaikum Wr. Wb.

Berpedoman pada ketentuan peraturan perundang-undangan yang berlaku, bersama ini kami sampaikan permohonan terkait {{perihal}} pada Satker Kantor Kementerian Haji dan Umrah Kota Ambon.

Demikian permohonan ini kami sampaikan, atas perkenan dan kerja sama yang baik kami mengucapkan terima kasih.

Wassalamu'alaikum Wr. Wb.

Ambon, {{tanggal_surat}}
{{jabatan}}

{{penandatangan}}
NIP {{nip_penandatangan}}`,
    updatedAt: '2026-10-29T08:00:00.000Z',
  },
  {
    id: 'tpl-s-sptjm',
    nama: 'SPTJM — Surat Pernyataan Tanggung Jawab Mutlak',
    jenis: 'S',
    deskripsi: 'Format resmi SPTJM bermaterai Rp10.000 sesuai dokumen BMN Kemenhaj Kota Ambon.',
    isDefault: false,
    konten: `SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK
Nomor : {{nomor_surat}}

Yang bertanda tangan di bawah ini :
Nama        : {{penandatangan}}
NIP         : {{nip_penandatangan}}
Pangkat/Gol : Pembina (IV/a)
Jabatan     : {{jabatan}}

Dengan ini menyatakan bahwa {{perihal}} pada Satker Kantor Kementerian Haji dan Umrah Kota Ambon (141012100695278000KD) adalah benar dan digunakan sepenuhnya untuk penyelenggaraan tugas dan fungsi Kementerian Haji dan Umrah.

Demikian pernyataan ini kami buat dengan keadaan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.

Ambon, {{tanggal_surat}}
{{jabatan}}
[Materai Rp10.000]

{{penandatangan}}
NIP {{nip_penandatangan}}`,
    updatedAt: '2026-10-29T09:00:00.000Z',
  },
  {
    id: 'tpl-nd-internal',
    nama: 'Nota Dinas (ND) — Internal Kantor',
    jenis: 'ND',
    deskripsi: 'Komunikasi internal antar Subbagian Tata Usaha dan Seksi Bina & Pelayanan Haji dan Umrah.',
    isDefault: true,
    konten: `NOTA DINAS
Nomor : {{nomor_surat}}

Yth.      : {{tujuan}}
Dari      : {{jabatan}}
Tanggal   : {{tanggal_surat}}
Sifat     : Penting
Hal       : {{perihal}}

Dengan hormat,

Menindaklanjuti kebutuhan koordinasi internal Kantor Kementerian Haji dan Umrah Kota Ambon, bersama ini kami sampaikan hal-hal terkait {{perihal}} untuk segera ditindaklanjuti sesuai tugas dan fungsi masing-masing unit kerja.

Demikian disampaikan, atas perhatian dan pelaksanaannya diucapkan terima kasih.

{{penandatangan}}
NIP {{nip_penandatangan}}`,
    updatedAt: '2026-09-12T08:00:00.000Z',
  },
  {
    id: 'tpl-u-resmi',
    nama: 'Undangan (U) — Rapat / Kegiatan Resmi',
    jenis: 'U',
    deskripsi: 'Format surat undangan rapat koordinasi, manasik, atau sosialisasi layanan haji dan umrah.',
    isDefault: true,
    salamPembukaDefault: "Assalamu'alaikum Wr. Wb.",
    salamPenutupDefault: "Wassalamu'alaikum Wr. Wb.",
    konten: `Nomor : {{nomor_surat}}
Lampiran : -
Hal : {{perihal}}

Yth. {{tujuan}}

Assalamu'alaikum Wr. Wb.

Mengharap kehadiran Bapak/Ibu/Saudara pada kegiatan {{perihal}} yang akan dilaksanakan pada:
Hari / Tanggal : {{tanggal_pelaksanaan}}
Waktu          : {{waktu_pelaksanaan}}
Tempat         : {{tempat_tugas}}

Mengingat pentingnya acara tersebut, dimohon kehadirannya tepat waktu. Atas perhatiannya kami ucapkan terima kasih.

Wassalamu'alaikum Wr. Wb.

Ambon, {{tanggal_surat}}
{{jabatan}}

{{penandatangan}}`,
    updatedAt: '2026-08-20T08:00:00.000Z',
  },
  {
    id: 'tpl-sk-resmi',
    nama: 'Surat Keputusan (SK) — Kepala Kantor',
    jenis: 'SK',
    deskripsi: 'Format keputusan resmi Kepala Kantor Kementerian Haji dan Umrah Kota Ambon (Menimbang, Dasar, Memutuskan, Menetapkan).',
    isDefault: true,
    menimbangDefault: [
      'bahwa untuk kelancaran pelaksanaan tugas dan pelayanan ibadah haji dan umrah pada Kantor Kementerian Haji dan Umrah Kota Ambon, perlu menetapkan keputusan dimaksud;',
      'bahwa nama-nama yang tercantum dalam keputusan ini dipandang cakap dan memenuhi syarat untuk melaksanakan tugas dimaksud.',
    ],
    dasarDefault: [
      'Undang-undang Nomor 17 Tahun 2003 tentang Keuangan Negara;',
      'Peraturan Menteri Haji dan Umrah Nomor 1 Tahun 2025 tentang Organisasi dan Tata Kerja.',
    ],
    konten: `KEPUTUSAN KEPALA KANTOR KEMENTERIAN HAJI DAN UMRAH KOTA AMBON
Nomor : {{nomor_surat}}
TENTANG
{{perihal}}

Menimbang :
{{menimbang}}

Mengingat :
{{dasar_tugas}}

MEMUTUSKAN:
Menetapkan : KEPUTUSAN KEPALA KANTOR KEMENTERIAN HAJI DAN UMRAH KOTA AMBON TENTANG {{perihal}}.

Ditetapkan di Ambon
pada tanggal {{tanggal_surat}}
{{jabatan}}

{{penandatangan}}
NIP {{nip_penandatangan}}`,
    updatedAt: '2026-07-10T08:00:00.000Z',
  },
];

export const INITIAL_LETTERS: LetterRecord[] = [
  {
    id: 'ltr-2026-st-001',
    nomorSurat: 'ST-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'ST',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 1,
    tanggalSurat: '2026-01-19',
    sifat: 'Penting',
    status: 'draft_lengkap',
    perihal: 'Monitoring Kesiapan Data Estimasi Jemaah Haji Reguler Kota Ambon',
    tujuan: 'Kecamatan Sirimau dan Baguala',
    pembuat: 'Aida Nurmala Umarella',
    templateId: 'tpl-st-bmn',
    menimbang: [
      'bahwa dalam rangka akurasi data estimasi keberangkatan jemaah haji reguler Kota Ambon Tahun 2026, perlu dilaksanakan monitoring lapangan;',
      'bahwa berdasarkan pertimbangan sebagaimana dalam huruf a, perlu menetapkan surat tugas.',
    ],
    dasarTugas: [
      'Peraturan Menteri Haji dan Umrah Nomor 1 Tahun 2025 tentang Organisasi dan Tata Kerja;',
      'Program Kerja Seksi Bina dan Pelayanan Haji dan Umrah Tahun 2026.',
    ],
    pegawai: [
      {
        id: 'e-1',
        nama: 'Nurussama Pelupessy',
        nip: '198010042014112002',
        pangkatGol: 'Penata III/C',
      },
    ],
    untukKegiatan:
      'Melaksanakan monitoring dan verifikasi berkas estimasi jemaah haji reguler Kota Ambon pada hari Rabu tanggal 21 Januari 2026, bertempat di Kantor Urusan Kecamatan Sirimau dan Baguala.',
    tanggalPelaksanaan: 'Rabu, 21 Januari 2026',
    waktuPelaksanaan: '08.30 WIT s.d. Selesai',
    tempatTugas: 'Kecamatan Sirimau dan Baguala',
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: false,
    createdAt: '2026-01-19T02:10:00.000Z',
    updatedAt: '2026-01-19T02:10:00.000Z',
  },
  {
    id: 'ltr-2026-s-001',
    nomorSurat: 'S-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'S',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 10,
    tanggalSurat: '2026-10-29',
    sifat: 'Penting',
    status: 'draft_lengkap',
    perihal: 'Permohonan Keputusan PSP BMN Selain Tanah, Bangunan dan Kendaraan',
    lampiran: 'Satu berkas',
    tujuan: 'Sekretaris Jenderal Kementerian Haji dan Umrah R.I.\nc.q. Kepala Biro Keuangan dan Barang Milik Negara\ndi Jakarta',
    pembuat: 'Muh Afif Rahamyamtel',
    templateId: 'tpl-s-resmi',
    salamPembuka: "Assalamu'alaikum Wr. Wb.",
    isiSurat:
      'Berpedoman pada Peraturan Pemerintah Nomor 28 Tahun 2020 tentang Perubahan atas Peraturan Pemerintah Nomor 27 Tahun 2014 tentang Pengelolaan Barang Milik Negara/Daerah, Peraturan Menteri Keuangan Nomor 40 Tahun 2024 tentang Tata Cara Penggunaan Barang Milik Negara, dan Peraturan Menteri Haji dan Umrah Nomor 1 Tahun 2025 tentang Organisasi dan Tata Kerja, aset-aset BMN dan Barang Milik Haji (BMH) yang peruntukannya untuk penyelenggaraan ibadah haji dan umrah (141012100695278000KD) sebanyak 123 (seratus dua puluh tiga) NUP dengan nilai perolehan keseluruhan sebesar Rp275.779.872 (Dua ratus tujuh puluh lima juta tujuh ratus tujuh puluh sembilan ribu delapan ratus tujuh puluh dua rupiah) sebagaimana daftar terlampir.\n\nSelanjutnya bersama permohonan ini kami sampaikan data-data pendukung sebagai berikut:\n- Surat Permohonan Persetujuan Penetapan Status Penggunaan;\n- Surat Pernyataan Tanggung Jawab Mutlak;\n- Lampiran Daftar Barang.',
    salamPenutup: "Demikian permohonan ini kami sampaikan, atas perkenan kami mengucapkan terima kasih.\n\nWassalamu'alaikum Wr. Wb.",
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: true,
    createdAt: '2026-10-29T03:00:00.000Z',
    updatedAt: '2026-10-29T03:00:00.000Z',
  },
  {
    id: 'ltr-2026-st-002',
    nomorSurat: 'ST-002/Kk.31.01/2026',
    nomorUrut: 2,
    jenis: 'ST',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 11,
    tanggalSurat: '2026-11-26',
    sifat: 'Penting',
    status: 'draft_lengkap',
    perihal: BMN_ST_SAMPLE.perihal,
    tujuan: BMN_ST_SAMPLE.tujuan,
    pembuat: 'Aida Nurmala Umarella',
    templateId: 'tpl-st-bmn',
    menimbang: BMN_ST_SAMPLE.menimbang,
    dasarTugas: BMN_ST_SAMPLE.dasarTugas,
    pegawai: BMN_ST_SAMPLE.pegawai,
    untukKegiatan: BMN_ST_SAMPLE.untukKegiatan,
    tanggalPelaksanaan: BMN_ST_SAMPLE.tanggalPelaksanaan,
    waktuPelaksanaan: BMN_ST_SAMPLE.waktuPelaksanaan,
    tempatTugas: BMN_ST_SAMPLE.tempatTugas,
    tempatTtd: 'Ambon',
    jabatanPenandatangan: BMN_ST_SAMPLE.jabatanPenandatangan,
    penandatangan: BMN_ST_SAMPLE.penandatangan,
    nipPenandatangan: BMN_ST_SAMPLE.nipPenandatangan,
    tampilkanNip: false,
    createdAt: '2026-11-26T04:15:00.000Z',
    updatedAt: '2026-11-26T04:15:00.000Z',
  },
  {
    id: 'ltr-2026-u-001',
    nomorSurat: 'U-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'U',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 5,
    tanggalSurat: '2026-05-11',
    sifat: 'Segera',
    status: 'draft_lengkap',
    perihal: 'Undangan Rapat Koordinasi Persiapan Manasik Haji Kota Ambon',
    tujuan: 'Seluruh Kepala Seksi, Staf, dan Pengurus KBIHU Kota Ambon\ndi Ambon',
    lampiran: 'Satu lembar jadwal',
    pembuat: 'Nurussama Pelupessy',
    templateId: 'tpl-u-resmi',
    hariTanggalAcara: 'Kamis, 14 Mei 2026',
    waktuAcara: '09.00 WIT s.d. 12.00 WIT',
    tempatAcara: 'Aula Kantor Kementerian Haji dan Umrah Kota Ambon',
    acara: 'Rapat Koordinasi Persiapan Manasik Haji Tingkat Kota Ambon Tahun 1447 H / 2026 M',
    salamPembuka: "Assalamu'alaikum Wr. Wb.",
    isiSurat:
      'Dalam rangka memantapkan jadwal pelaksanaan bimbingan manasik haji tingkat Kota Ambon, kami mengundang Bapak/Ibu untuk menghadiri rapat koordinasi yang dimaksud.',
    salamPenutup: "Mengingat pentingnya kegiatan ini, diharapkan hadir tepat pada waktunya.\n\nWassalamu'alaikum Wr. Wb.",
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: true,
    createdAt: '2026-05-11T01:40:00.000Z',
    updatedAt: '2026-05-11T01:40:00.000Z',
  },
  {
    id: 'ltr-2026-nd-001',
    nomorSurat: 'ND-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'ND',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 3,
    tanggalSurat: '2026-03-04',
    sifat: 'Biasa',
    status: 'draft_lengkap',
    perihal: 'Penyampaian Rekapitulasi Arsip Digital Triwulan I Tahun 2026',
    tujuan: 'Kepala Subbagian Tata Usaha',
    pembuat: 'Muh Afif Rahamyamtel',
    templateId: 'tpl-nd-internal',
    isiSurat:
      'Sehubungan dengan penertiban kearsipan dinamis pada Kantor Kementerian Haji dan Umrah Kota Ambon, bersama ini disampaikan rekapitulasi arsip surat masuk dan surat keluar periode Triwulan I Tahun 2026 untuk dilakukan verifikasi dan penandatanganan.',
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Arsiparis Ahli Pertama',
    penandatangan: 'Muh Afif Rahamyamtel',
    nipPenandatangan: '199811092023211003',
    tampilkanNip: true,
    createdAt: '2026-03-04T06:20:00.000Z',
    updatedAt: '2026-03-04T06:20:00.000Z',
  },
  {
    id: 'ltr-2026-sk-001',
    nomorSurat: 'SK-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'SK',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 2,
    tanggalSurat: '2026-02-02',
    sifat: 'Penting',
    status: 'draft_lengkap',
    perihal: 'Pembentukan Tim Pengelola Arsip dan Penomoran Surat SiSurat Tahun 2026',
    tentang: 'Pembentukan Tim Pengelola Arsip dan Penomoran Surat Kantor Kementerian Haji dan Umrah Kota Ambon Tahun 2026',
    tujuan: 'Internal Kantor Kemenhaj Kota Ambon',
    pembuat: 'Aida Nurmala Umarella',
    templateId: 'tpl-sk-resmi',
    menimbang: [
      'bahwa guna meningkatkan tertib administrasi persuratan dan pengarsipan digital, dipandang perlu membentuk Tim Pengelola Arsip Tahun 2026;',
      'bahwa pegawai yang ditetapkan dipandang cakap untuk melaksanakan tugas tersebut.',
    ],
    dasarTugas: [
      'Undang-undang Nomor 43 Tahun 2009 tentang Kearsipan;',
      'Peraturan Menteri Haji dan Umrah Nomor 1 Tahun 2025 tentang Organisasi dan Tata Kerja.',
    ],
    memutuskanMenetapkan:
      'KESATU: Membentuk Tim Pengelola Arsip dan Penomoran Surat Kantor Kementerian Haji dan Umrah Kota Ambon Tahun 2026.\nKEDUA: Keputusan ini mulai berlaku sejak tanggal ditetapkan.',
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: true,
    createdAt: '2026-02-02T01:15:00.000Z',
    updatedAt: '2026-02-02T01:15:00.000Z',
  },
  {
    id: 'ltr-2026-st-003',
    nomorSurat: 'ST-003/Kk.31.01/2026',
    nomorUrut: 3,
    jenis: 'ST',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 12,
    tanggalSurat: '2026-12-08',
    sifat: 'Biasa',
    status: 'nomor_saja',
    perihal: 'Reservasi ST Evaluasi Layanan Haji Akhir Tahun',
    tujuan: '',
    pembuat: 'Nurussama Pelupessy',
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: false,
    createdAt: '2026-12-08T03:00:00.000Z',
    updatedAt: '2026-12-08T03:00:00.000Z',
  },
  {
    id: 'ltr-2026-sm-001',
    nomorSurat: 'SM-001/Kk.31.01/2026',
    nomorUrut: 1,
    jenis: 'SM',
    kodeSatker: 'Kk.31.01',
    tahun: 2026,
    bulan: 11,
    tanggalSurat: '2026-11-20',
    sifat: 'Segera',
    status: 'tercatat',
    perihal: 'Undangan Kegiatan Penguatan Tata Kelola dan Optimalisasi Pengelolaan BMN',
    tujuan: 'Kepala Kantor Kementerian Haji dan Umrah Kota Ambon',
    pembuat: 'Muh Afif Rahamyamtel',
    nomorSuratAsal: 'UND-1077/KW.31.SJ/2026',
    pengirim: 'Kantor Kementerian Haji dan Umrah Provinsi Maluku',
    tanggalTerima: '2026-11-21',
    ringkasanIsi:
      'Undangan peserta dari Satker Kota Ambon untuk mengikuti Kegiatan Penguatan Tata Kelola dan Optimalisasi Pengelolaan Barang Milik Negara pada tanggal 29–30 November 2026 di Asrama Haji Kelas II Ambon.',
    disposisiKepada: ['Subbagian Tata Usaha', 'Sarpras dan Administrasi'],
    isiDisposisi: 'Harap ditindaklanjuti dengan penerbitan Surat Tugas untuk 3 orang pegawai pengelola BMN dan arsip.',
    catatanDisposisi: 'Koordinasikan dokumen PSP BMN yang akan dibawa.',
    tanggalDisposisi: '2026-11-22',
    tempatTtd: 'Ambon',
    jabatanPenandatangan: 'Kepala Kantor Kementerian Haji dan Umrah\nKota Ambon',
    penandatangan: 'Amir Machmud Latar',
    nipPenandatangan: '196910162005011002',
    tampilkanNip: true,
    createdAt: '2026-11-21T02:30:00.000Z',
    updatedAt: '2026-11-22T01:00:00.000Z',
  },
];

export const INITIAL_COUNTERS: CounterRecord[] = [
  { key: 'ST-2026', tahun: 2026, jenis: 'ST', lastNumber: 3, updatedAt: '2026-12-08T03:00:00.000Z' },
  { key: 'S-2026', tahun: 2026, jenis: 'S', lastNumber: 1, updatedAt: '2026-10-29T03:00:00.000Z' },
  { key: 'ND-2026', tahun: 2026, jenis: 'ND', lastNumber: 1, updatedAt: '2026-03-04T06:20:00.000Z' },
  { key: 'U-2026', tahun: 2026, jenis: 'U', lastNumber: 1, updatedAt: '2026-05-11T01:40:00.000Z' },
  { key: 'SK-2026', tahun: 2026, jenis: 'SK', lastNumber: 1, updatedAt: '2026-02-02T01:15:00.000Z' },
  { key: 'SM-2026', tahun: 2026, jenis: 'SM', lastNumber: 1, updatedAt: '2026-11-21T02:30:00.000Z' },
];
