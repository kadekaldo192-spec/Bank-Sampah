'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import AppLayout from '@/components/AppLayout'
import { Weight, Banknote, Users, ClipboardList, TrendingUp, ArrowUpRight, Recycle } from 'lucide-react'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function DashboardPage() {
  const [stats, setStats] = useState({ totalNasabah: 0, totalSetoran: 0, totalBeratBulanIni: 0, totalNilaiBulanIni: 0, recentSetoran: [] as any[], chartData: [] as any[] })
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchStats() }, [])

  async function fetchStats() {
    try {
      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
      const [nasabahRes, setoranRes, setoranBulanIni, recentRes] = await Promise.all([
        supabase.from('nasabah').select('id', { count: 'exact', head: true }),
        supabase.from('setoran').select('id', { count: 'exact', head: true }),
        supabase.from('setoran').select('total_berat,total_nilai').gte('tanggal', startOfMonth).eq('status', 'diterima'),
        supabase.from('setoran').select('id,tanggal,total_berat,total_nilai,status,nasabah(nama)').order('created_at', { ascending: false }).limit(5)
      ])
      const beratBulanIni = setoranBulanIni.data?.reduce((s, r) => s + (r.total_berat || 0), 0) || 0
      const nilaiBulanIni = setoranBulanIni.data?.reduce((s, r) => s + (r.total_nilai || 0), 0) || 0
      const chartData = []
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0]
        const end = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0]
        const res = await supabase.from('setoran').select('total_nilai').gte('tanggal', start).lte('tanggal', end).eq('status', 'diterima')
        const nilai = res.data?.reduce((s, r) => s + (r.total_nilai || 0), 0) || 0
        chartData.push({ bulan: format(d, 'MMM', { locale: id }), nilai: Math.round(nilai / 1000) })
      }
      setStats({ totalNasabah: nasabahRes.count || 0, totalSetoran: setoranRes.count || 0, totalBeratBulanIni: beratBulanIni, totalNilaiBulanIni: nilaiBulanIni, recentSetoran: recentRes.data || [], chartData })
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const statusBadge = (s: string) => {
    if (s === 'diterima') return <span className="badge badge-green">Diterima</span>
    if (s === 'ditolak') return <span className="badge badge-red">Ditolak</span>
    return <span className="badge badge-yellow">Pending</span>
  }

  return (
    <AppLayout>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-green)', boxShadow: '0 0 8px var(--accent-green)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}
          </span>
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Dashboard Bank Sampah</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Pantau aktivitas setoran sampah secara real-time</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
            {[
              { label: 'Total Nasabah', value: stats.totalNasabah.toLocaleString('id'), Icon: Users, color: 'blue', unit: 'nasabah', iconColor: 'var(--info)', bg: 'rgba(64,200,255,0.1)' },
              { label: 'Total Setoran', value: stats.totalSetoran.toLocaleString('id'), Icon: ClipboardList, color: 'yellow', unit: 'transaksi', iconColor: 'var(--warning)', bg: 'rgba(255,179,64,0.1)' },
              { label: 'Berat Bulan Ini', value: stats.totalBeratBulanIni.toFixed(1), Icon: Weight, color: 'green', unit: 'kg', iconColor: 'var(--accent-green)', bg: 'rgba(46,255,126,0.1)' },
              { label: 'Nilai Bulan Ini', value: formatRupiah(stats.totalNilaiBulanIni), Icon: Banknote, color: 'red', unit: '', iconColor: 'var(--danger)', bg: 'rgba(255,77,109,0.1)' },
            ].map(({ label, value, Icon, color, unit, iconColor, bg }) => (
              <div key={label} className={`stat-card ${color}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
                    {unit && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{unit}</div>}
                  </div>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} color={iconColor} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <TrendingUp size={18} color="var(--accent-green)" />
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Tren Nilai Setoran</h3>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>(ribuan Rp)</span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stats.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="bulan" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 13 }} labelStyle={{ color: 'var(--text-primary)' }} formatter={(v: any) => [`Rp ${(v * 1000).toLocaleString('id')}`, 'Nilai']} />
                  <Bar dataKey="nilai" fill="var(--accent-green)" radius={[6, 6, 0, 0]} fillOpacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Recycle size={18} color="var(--accent-green)" />
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Setoran Terbaru</h3>
                </div>
                <a href="/riwayat" style={{ fontSize: 12, color: 'var(--accent-green)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>Lihat semua <ArrowUpRight size={12} /></a>
              </div>
              {stats.recentSetoran.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>Belum ada setoran</p>
              ) : stats.recentSetoran.map((s) => (
                <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{(s.nasabah as any)?.nama || '-'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.tanggal} · {s.total_berat?.toFixed(2) || '0'} kg</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>{formatRupiah(s.total_nilai || 0)}</div>
                    <div style={{ marginTop: 4 }}>{statusBadge(s.status)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </AppLayout>
  )
}
