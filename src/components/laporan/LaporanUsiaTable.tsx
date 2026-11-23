'use client'

import React, { useState, useMemo, useEffect } from 'react'
import {
  Printer,
  Download,
  Filter,
  Users,
  GraduationCap,
  Briefcase,
  Calendar,
  CheckCircle2,
  Sparkles,
  Search,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import {
  AlphabetFilterMode,
  DualAttributeFilter,
  matchesAlphabetFilter,
  matchesTwoAttributes,
  calculateAge,
  formatTanggalIndo,
} from '@/lib/filterAndReportUtils'

export interface ReportItem {
  id: string
  namaLengkap: string
  kategori: string // 'Peserta Didik' | 'Tenaga Kependidikan (Tendik)' | 'Pendidik / Guru'
  role: 'SISWA' | 'GURU'
  isTendik?: boolean
  nomorInduk: string // NISN atau NIP
  nis?: string
  nisn?: string
  kelasAtauJabatan: string
  namaKelas?: string
  tingkat?: string
  jenisKelamin: 'L' | 'P'
  tempatLahir?: string
  tanggalLahir?: string
  usia: number
  status: string
  alamat?: string
  noHp?: string
  email?: string
}

interface LaporanUsiaTableProps {
  initialData?: ReportItem[]
  title?: string
  subtitle?: string
  showHeaderActions?: boolean
}

export default function LaporanUsiaTable({
  initialData,
  title = 'Laporan Peserta Didik & Tenaga Kependidikan (Tendik) Berusia 10 - 20 Tahun',
  subtitle = 'Rekapitulasi data resmi peserta didik dan tenaga kependidikan aktif SMA Nusantara Bangsa rentang usia 10 s.d 20 tahun',
  showHeaderActions = true,
}: LaporanUsiaTableProps) {
  const [data, setData] = useState<ReportItem[]>(initialData || [])
  const [loading, setLoading] = useState(!initialData)
  const [search, setSearch] = useState('')
  const [alphabetMode, setAlphabetMode] = useState<AlphabetFilterMode>('ALL')
  const [kategoriFilter, setKategoriFilter] = useState<'ALL' | 'SISWA' | 'TENDIK'>('ALL')
  const [printDateStr, setPrintDateStr] = useState<string>('')

  useEffect(() => {
    try {
      setPrintDateStr(new Date().toLocaleDateString('id-ID', { dateStyle: 'full' }))
    } catch {
      setPrintDateStr('24 November 2026')
    }
  }, [])

  // Dua Atribut Filter State (Kedua Atribut Harus Terpenuhi)
  const [dualFilter, setDualFilter] = useState<DualAttributeFilter>({
    enabled: false,
    attr1: 'jurusan', // 'jurusan' | 'tingkat' | 'role'
    val1: 'ALL',
    attr2: 'gender',  // 'gender' | 'ageRange'
    val2: 'ALL',
  })

  // Load data from API if not provided via props
  useEffect(() => {
    if (!initialData) {
      setLoading(true)
      fetch('/api/laporan/usia-10-20')
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success && Array.isArray(resData.data)) {
            setData(resData.data)
          }
        })
        .catch((err) => console.error('Gagal mengambil data laporan:', err))
        .finally(() => setLoading(false))
    }
  }, [initialData])

  // Filtered dataset
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // 1. Kategori (Semua / Hanya Siswa / Hanya Tendik)
      if (kategoriFilter === 'SISWA' && item.role !== 'SISWA') return false
      if (kategoriFilter === 'TENDIK' && item.role !== 'GURU') return false

      // 2. Filter Alfabet Nama: [A-L], [M-Z], [Bukan F-K]
      if (!matchesAlphabetFilter(item.namaLengkap, alphabetMode)) return false

      // 3. Filter Dua Atribut (Keduanya Harus Terpenuhi / Logika AND)
      if (dualFilter.enabled && !matchesTwoAttributes(item, dualFilter)) return false

      // 4. Pencarian teks
      if (search) {
        const s = search.toLowerCase()
        const match =
          item.namaLengkap.toLowerCase().includes(s) ||
          item.nomorInduk.toLowerCase().includes(s) ||
          item.kelasAtauJabatan.toLowerCase().includes(s)
        if (!match) return false
      }

      return true
    })
  }, [data, kategoriFilter, alphabetMode, dualFilter, search])

  // Statistik Ringkasan
  const stats = useMemo(() => {
    const total = filteredData.length
    const siswa = filteredData.filter((d) => d.role === 'SISWA').length
    const tendik = filteredData.filter((d) => d.role === 'GURU').length
    const laki = filteredData.filter((d) => d.jenisKelamin === 'L').length
    const perempuan = filteredData.filter((d) => d.jenisKelamin === 'P').length
    const rataUsia =
      total > 0
        ? (filteredData.reduce((acc, curr) => acc + (curr.usia || 0), 0) / total).toFixed(1)
        : '0'

    return { total, siswa, tendik, laki, perempuan, rataUsia }
  }, [filteredData])

  // Cetak Laporan (Window Print)
  const handlePrint = () => {
    window.print()
  }

  // Ekspor CSV
  const handleExportCSV = () => {
    const headers = [
      'No',
      'Nama Lengkap',
      'Kategori',
      'Peran/Role',
      'Nomor Induk (NISN/NIP)',
      'Kelas / Bidang Tugas',
      'Jenis Kelamin',
      'Tempat Lahir',
      'Tanggal Lahir',
      'Usia (Tahun)',
      'Status',
    ]

    const rows = filteredData.map((d, idx) => [
      idx + 1,
      `"${d.namaLengkap.replace(/"/g, '""')}"`,
      `"${d.kategori}"`,
      `"${d.role}"`,
      `"${d.nomorInduk}"`,
      `"${d.kelasAtauJabatan.replace(/"/g, '""')}"`,
      `"${d.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}"`,
      `"${d.tempatLahir || '-'}"`,
      `"${d.tanggalLahir || '-'}"`,
      d.usia,
      `"${d.status}"`,
    ])

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute(
      'download',
      `Laporan_PesertaDidik_Tendik_Usia_10-20_${new Date().toISOString().slice(0, 10)}.csv`
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Reset Filters
  const handleResetFilters = () => {
    setSearch('')
    setAlphabetMode('ALL')
    setKategoriFilter('ALL')
    setDualFilter({
      enabled: false,
      attr1: 'jurusan',
      val1: 'ALL',
      attr2: 'gender',
      val2: 'ALL',
    })
  }

  return (
    <div className="space-y-6">
      {/* KOP SURAT RESMI (HANYA MUNCUL DI PRINT ATAU HEADER FORMAL) */}
      <div className="hidden print:block mb-6 pb-4 border-b-4 border-double border-slate-900 text-center">
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className="w-16 h-16 rounded-full border-2 border-slate-900 flex items-center justify-center font-bold text-xl">
            NB
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Pemerintah Daerah Provinsi DKI Jakarta • Dinas Pendidikan
            </h3>
            <h1 className="text-2xl font-black uppercase text-slate-950 tracking-wide">
              SMA Nusantara Bangsa
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Jl. Merdeka No. 123, Jakarta Selatan | Telp: (021) 7890123 | Email: info@nusantara-bangsa.sch.id
            </p>
          </div>
        </div>
        <div className="text-center mt-3 pt-2 border-t border-slate-300">
          <h2 className="text-base font-extrabold uppercase underline">
            LAPORAN RESMI PESERTA DIDIK & TENAGA KEPENDIDIKAN (USIA 10 - 20 TAHUN)
          </h2>
          <p className="text-xs text-slate-500">
            Tahun Ajaran 2025/2026 {printDateStr ? `• Dicetak pada: ${printDateStr}` : ''}
          </p>
        </div>
      </div>

      {/* HEADER SECTION (SCREEN VIEW) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Modul Laporan Akademik & Kepegawaian
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            {subtitle}
          </p>
        </div>

        {showHeaderActions && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handlePrint}
              type="button"
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 transition"
            >
              <Printer className="w-4 h-4" /> Cetak Laporan (Print)
            </button>
            <button
              onClick={handleExportCSV}
              type="button"
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold border border-slate-300 flex items-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-emerald-600" /> Unduh CSV (.xlsx)
            </button>
          </div>
        )}
      </div>

      {/* STATISTIK CARDS (USIA 10-20) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Total Terfilter</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Orang (Usia 10-20)</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Peserta Didik</span>
            <GraduationCap className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{stats.siswa}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Siswa Aktif</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Tendik / Staf</span>
            <Briefcase className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1">{stats.tendik}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Tenaga Kependidikan</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Laki-Laki</span>
            <span className="font-bold text-xs text-blue-600">L</span>
          </div>
          <div className="text-2xl font-black text-slate-800 mt-1">{stats.laki}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Peserta Laki-laki</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Perempuan</span>
            <span className="font-bold text-xs text-rose-600">P</span>
          </div>
          <div className="text-2xl font-black text-slate-800 mt-1">{stats.perempuan}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Peserta Perempuan</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase">Rata-Rata Usia</span>
            <Calendar className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-700 mt-1">{stats.rataUsia}</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Tahun</p>
        </div>
      </div>

      {/* FILTER CONTROL PANEL (SCREEN VIEW ONLY) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 print:hidden">
        {/* ROW 1: SEARCH & KATEGORI */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama, NISN/NIP, atau kelas/jabatan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 shrink-0">Kategori:</span>
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setKategoriFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  kategoriFilter === 'ALL' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua ({data.length})
              </button>
              <button
                type="button"
                onClick={() => setKategoriFilter('SISWA')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  kategoriFilter === 'SISWA' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Peserta Didik
              </button>
              <button
                type="button"
                onClick={() => setKategoriFilter('TENDIK')}
                className={`px-3 py-1.5 rounded-lg transition ${
                  kategoriFilter === 'TENDIK' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tendik
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: FITUR ALFABET NAMA [A-L], [M-Z], dan [BUKAN F-K] */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5 text-blue-600" /> Filter Alfabet Nama:
            </span>

            <button
              type="button"
              onClick={() => setAlphabetMode('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                alphabetMode === 'ALL'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua Alfabet
            </button>

            <button
              type="button"
              onClick={() => setAlphabetMode('A-L')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                alphabetMode === 'A-L'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-800 border-slate-300 hover:border-blue-500 hover:text-blue-600'
              }`}
            >
              <span>Nama [A - L]</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${alphabetMode === 'A-L' ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'}`}>
                A-L
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAlphabetMode('M-Z')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                alphabetMode === 'M-Z'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-800 border-slate-300 hover:border-blue-500 hover:text-blue-600'
              }`}
            >
              <span>Nama [M - Z]</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${alphabetMode === 'M-Z' ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'}`}>
                M-Z
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAlphabetMode('NOT_F-K')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                alphabetMode === 'NOT_F-K'
                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                  : 'bg-rose-50/70 text-rose-800 border-rose-200 hover:bg-rose-100 hover:border-rose-400'
              }`}
              title="Menampilkan nama yang huruf depannya BUKAN F, G, H, I, J, K (yaitu A-E dan L-Z)"
            >
              <span>Nama [Bukan F - K]</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${alphabetMode === 'NOT_F-K' ? 'bg-white/25 text-white' : 'bg-rose-200 text-rose-900 font-extrabold'}`}>
                ¬[F-K]
              </span>
            </button>
          </div>

          {(alphabetMode !== 'ALL' || dualFilter.enabled || kategoriFilter !== 'ALL' || search) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-slate-500 hover:text-rose-600 font-bold flex items-center gap-1 self-start sm:self-auto py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Semua Filter
            </button>
          )}
        </div>

        {/* ROW 3: FITUR FILTER DUA ATTRIBUT (KEDUA ATTRIBUT HARUS TERPENUHI - LOGIKA AND) */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={dualFilter.enabled}
                  onChange={(e) =>
                    setDualFilter((prev) => ({
                      ...prev,
                      enabled: e.target.checked,
                      val1: e.target.checked && prev.val1 === 'ALL' ? 'MIPA' : prev.val1,
                      val2: e.target.checked && prev.val2 === 'ALL' ? 'L' : prev.val2,
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
              <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                Filter Dua Attribut (Kedua Attribut Harus Terpenuhi)
              </span>
            </div>

            {dualFilter.enabled && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                Logika AND: [Atribut 1 = {dualFilter.val1}] DAN [Atribut 2 = {dualFilter.val2 === 'L' ? 'Laki-laki' : dualFilter.val2 === 'P' ? 'Perempuan' : dualFilter.val2}]
              </span>
            )}
          </div>

          {dualFilter.enabled && (
            <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs animate-fade-in">
              {/* ATRIBUT 1 */}
              <div className="space-y-1.5">
                <label className="font-extrabold text-slate-700 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">1</span>
                  Attribut Pertama:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={dualFilter.attr1}
                    onChange={(e) =>
                      setDualFilter((prev) => ({
                        ...prev,
                        attr1: e.target.value,
                        val1: e.target.value === 'jurusan' ? 'MIPA' : e.target.value === 'tingkat' ? '10' : 'SISWA',
                      }))
                    }
                    className="p-2 bg-white rounded-lg border border-slate-300 font-semibold text-slate-800"
                  >
                    <option value="jurusan">Jurusan Kelas</option>
                    <option value="tingkat">Tingkat Kelas</option>
                    <option value="role">Peran / Role</option>
                  </select>

                  <select
                    value={dualFilter.val1}
                    onChange={(e) => setDualFilter((prev) => ({ ...prev, val1: e.target.value }))}
                    className="p-2 bg-white rounded-lg border border-slate-300 font-bold text-blue-700"
                  >
                    {dualFilter.attr1 === 'jurusan' && (
                      <>
                        <option value="MIPA">MIPA (Ilmu Alam)</option>
                        <option value="IPS">IPS (Ilmu Sosial)</option>
                      </>
                    )}
                    {dualFilter.attr1 === 'tingkat' && (
                      <>
                        <option value="10">Kelas 10 (X)</option>
                        <option value="11">Kelas 11 (XI)</option>
                        <option value="12">Kelas 12 (XII)</option>
                      </>
                    )}
                    {dualFilter.attr1 === 'role' && (
                      <>
                        <option value="SISWA">Peserta Didik (SISWA)</option>
                        <option value="GURU">Tenaga Kependidikan / Guru</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* ATRIBUT 2 */}
              <div className="space-y-1.5">
                <label className="font-extrabold text-slate-700 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">2</span>
                  Attribut Kedua:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={dualFilter.attr2}
                    onChange={(e) =>
                      setDualFilter((prev) => ({
                        ...prev,
                        attr2: e.target.value,
                        val2: e.target.value === 'gender' ? 'L' : '10-20',
                      }))
                    }
                    className="p-2 bg-white rounded-lg border border-slate-300 font-semibold text-slate-800"
                  >
                    <option value="gender">Jenis Kelamin</option>
                    <option value="ageRange">Kelompok Usia</option>
                  </select>

                  <select
                    value={dualFilter.val2}
                    onChange={(e) => setDualFilter((prev) => ({ ...prev, val2: e.target.value }))}
                    className="p-2 bg-white rounded-lg border border-slate-300 font-bold text-blue-700"
                  >
                    {dualFilter.attr2 === 'gender' && (
                      <>
                        <option value="L">Laki-laki (L)</option>
                        <option value="P">Perempuan (P)</option>
                      </>
                    )}
                    {dualFilter.attr2 === 'ageRange' && (
                      <>
                        <option value="10-20">Usia 10 - 20 Tahun</option>
                        <option value=">20">Usia &gt; 20 Tahun</option>
                      </>
                    )}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TABEL DATA LAPORAN */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="text-xs font-extrabold text-slate-700">
            Daftar Peserta Didik & Tendik (Usia 10 - 20 Tahun)
            <span className="ml-2 font-normal text-slate-500">
              Menampilkan {filteredData.length} data
            </span>
          </div>

          <div className="text-[11px] text-slate-500 font-semibold print:hidden">
            Format: Cetak Formal Kop Surat Tersedia
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100/80 text-slate-700 uppercase font-bold border-b border-slate-200">
              <tr>
                <th className="p-3 text-center w-12">No.</th>
                <th className="p-3">Nama Lengkap</th>
                <th className="p-3">Kategori</th>
                <th className="p-3">NISN / NIP</th>
                <th className="p-3">Kelas / Penugasan</th>
                <th className="p-3 text-center">JK</th>
                <th className="p-3">Tempat, Tgl Lahir</th>
                <th className="p-3 text-center">Usia</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-400">
                    Memuat data laporan peserta didik dan tendik...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-bold text-slate-600">Tidak ada data yang memenuhi kriteria filter.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Coba ganti filter alfabet, kategori, atau matikan filter dua attribut.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="p-3 text-center font-bold text-slate-400">
                      {index + 1}
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900 text-sm">{item.namaLengkap}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{item.email || '-'}</div>
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold ${
                          item.role === 'SISWA'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {item.kategori}
                      </span>
                    </td>
                    <td className="p-3 font-mono font-semibold text-slate-700">
                      {item.nomorInduk}
                    </td>
                    <td className="p-3 font-semibold text-slate-800">
                      {item.kelasAtauJabatan}
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`inline-block w-6 h-6 rounded-full text-center leading-6 font-bold text-[11px] ${
                          item.jenisKelamin === 'L'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.jenisKelamin}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">
                      <div>{item.tempatLahir || 'Jakarta'}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatTanggalIndo(item.tanggalLahir)}
                      </div>
                    </td>
                    <td className="p-3 text-center font-extrabold text-blue-700 text-sm">
                      {item.usia} Thn
                    </td>
                    <td className="p-3 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Aktif
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* TANDA TANGAN PENGESAHAN (HANYA MUNCUL DI PRINT) */}
        <div className="hidden print:grid grid-cols-2 gap-8 mt-12 pt-8 text-center text-xs">
          <div>
            <p className="text-slate-500">Mengetahui,</p>
            <p className="font-bold text-slate-900 mt-1">Kepala SMA Nusantara Bangsa</p>
            <div className="h-16"></div>
            <p className="font-bold text-slate-900 underline">Dr. H. Hendra Gunawan, M.Pd.</p>
            <p className="text-slate-500">NIP. 197203151998021001</p>
          </div>

          <div>
            <p className="text-slate-500">Jakarta, {printDateStr || '24 November 2026'}</p>
            <p className="font-bold text-slate-900 mt-1">Koordinator Tata Usaha & Kesiswaan</p>
            <div className="h-16"></div>
            <p className="font-bold text-slate-900 underline">Fajar Nugraha, A.Md.</p>
            <p className="text-slate-500">NIP. 190603122025011001</p>
          </div>
        </div>
      </div>
    </div>
  )
}
