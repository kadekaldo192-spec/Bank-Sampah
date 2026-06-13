import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _supabase: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    _supabase = createClient(url, key)
  }
  return _supabase
}

// Named export for convenience - lazy proxy
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return (getSupabase() as any)[prop]
  }
})

// Types
export interface Nasabah {
  id: string
  nama: string
  alamat?: string
  no_hp?: string
  rt_rw?: string
  created_at: string
}

export interface JenisSampah {
  id: string
  nama: string
  kategori: 'organik' | 'anorganik' | 'B3' | 'elektronik' | 'lainnya'
  satuan: string
  harga_per_satuan: number
}

export interface DetailSetoran {
  id?: string
  setoran_id?: string
  jenis_sampah_id: string
  berat: number
  harga_satuan: number
  subtotal: number
  jenis_sampah?: JenisSampah
}

export interface Setoran {
  id: string
  nasabah_id: string
  tanggal: string
  total_berat?: number
  total_nilai?: number
  catatan?: string
  status: 'pending' | 'diterima' | 'ditolak'
  created_at: string
  nasabah?: Nasabah
  detail_setoran?: DetailSetoran[]
}
