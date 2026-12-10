# Website Resmi & Portal Akademik Terpadu — SMA Nusantara Bangsa

Aplikasi web terpadu untuk **Website Profil Sekolah, PPDB Online, dan Sistem Informasi Akademik (SIAKAD)** SMA Nusantara Bangsa. Dibuat sebagai proyek mata kuliah **Pemrograman II — Kelompok II**.

- **Link Demo (Vercel):** [https://tugas-pemro-five.vercel.app](https://tugas-pemro-five.vercel.app)
- **Repository GitHub:** [https://github.com/kapoiii/TugasPemro](https://github.com/kapoiii/TugasPemro)

---

## Teknologi yang Digunakan

| Kategori | Teknologi |
| --- | --- |
| **Framework** | Next.js `16.4.6` (App Router + Turbopack) |
| **UI Library** | React `19.3.0`, TypeScript, Lucide React |
| **Styling** | Tailwind CSS v4 (mendukung **Light & Dark Mode**, responsif Mobile & Desktop) |
| **Backend & API** | Next.js Route Handlers (`/api/*`) |
| **Database & ORM** | Prisma ORM `6.4.0`, PostgreSQL / Supabase, dan Persistent JSON Store (`src/data/school-store.json`) |
| **Keamanan & Auth** | JWT (`jose`), HTTP-Only Cookies, `bcryptjs`, serta Middleware/Proxy RBAC (`src/proxy.ts`) |
| **Deployment** | Vercel |

---

## Fitur Utama

### 1. Website Publik & PPDB Online
- **Beranda** (`/`) dengan tampilan modern, statistik sekolah, pengumuman, berita terbaru, dan sambutan kepala sekolah.
- **Profil & Guru** (`/profil`, `/guru`) berisi sejarah, visi misi, fasilitas, dan daftar dewan guru/staf.
- **Informasi Sekolah**: Akademik (`/akademik`), Kesiswaan & Ekstrakurikuler (`/kesiswaan`), Berita (`/berita`), Pengumuman (`/pengumuman`), Galeri (`/galeri`), Agenda (`/agenda`), Unduhan (`/unduhan`), dan Kontak (`/kontak`).
- **PPDB Online** (`/ppdb`, `/ppdb/daftar`) untuk pendaftaran calon peserta didik baru secara daring.

### 2. Portal Siswa (`/dashboard/siswa`)
- **Log Riwayat Kehadiran per Pertemuan** yang tersinkronisasi secara langsung (*live polling*) saat guru melakukan presensi.
- **Jadwal Mata Pelajaran** sesuai kelas dan jurusan (**MIPA** & **IPS**).
- **Pekerjaan Rumah (PR)** lengkap dengan upload foto jawaban dari galeri HP maupun file manager laptop dan pembaruan status otomatis.
- **Hasil Raport Digital** (terkunci/terbuka mengikuti jadwal pembagian raport dari admin/guru).

### 3. Portal Guru (`/dashboard/guru`)
- **Ringkasan Mengajar**: jadwal hari ini, statistik kelas, dan pengingat penilaian.
- **Direktori Kelas & Siswa**: pencarian NISN/NIS/nama, filter kelas, **Filter Alfabet Nama (`[A-L]`, `[M-Z]`, `[Bukan F-K]`)**, dan **Filter Dua Atribut (Logika AND)**.
- **Presensi Siswa** per pertemuan yang langsung terhubung ke akun siswa.
- **Input & Rekap Nilai** dengan bobot dinamis (Tugas, UH, UTS, UAS) serta ekspor laporan.
- **Manajemen PR, Materi Belajar, dan Raport Digital**.

### 4. Portal Admin (`/dashboard/admin`)
- **Ringkasan Sistem** & statistik pengguna/akademik/PPDB.
- **Manajemen Akun** (terbitkan & kelola akun Admin, Guru, Tendik, dan Siswa) lengkap dengan filter alfabet & filter dua atribut.
- **Master Akademik & Jadwal** (kelas, mata pelajaran, dan jadwal pelajaran).
- **Editor Dashboard Siswa** & **CMS Konten/Foto Website** (`/api/content`).
- **Audit Log** untuk memantau aktivitas sistem.

### 5. Laporan Peserta Didik & Tendik Usia 10–20 Tahun (`/laporan/usia`)
- Rekapitulasi resmi peserta didik dan tenaga kependidikan (Tendik) berusia **10–20 tahun**.
- Dilengkapi kartu statistik ringkasan, filter kategori (Semua / Peserta Didik / Tendik), filter alfabet (`[A-L]`, `[M-Z]`, `[Bukan F-K]`), filter dua atribut (Logika AND), **Cetak Laporan Resmi ber-kop surat (Print/PDF)**, dan **Unduh CSV (.xlsx)**.

---

## Tutorial Cara Membuka & Menjalankan Project di Localhost

### Prasyarat
Pastikan perangkat Anda sudah terpasang:
1. **Node.js** versi **20 atau lebih baru** (sudah termasuk `npm`) — cek dengan `node -v`.
2. **Git** — cek dengan `git --version`.

### Langkah 1 — Clone Repository
Buka Terminal / Command Prompt / PowerShell, lalu jalankan:
```bash
git clone https://github.com/kapoiii/TugasPemro.git
cd TugasPemro
```
*(Jika folder proyek berada di dalam subfolder `sekolah`, pastikan Anda masuk ke folder tempat `package.json` berada).*

### Langkah 2 — Install Dependencies
```bash
npm install
```
> Perintah ini juga otomatis menjalankan `prisma generate` melalui script `postinstall`.

### Langkah 3 — Siapkan Environment Variables (`.env`)
Salin file `.env.example` menjadi `.env`:
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env
  ```
> **Catatan:** Untuk menjalankan di localhost dengan data bawaan, Anda tidak wajib mengisi database eksternal karena aplikasi sudah memiliki fallback store lokal di `src/data/school-store.json`.

### Langkah 4 — Jalankan Server Development
```bash
npm run dev
```
Setelah muncul pesan `Ready`, buka browser dan kunjungi:
- **Website Utama:** `http://localhost:3000`
- **Halaman Login Portal:** `http://localhost:3000/login`
- **Laporan Usia 10–20:** `http://localhost:3000/laporan/usia`

### (Opsional) Menjalankan Mode Production di Localhost
Jika ingin menguji hasil build produksi:
```bash
npm run build
npm run start
```
Lalu buka `http://localhost:3000`.

---

## Akun Demo untuk Uji Coba

Pada halaman `/login`, tersedia tombol **Akun Demo (Auto-Fill)** atau Anda dapat masuk secara manual dengan kredensial berikut:

| Role | Tab Login | Username | Password | Dashboard Tujuan |
| --- | --- | --- | --- | --- |
| **Admin** | Admin | `admin` | `admin123` | `/dashboard/admin` |
| **Guru** | Guru | `guru1` | `guru123` | `/dashboard/guru` |
| **Siswa** | Siswa | `siswa1` | `siswa123` | `/dashboard/siswa` |

---

## Struktur Folder Utama

```text
├── prisma/                  # Skema database Prisma (schema.prisma) & seeder
├── public/images/           # Aset gambar lokal (termasuk foto gedung sekolah)
└── src/
    ├── app/
    │   ├── api/             # REST API Routes (auth, absensi, nilai, pr, raport, laporan, dll.)
    │   ├── dashboard/       # Halaman Portal Admin, Guru, dan Siswa
    │   ├── laporan/         # Halaman Laporan Peserta Didik & Tendik Usia 10-20
    │   ├── login/           # Halaman Login RBAC 3 Peran
    │   └── ...              # Halaman publik (beranda, profil, akademik, ppdb, berita, dll.)
    ├── components/          # Komponen UI (Header, ThemeToggle, LaporanUsiaTable, dll.)
    ├── data/                # Store lokal (school-store.json & site-content.json)
    ├── lib/                 # Utilitas (auth.ts, schoolStore.ts, supabaseDb.ts, filterAndReportUtils.ts)
    └── proxy.ts             # Middleware/Proxy proteksi rute & RBAC
```

---

## Daftar Perintah Penting

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server development di `http://localhost:3000` |
| `npm run lint` | Memeriksa kualitas kode & aturan ESLint |
| `npm run build` | Membangun aplikasi untuk mode produksi |
| `npm run start` | Menjalankan hasil build produksi |
