import { NextRequest, NextResponse } from 'next/server'
import { getSchoolDb } from '@/lib/schoolStore'
import { fetchAllUsersFromSupabase } from '@/lib/supabaseDb'
import {
  calculateAge,
  matchesAlphabetFilter,
  matchesTwoAttributes,
  AlphabetFilterMode,
  DualAttributeFilter,
} from '@/lib/filterAndReportUtils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const alphabet = (searchParams.get('alphabet') as AlphabetFilterMode) || 'ALL'
    const kategori = searchParams.get('kategori') || 'ALL' // 'ALL' | 'SISWA' | 'TENDIK'
    const search = (searchParams.get('search') || '').toLowerCase().trim()
    const minAge = parseInt(searchParams.get('minAge') || '10', 10)
    const maxAge = parseInt(searchParams.get('maxAge') || '20', 10)

    // Parameter Filter 2 Atribut (Logika AND)
    const attr1 = searchParams.get('attr1') || 'ALL'
    const val1 = searchParams.get('val1') || 'ALL'
    const attr2 = searchParams.get('attr2') || 'ALL'
    const val2 = searchParams.get('val2') || 'ALL'

    const dualFilter: DualAttributeFilter = {
      enabled: attr1 !== 'ALL' && val1 !== 'ALL' && attr2 !== 'ALL' && val2 !== 'ALL',
      attr1,
      val1,
      attr2,
      val2,
    }

    const db = getSchoolDb()
    const supabaseUsers = await fetchAllUsersFromSupabase().catch(() => [])

    const userMap = new Map<string, any>()
    db.users.forEach((u) => userMap.set(u.id, u))
    supabaseUsers.forEach((su) => userMap.set(su.id, su))
    const mergedUsers = Array.from(userMap.values())

    // Normalisasi data seluruh Peserta Didik dan Tendik / Guru
    const allNormalized = mergedUsers
      .filter((u) => u.role === 'SISWA' || u.role === 'GURU')
      .map((u) => {
        const isSiswa = u.role === 'SISWA'
        const kls = isSiswa ? db.kelas.find((k) => k.id === u.siswaProfile?.kelasId) : undefined
        const namaLengkap = isSiswa
          ? (u.siswaProfile?.namaLengkap || u.username)
          : (u.guruProfile?.namaLengkap || u.username)

        const jenisKelamin: 'L' | 'P' = isSiswa
          ? (u.siswaProfile?.jenisKelamin || 'L')
          : (u.guruProfile?.jenisKelamin || (namaLengkap.toLowerCase().includes('siti') || namaLengkap.toLowerCase().includes('ratna') || namaLengkap.toLowerCase().includes('lisa') || namaLengkap.toLowerCase().includes('diana') ? 'P' : 'L'))

        const tempatLahir = isSiswa
          ? (u.siswaProfile?.tempatLahir || 'Jakarta')
          : (u.guruProfile?.tempatLahir || 'Jakarta')

        const tanggalLahir = isSiswa
          ? (u.siswaProfile?.tanggalLahir || '2008-01-01')
          : (u.guruProfile?.tanggalLahir || '1985-01-01')

        const isTendik = Boolean(u.guruProfile?.isTendik) || (u.guruProfile?.jabatan && u.guruProfile.jabatan.toLowerCase().includes('kependidikan'))
        const nomorInduk = isSiswa
          ? (u.siswaProfile?.nisn || u.siswaProfile?.nis || '-')
          : (u.guruProfile?.nip || '-')

        const kelasAtauJabatan = isSiswa
          ? (kls?.namaKelas || 'Kelas X')
          : (u.guruProfile?.jabatan || u.guruProfile?.mataPelajaranUtama || 'Tenaga Pendidik')

        const usia = calculateAge(tanggalLahir) || 0

        return {
          id: u.id,
          username: u.username,
          email: u.email,
          role: u.role as 'SISWA' | 'GURU',
          isTendik: Boolean(isTendik),
          kategori: isSiswa
            ? 'Peserta Didik'
            : isTendik
            ? 'Tenaga Kependidikan (Tendik)'
            : 'Pendidik / Guru',
          namaLengkap,
          jenisKelamin,
          tempatLahir,
          tanggalLahir,
          usia,
          nomorInduk,
          nis: u.siswaProfile?.nis,
          nisn: u.siswaProfile?.nisn,
          kelasId: u.siswaProfile?.kelasId,
          namaKelas: kls?.namaKelas || (isSiswa ? 'Kelas X' : '-'),
          tingkat: kls?.tingkat || (kls?.namaKelas?.startsWith('X ') ? '10' : kls?.namaKelas?.startsWith('XI ') ? '11' : kls?.namaKelas?.startsWith('XII ') ? '12' : ''),
          kelasAtauJabatan,
          status: 'Aktif',
          alamat: u.siswaProfile?.alamat || 'DKI Jakarta',
          noHp: u.siswaProfile?.noHp || u.guruProfile?.noHp || '-',
        }
      })

    // Filter Khusus Usia 10-20 Tahun
    const filteredAgeGroup = allNormalized.filter((item) => {
      return item.usia >= minAge && item.usia <= maxAge
    })

    // Hitung Statistik Usia 10-20
    const total10to20 = filteredAgeGroup.length
    const totalSiswa10to20 = filteredAgeGroup.filter((x) => x.role === 'SISWA').length
    const totalTendik10to20 = filteredAgeGroup.filter((x) => x.role === 'GURU').length
    const totalLakiLaki = filteredAgeGroup.filter((x) => x.jenisKelamin === 'L').length
    const totalPerempuan = filteredAgeGroup.filter((x) => x.jenisKelamin === 'P').length
    const averageAge = total10to20 > 0
      ? parseFloat((filteredAgeGroup.reduce((acc, curr) => acc + curr.usia, 0) / total10to20).toFixed(1))
      : 0

    // Terapkan filter dinamis (Alphabet, Dua Atribut, Kategori, Search)
    const resultData = filteredAgeGroup.filter((item) => {
      // 1. Filter Kategori (Semua / Hanya Siswa / Hanya Tendik)
      if (kategori === 'SISWA' && item.role !== 'SISWA') return false
      if (kategori === 'TENDIK' && item.role !== 'GURU') return false

      // 2. Filter Alfabet Nama ([A-L], [M-Z], [Bukan F-K])
      if (!matchesAlphabetFilter(item.namaLengkap, alphabet)) return false

      // 3. Filter Dua Atribut (Keduanya harus terpenuhi)
      if (dualFilter.enabled && !matchesTwoAttributes(item, dualFilter)) return false

      // 4. Search text
      if (search) {
        const matchSearch =
          item.namaLengkap.toLowerCase().includes(search) ||
          item.nomorInduk.toLowerCase().includes(search) ||
          item.kelasAtauJabatan.toLowerCase().includes(search) ||
          item.email.toLowerCase().includes(search)
        if (!matchSearch) return false
      }

      return true
    })

    return NextResponse.json({
      success: true,
      count: resultData.length,
      stats: {
        totalKeseluruhanUsia10to20: total10to20,
        totalPesertaDidik10to20: totalSiswa10to20,
        totalTendik10to20: totalTendik10to20,
        totalLakiLaki,
        totalPerempuan,
        rataRataUsia: averageAge,
        rentangUsia: `${minAge} - ${maxAge} Tahun`,
      },
      data: resultData,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error'
    return NextResponse.json({ success: false, message }, { status: 500 })
  }
}
