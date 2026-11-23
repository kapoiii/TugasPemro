/**
 * Filter & Laporan Utilities
 * SMA Nusantara Bangsa
 * 
 * 1. Filter Nama [A-L] dan [M-Z]
 * 2. Filter Nama [Bukan F-K]
 * 3. Filter Dua Atribut (Keduanya harus terpenuhi / Logika AND)
 * 4. Laporan Peserta Didik & Tendik Berusia 10-20 Tahun
 */

export type AlphabetFilterMode = 'ALL' | 'A-L' | 'M-Z' | 'NOT_F-K'

export interface DualAttributeFilter {
  enabled: boolean
  attr1: string // 'role' | 'jurusan' | 'tingkat' | 'kategori'
  val1: string  // 'SISWA' | 'GURU' | 'MIPA' | 'IPS' | '10' | '11' | '12' | 'ALL'
  attr2: string // 'gender' | 'ageRange'
  val2: string  // 'L' | 'P' | '10-20' | 'ALL'
}

/**
 * Filter Nama berdasarkan alfabet awalan:
 * - 'A-L': Awalan A sampai L
 * - 'M-Z': Awalan M sampai Z
 * - 'NOT_F-K': Awalan BUKAN huruf F sampai K (yaitu A-E dan L-Z)
 */
export function matchesAlphabetFilter(name: string | undefined | null, mode: AlphabetFilterMode): boolean {
  if (mode === 'ALL') return true
  if (!name) return false
  const clean = name.trim()
  if (!clean) return false
  const firstChar = clean.charAt(0).toUpperCase()

  if (mode === 'A-L') {
    return firstChar >= 'A' && firstChar <= 'L'
  }
  if (mode === 'M-Z') {
    return firstChar >= 'M' && firstChar <= 'Z'
  }
  if (mode === 'NOT_F-K') {
    // Bukan F-K artinya huruf awal di luar rentang F sampai K
    return !(firstChar >= 'F' && firstChar <= 'K')
  }
  return true
}

/**
 * Menghitung usia (dalam tahun) dari tanggal lahir
 */
export function calculateAge(birthDateString?: string | null, referenceDate: Date = new Date()): number | null {
  if (!birthDateString) return null
  const birth = new Date(birthDateString)
  if (isNaN(birth.getTime())) return null

  let age = referenceDate.getFullYear() - birth.getFullYear()
  const m = referenceDate.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && referenceDate.getDate() < birth.getDate())) {
    age--
  }
  return age >= 0 ? age : null
}

/**
 * Memeriksa apakah usia berada dalam rentang tertentu (default 10 - 20 tahun)
 */
export function matchesAgeRange(
  birthDateString?: string | null,
  minAge: number = 10,
  maxAge: number = 20,
  referenceDate: Date = new Date()
): boolean {
  const age = calculateAge(birthDateString, referenceDate)
  if (age === null) return false
  return age >= minAge && age <= maxAge
}

/**
 * Memeriksa kecocokan single attribute untuk entitas siswa/guru/user
 */
export function checkSingleAttribute(item: any, attr: string, val: string): boolean {
  if (!val || val === 'ALL') return true

  const role = item.role || (item.user && item.user.role) || (item.isTendik ? 'GURU' : 'SISWA')
  const namaKelas = item.kelas?.namaKelas || item.namaKelas || item.siswaProfile?.kelas?.namaKelas || ''
  const gender =
    item.jenisKelamin ||
    item.siswaProfile?.jenisKelamin ||
    item.guruProfile?.jenisKelamin ||
    ''
  const birthDate =
    item.tanggalLahir ||
    item.siswaProfile?.tanggalLahir ||
    item.guruProfile?.tanggalLahir ||
    ''

  if (attr === 'role') {
    if (val === 'SISWA') return role === 'SISWA'
    if (val === 'GURU') return role === 'GURU'
    if (val === 'ADMIN') return role === 'ADMIN'
    return role === val
  }

  if (attr === 'kategori') {
    if (val === 'SISWA') return role === 'SISWA'
    if (val === 'TENDIK') {
      return (
        role === 'GURU' ||
        item.isTendik === true ||
        Boolean(item.guruProfile?.isTendik) ||
        (item.guruProfile?.jabatan && item.guruProfile.jabatan.toLowerCase().includes('kependidikan'))
      )
    }
  }

  if (attr === 'jurusan') {
    if (val === 'MIPA') return namaKelas.toUpperCase().includes('MIPA')
    if (val === 'IPS') return namaKelas.toUpperCase().includes('IPS')
  }

  if (attr === 'tingkat') {
    const tingkat = item.kelas?.tingkat || item.tingkat || (namaKelas.startsWith('X ') ? '10' : namaKelas.startsWith('XI ') ? '11' : namaKelas.startsWith('XII ') ? '12' : '')
    return tingkat === val
  }

  if (attr === 'gender') {
    return gender.toUpperCase() === val.toUpperCase()
  }

  if (attr === 'ageRange') {
    if (val === '10-20') {
      return matchesAgeRange(birthDate, 10, 20)
    }
    if (val === '>20') {
      const age = calculateAge(birthDate)
      return age !== null && age > 20
    }
  }

  return true
}

/**
 * Filter Dua Atribut:
 * KEDUA ATRIBUT HARUS TERPENUHI (Logika AND)
 */
export function matchesTwoAttributes(item: any, filter: DualAttributeFilter): boolean {
  if (!filter.enabled) return true
  if ((!filter.val1 || filter.val1 === 'ALL') && (!filter.val2 || filter.val2 === 'ALL')) {
    return true
  }

  // Jika Atribut 1 aktif, harus terpenuhi
  const match1 = (!filter.val1 || filter.val1 === 'ALL') ? true : checkSingleAttribute(item, filter.attr1, filter.val1)

  // Jika Atribut 2 aktif, harus terpenuhi
  const match2 = (!filter.val2 || filter.val2 === 'ALL') ? true : checkSingleAttribute(item, filter.attr2, filter.val2)

  // Kedua atribut harus sama-sama terpenuhi
  return match1 && match2
}

/**
 * Format tanggal Indonesia: contoh "14 Mei 2008"
 */
export function formatTanggalIndo(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return dateStr
  }
}
