import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { School, ShieldCheck } from 'lucide-react'
import LaporanUsiaTable from '@/components/laporan/LaporanUsiaTable'
import ThemeToggle from '@/components/ThemeToggle'

export const metadata: Metadata = {
  title: 'Laporan Peserta Didik & Tendik Usia 10-20 Tahun | SMA Nusantara Bangsa',
  description: 'Laporan resmi peserta didik dan tenaga kependidikan usia 10 sampai 20 tahun SMA Nusantara Bangsa dengan filter nama A-L, M-Z, Bukan F-K dan dua atribut.',
}

export default function LaporanUsiaPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-20 font-sans print:bg-white print:p-0">
      {/* Top Bar (Screen Only) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs print:hidden">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-md shadow-blue-500/20"
            >
              <School className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                  SMA NUSANTARA BANGSA
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded-md">
                  Sistem Informasi Akademik
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Portal Laporan Resmi Kesiswaan & Tendik</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/admin"
              className="text-xs font-bold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Dashboard Admin</span>
            </Link>

            <Link
              href="/dashboard/guru"
              className="text-xs font-bold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 transition"
            >
              Dashboard Guru
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Breadcrumb (Screen Only) */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-6 pb-2 print:hidden">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-blue-600 font-medium">Beranda</Link>
          <span>/</span>
          <Link href="/dashboard/admin" className="hover:text-blue-600 font-medium">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 font-bold">Laporan Peserta Didik & Tendik (Usia 10-20)</span>
        </div>
      </div>

      {/* Main Report Container */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-2 print:p-0 print:max-w-none">
        <Suspense fallback={<div className="p-12 text-center text-slate-400 font-bold">Memuat halaman laporan...</div>}>
          <LaporanUsiaTable />
        </Suspense>
      </main>
    </div>
  )
}
