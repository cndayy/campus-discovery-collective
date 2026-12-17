export type Category = "seminar" | "workshop" | "lomba" | "organisasi" | "kegiatan";
export type EventMode = "Offline" | "Online" | "Hybrid";
export type Role = "admin" | "mahasiswa";

export interface CampusEvent {
  id: string;
  title: string;
  category: Category;
  organizer: string;
  /** Tanggal dalam format YYYY-MM-DD */
  date: string;
  time: string;
  location: string;
  mode: EventMode;
  description: string;
  tags: string[];
  quota: number;
  /** Jumlah pendaftar contoh di luar akun demo */
  baseRegistered: number;
  fee: string;
  featured: boolean;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  prodi: string;
  angkatan: string;
  interests: string[];
}

export interface Registration {
  userId: string;
  eventId: string;
}

export const INTERESTS = [
  "Teknologi",
  "Bisnis",
  "Desain",
  "Seni & Musik",
  "Olahraga",
  "Sains",
  "Sosial",
  "Kepemimpinan",
  "Bahasa",
  "Kewirausahaan",
  "Lingkungan",
  "Media",
] as const;

export const SEED_USERS: AppUser[] = [
  {
    id: "u-admin",
    name: "Rina Kartika",
    email: "admin@eventmatch.id",
    password: "admin123",
    role: "admin",
    prodi: "Biro Kemahasiswaan",
    angkatan: "Staf",
    interests: [],
  },
  {
    id: "u-cindy",
    name: "Cindy Patikasari",
    email: "cindy@kampus.ac.id",
    password: "mahasiswa123",
    role: "mahasiswa",
    prodi: "Sistem Informasi",
    angkatan: "2024",
    interests: ["Teknologi", "Desain", "Kewirausahaan"],
  },
  {
    id: "u-bagas",
    name: "Bagas Pratama",
    email: "bagas@kampus.ac.id",
    password: "mahasiswa123",
    role: "mahasiswa",
    prodi: "Manajemen",
    angkatan: "2023",
    interests: ["Bisnis", "Kepemimpinan", "Olahraga"],
  },
  {
    id: "u-salsa",
    name: "Salsabila Putri",
    email: "salsa@kampus.ac.id",
    password: "mahasiswa123",
    role: "mahasiswa",
    prodi: "Ilmu Komunikasi",
    angkatan: "2025",
    interests: ["Media", "Seni & Musik", "Sosial"],
  },
  {
    id: "u-dimas",
    name: "Dimas Nugroho",
    email: "dimas@kampus.ac.id",
    password: "mahasiswa123",
    role: "mahasiswa",
    prodi: "Teknik Lingkungan",
    angkatan: "2022",
    interests: ["Lingkungan", "Sains", "Sosial"],
  },
];

export const SEED_EVENTS: CampusEvent[] = [
  {
    id: "evt-ai-karier",
    title: "Seminar Nasional: Karier di Era Kecerdasan Buatan",
    category: "seminar",
    organizer: "Himpunan Mahasiswa Informatika Unhas",
    date: "2027-01-16",
    time: "09.00 – 12.00 WITA",
    location: "Baruga A.P. Pettarani, Universitas Hasanuddin, Tamalanrea",
    mode: "Hybrid",
    description:
      "Tiga praktisi industri berbagi cerita tentang peran baru yang muncul karena AI, keterampilan yang paling dicari perekrut di Makassar dan Indonesia Timur, serta cara mahasiswa mulai membangun portofolio sejak semester awal. Tersedia sesi tanya jawab dan e-sertifikat.",
    tags: ["Teknologi", "Sains", "Bisnis"],
    quota: 300,
    baseRegistered: 214,
    fee: "Gratis",
    featured: true,
  },
  {
    id: "evt-uiux-figma",
    title: "Workshop UI/UX: Dari Wireframe ke Prototipe di Figma",
    category: "workshop",
    organizer: "Komunitas Desain Digital Makassar",
    date: "2027-01-23",
    time: "13.00 – 17.00 WITA",
    location: "Menara Pinisi UNM Lantai 4, Jl. A.P. Pettarani",
    mode: "Offline",
    description:
      "Belajar langsung merancang aplikasi mobile: riset singkat, alur pengguna, wireframe, sampai prototipe interaktif. Peserta membawa laptop sendiri. Cocok untuk pemula yang belum pernah memakai Figma.",
    tags: ["Desain", "Teknologi"],
    quota: 40,
    baseRegistered: 33,
    fee: "Rp25.000",
    featured: true,
  },
  {
    id: "evt-bizplan",
    title: "Lomba Business Plan Mahasiswa Se-Sulawesi Selatan 2027",
    category: "lomba",
    organizer: "BEM Fakultas Ekonomi dan Bisnis Unhas",
    date: "2027-02-06",
    time: "08.00 – 16.00 WITA",
    location: "Aula Prof. Syukur Abdullah, Kampus Unhas Tamalanrea",
    mode: "Offline",
    description:
      "Kompetisi rencana bisnis untuk tim beranggotakan 2–3 orang dari kampus se-Sulawesi Selatan. Sepuluh tim terbaik mempresentasikan idenya di depan juri dari kalangan pengusaha Makassar. Total hadiah Rp15 juta ditambah pendampingan inkubator kampus.",
    tags: ["Bisnis", "Kewirausahaan", "Kepemimpinan"],
    quota: 60,
    baseRegistered: 41,
    fee: "Rp75.000 per tim",
    featured: true,
  },
  {
    id: "evt-oprec-bem",
    title: "Open Recruitment Pengurus BEM Universitas",
    category: "organisasi",
    organizer: "BEM Universitas Negeri Makassar",
    date: "2027-01-11",
    time: "10.00 – 15.00 WITA",
    location: "Sekretariat BEM, Kampus UNM Gunung Sari",
    mode: "Offline",
    description:
      "BEM membuka pendaftaran pengurus baru untuk sembilan kementerian, mulai dari advokasi hingga media kreatif. Seleksi terdiri dari berkas, wawancara, dan diskusi kelompok.",
    tags: ["Kepemimpinan", "Sosial"],
    quota: 120,
    baseRegistered: 87,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-hackathon",
    title: "Hackathon Makassar 24 Jam: Solusi untuk Kota Daeng",
    category: "lomba",
    organizer: "Komunitas Developer Kampus Makassar",
    date: "2027-02-20",
    time: "08.00 WITA – selesai",
    location: "Perpustakaan Pusat Universitas Hasanuddin",
    mode: "Offline",
    description:
      "Bangun prototipe aplikasi dalam 24 jam untuk masalah kemacetan, sampah, atau layanan publik di Makassar. Mentor dari industri mendampingi tiap tim. Makan dan camilan disediakan.",
    tags: ["Teknologi", "Desain", "Lingkungan"],
    quota: 80,
    baseRegistered: 80,
    fee: "Gratis",
    featured: true,
  },
  {
    id: "evt-public-speaking",
    title: "Kelas Public Speaking untuk Presentasi Sidang",
    category: "workshop",
    organizer: "UKM English Debating Society UIN Alauddin",
    date: "2027-01-30",
    time: "09.00 – 12.00 WITA",
    location: "Auditorium UIN Alauddin, Kampus II Samata",
    mode: "Offline",
    description:
      "Latihan menyusun pembuka yang kuat, mengatur napas, dan menjawab pertanyaan penguji dengan tenang. Setiap peserta mendapat kesempatan tampil dan menerima masukan.",
    tags: ["Bahasa", "Kepemimpinan", "Media"],
    quota: 35,
    baseRegistered: 19,
    fee: "Rp15.000",
    featured: false,
  },
  {
    id: "evt-bersih-pantai",
    title: "Aksi Bersih Pantai Losari dan Tanam Mangrove Lantebung",
    category: "kegiatan",
    organizer: "Mapala Kampus Hijau Makassar",
    date: "2027-02-13",
    time: "06.30 – 11.00 WITA",
    location: "Titik kumpul: Anjungan Pantai Losari",
    mode: "Offline",
    description:
      "Kegiatan relawan membersihkan kawasan Pantai Losari, lalu menanam 500 bibit mangrove bersama warga di kawasan mangrove Lantebung. Transportasi, sarung tangan, dan sarapan disediakan panitia.",
    tags: ["Lingkungan", "Sosial"],
    quota: 100,
    baseRegistered: 56,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-futsal",
    title: "Liga Futsal Antar Kampus Makassar",
    category: "lomba",
    organizer: "Forum UKM Olahraga Makassar",
    date: "2027-03-06",
    time: "15.00 – 21.00 WITA",
    location: "GOR Sudiang, Biringkanaya",
    mode: "Offline",
    description:
      "Turnamen futsal tahunan dengan sistem grup dan gugur. Setiap kampus boleh mengirim dua tim. Juara membawa pulang piala bergilir.",
    tags: ["Olahraga", "Kepemimpinan"],
    quota: 160,
    baseRegistered: 112,
    fee: "Rp100.000 per tim",
    featured: false,
  },
  {
    id: "evt-paduan-suara",
    title: "Audisi Anggota Baru Paduan Suara Mahasiswa",
    category: "organisasi",
    organizer: "Paduan Suara Mahasiswa Unhas",
    date: "2027-01-19",
    time: "16.00 – 19.00 WITA",
    location: "Gedung Pusat Kegiatan Mahasiswa Unhas",
    mode: "Offline",
    description:
      "Audisi terbuka untuk semua jenis suara. Peserta menyanyikan satu lagu bebas dan satu lagu daerah Sulawesi Selatan. Tidak perlu pengalaman paduan suara sebelumnya.",
    tags: ["Seni & Musik"],
    quota: 50,
    baseRegistered: 22,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-konten-kreator",
    title: "Workshop Konten Kreator: Video Pendek yang Ditonton Sampai Habis",
    category: "workshop",
    organizer: "UKM Jurnalistik dan Penyiaran UMI",
    date: "2027-02-10",
    time: "13.00 – 16.00 WITA",
    location: "Kampus II UMI, Jl. Urip Sumoharjo",
    mode: "Hybrid",
    description:
      "Mulai dari menemukan ide, menulis naskah 30 detik, merekam dengan ponsel, hingga menyunting. Peserta pulang dengan satu video tentang sudut kota Makassar yang siap diunggah.",
    tags: ["Media", "Desain", "Seni & Musik"],
    quota: 45,
    baseRegistered: 30,
    fee: "Rp20.000",
    featured: false,
  },
  {
    id: "evt-beasiswa",
    title: "Seminar Beasiswa Luar Negeri: Cerita Para Penerima",
    category: "seminar",
    organizer: "Forum Alumni Beasiswa Sulawesi Selatan",
    date: "2027-01-27",
    time: "19.00 – 21.00 WITA",
    location: "Zoom Meeting",
    mode: "Online",
    description:
      "Alumni penerima beasiswa asal Makassar membahas cara memilih kampus tujuan, menulis esai motivasi, dan menyiapkan tes bahasa. Rekaman dibagikan kepada peserta terdaftar.",
    tags: ["Bahasa", "Sains", "Kepemimpinan"],
    quota: 500,
    baseRegistered: 268,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-startup-talk",
    title: "Startup Talk: Membangun Usaha dari Kamar Kos",
    category: "seminar",
    organizer: "Inkubator Bisnis Mahasiswa Makassar",
    date: "2027-02-17",
    time: "15.30 – 17.30 WITA",
    location: "Celebes Convention Center, Tanjung Bunga",
    mode: "Offline",
    description:
      "Dua pendiri usaha rintisan asal Makassar yang memulai saat masih kuliah bercerita soal modal pertama, mencari pelanggan awal, dan membagi waktu dengan tugas kuliah.",
    tags: ["Kewirausahaan", "Bisnis", "Teknologi"],
    quota: 150,
    baseRegistered: 64,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-kampus-mengajar",
    title: "Relawan Mengajar Anak Pesisir Makassar",
    category: "kegiatan",
    organizer: "Komunitas Mahasiswa Peduli Pendidikan",
    date: "2027-03-01",
    time: "08.00 – 12.00 WITA",
    location: "SD mitra di Kecamatan Tallo dan Ujung Tanah",
    mode: "Offline",
    description:
      "Program mengajar literasi dan numerasi untuk siswa sekolah dasar di kawasan pesisir selama enam pekan, setiap Sabtu pagi. Relawan mendapat pelatihan dan sertifikat pengabdian.",
    tags: ["Sosial", "Kepemimpinan", "Bahasa"],
    quota: 70,
    baseRegistered: 38,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-robotik",
    title: "Open House UKM Robotika",
    category: "organisasi",
    organizer: "UKM Robotika Fakultas Teknik Unhas",
    date: "2027-01-14",
    time: "13.00 – 16.00 WITA",
    location: "Kampus Teknik Unhas, Gowa",
    mode: "Offline",
    description:
      "Lihat demo robot line follower dan drone rakitan anggota, lalu coba merakit sendiri. Pendaftaran anggota baru dibuka di tempat.",
    tags: ["Teknologi", "Sains"],
    quota: 60,
    baseRegistered: 27,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-festival-seni",
    title: "Festival Seni Mahasiswa: Panggung Terbuka di Fort Rotterdam",
    category: "kegiatan",
    organizer: "Dewan Kesenian Mahasiswa Makassar",
    date: "2027-03-13",
    time: "16.00 – 22.00 WITA",
    location: "Benteng Fort Rotterdam, Jl. Ujung Pandang",
    mode: "Offline",
    description:
      "Satu malam penuh musik akustik, teater, tari Pakarena dan Paduppa, serta pameran karya mahasiswa. Pendaftaran di sini untuk pengisi acara dan relawan panitia.",
    tags: ["Seni & Musik", "Media", "Sosial"],
    quota: 200,
    baseRegistered: 93,
    fee: "Gratis",
    featured: false,
  },
  {
    id: "evt-data-sains",
    title: "Workshop Analisis Data dengan Python untuk Skripsi",
    category: "workshop",
    organizer: "Himpunan Mahasiswa Statistika UNM",
    date: "2026-12-05",
    time: "09.00 – 15.00 WITA",
    location: "Lab Komputer FMIPA UNM, Kampus Parangtambung",
    mode: "Offline",
    description:
      "Membersihkan data survei, membuat visualisasi, dan menjalankan uji statistik dasar dengan Python. Acara ini sudah berlangsung dan materinya tersedia untuk peserta.",
    tags: ["Sains", "Teknologi"],
    quota: 40,
    baseRegistered: 40,
    fee: "Rp30.000",
    featured: false,
  },
];

export const SEED_REGISTRATIONS: Registration[] = [
  { userId: "u-cindy", eventId: "evt-uiux-figma" },
  { userId: "u-cindy", eventId: "evt-startup-talk" },
  { userId: "u-bagas", eventId: "evt-bizplan" },
  { userId: "u-bagas", eventId: "evt-futsal" },
  { userId: "u-salsa", eventId: "evt-konten-kreator" },
  { userId: "u-salsa", eventId: "evt-festival-seni" },
  { userId: "u-dimas", eventId: "evt-bersih-pantai" },
];

export const SEED_SAVED: Registration[] = [
  { userId: "u-cindy", eventId: "evt-ai-karier" },
  { userId: "u-cindy", eventId: "evt-hackathon" },
];
