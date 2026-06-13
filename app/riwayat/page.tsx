'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import AppLayout from '@/components/AppLayout'
import Toast from '@/components/Toast'
import { Filter, X, ArrowLeft, Users, Search, ChevronDown } from 'lucide-react'

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function RiwayatPage() {
  const [nasabahList, setNasabahList] = useState<any[]>([])
  const [nasabahSearch, setNasabahSearch] = useState('')
  const [selectedNasabah, setSelectedNasabah] = useState<any | null>(null)
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<any | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [filterStatus, setFilterStatus] = useState('semua')
  const [filterBulan, setFilterBulan] = useState('')
  const [search, setSearch] = useState('')
  const [filterNasabahDrop, setFilterNasabahDrop] = useState(false)
  const [filterNasabahId, setFilterNasabahId] = useState('semua')

  useEffect(() => {
    supabase.from('nasabah').select('id,nama,rt_rw,no_hp').order('nama')
      .then(r => setNasabahList(r.data || []))
  }, [])

  const fetchSetoran = useCallback(async (nasabahId: string) => {
    setLoading(true)
    const { data: res } = await supabase
      .from('setoran')
      .select('*,nasabah(id,nama,rt_rw),detail_setoran(*,jenis_sampah(nama,satuan))')
      .eq('nasabah_id', nasabahId)
      .order('tanggal', { ascending: false })
    setData(res || [])
    setLoading(false)
  }, [])

  function pilihNasabah(n: any) {
    setSelectedNasabah(n)
    setSelected(null)
    setFilterStatus('semua')
    setFilterBulan('')
    setSearch('')
    fetchSetoran(n.id)
  }

  function kembali() {
    setSelectedNasabah(null)
    setData([])
    setSelected(null)
    setFilterStatus('semua')
    setFilterBulan('')
    setSearch('')
    setNasabahSearch('')
  }

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from('setoran').update({ status }).eq('id', id)
    if (error) { setToast({ msg: 'Gagal update status', type: 'error' }); return }
    setToast({ msg: 'Status diperbarui', type: 'success' })
    if (selected?.id === id) setSelected((prev: any) => ({ ...prev, status }))
    fetchSetoran(selectedNasabah.id)
  }

  async function hapus(id: string) {
    if (!confirm('Hapus setoran ini?')) return
    const { error } = await supabase.from('setoran').delete().eq('id', id)
    if (error) { setToast({ msg: 'Gagal menghapus', type: 'error' }); return }
    setToast({ msg: 'Setoran dihapus', type: 'success' })
    setSelected(null)
    fetchSetoran(selectedNasabah.id)
  }

  const statusBadge = (s: string) => {
    if (s === 'diterima') return <span className="badge badge-green">Diterima</span>
    if (s === 'ditolak') return <span className="badge badge-red">Ditolak</span>
    return <span className="badge badge-yellow">Pending</span>
  }

  const filteredNasabahGrid = nasabahList.filter(n => {
    const matchSearch = n.nama.toLowerCase().includes(nasabahSearch.toLowerCase()) ||
      (n.rt_rw || '').toLowerCase().includes(nasabahSearch.toLowerCase())
    const matchNasabah = filterNasabahId === 'semua' || n.id === filterNasabahId
    return matchSearch && matchNasabah
  })

  const filteredData = data.filter(s => {
    const matchSearch = (s.catatan || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === 'semua' || s.status === filterStatus
    const matchBulan = !filterBulan || s.tanggal?.startsWith(filterBulan)
    return matchSearch && matchStatus && matchBulan
  })

  const selectedNasabahName = nasabahList.find(n => n.id === filterNasabahId)?.nama

  // =====================
  // TAMPILAN 1: Pilih Nasabah
  // =====================
  if (!selectedNasabah) {
    return (
      <AppLayout>
        {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Riwayat Setoran</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            Pilih nasabah untuk melihat riwayat setorannya
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input-field"
              style={{ paddingLeft: 36 }}
              placeholder="Cari nama nasabah..."
              value={nasabahSearch}
              onChange={e => setNasabahSearch(e.target.value)}
            />
          </div>

          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setFilterNasabahDrop(!filterNasabahDrop)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, cursor: 'pointer',
                background: filterNasabahId !== 'semua' ? 'rgba(46,255,126,0.1)' : 'var(--bg-elevated)',
                border: `1px solid ${filterNasabahId !== 'semua' ? 'rgba(46,255,126,0.3)' : 'var(--border)'}`,
                color: filterNasabahId !== 'semua' ? 'var(--accent-green)' : 'var(--text-secondary)',
                fontSize: 14, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 500,
                whiteSpace: 'nowrap', minWidth: 160
              }}
            >
              <Users size={15} />
              {filterNasabahId === 'semua' ? 'Semua Nasabah' : selectedNasabahName}
              <ChevronDown size={14} style={{ marginLeft: 'auto', transform: filterNasabahDrop ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {filterNasabahDrop && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, marginTop: 4,
                background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)',
                borderRadius: 12, zIndex: 20, minWidth: 220,
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)', overflow: 'hidden'
              }}>
                <div
                  onClick={() => { setFilterNasabahId('semua'); setFilterNasabahDrop(false) }}
                  style={{
                    padding: '10px 14px', cursor: 'pointer', fontSize: 14,
                    background: filterNasabahId === 'semua' ? 'rgba(46,255,126,0.1)' : undefined,
                    color: filterNasabahId === 'semua' ? 'var(--accent-green)' : 'var(--text-primary)',
                    fontWeight: filterNasabahId === 'semua' ? 700 : 400,
                    borderBottom: '1px solid var(--border)'
                  }}
                >
                  Semua Nasabah
                </div>
                <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                  {nasabahList.map(n => (
                    <div
                      key={n.id}
                      onClick={() => { setFilterNasabahId(n.id); setFilterNasabahDrop(false) }}
                      style={{
                        padding: '10px 14px', cursor: 'pointer', fontSize: 14,
                        background: filterNasabahId === n.id ? 'rgba(46,255,126,0.1)' : undefined,
                        color: filterNasabahId === n.id ? 'var(--accent-green)' : 'var(--text-primary)',
                        fontWeight: filterNasabahId === n.id ? 700 : 400, transition: 'background 0.1s'
                      }}
                      onMouseEnter={e => { if (filterNasabahId !== n.id) (e.currentTarget as HTMLElement).style.background = 'var(--bg-card)' }}
                      onMouseLeave={e => { if (filterNasabahId !== n.id) (e.currentTarget as HTMLElement).style.background = '' }}
                    >
                      <div style={{ fontWeight: 600 }}>{n.nama}</div>
                      {n.rt_rw && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{n.rt_rw}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {(filterNasabahId !== 'semua' || nasabahSearch) && (
            <button className="btn-secondary" style={{ padding: '8px 12px', gap: 6, whiteSpace: 'nowrap' }}
              onClick={() => { setFilterNasabahId('semua'); setNasabahSearch('') }}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {filteredNasabahGrid.map(n => (
            <div
              key={n.id}
              className="card"
              onClick={() => pilihNasabah(n)}
              style={{ padding: 20, cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-green)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(46,255,126,0.1)', border: '1px solid rgba(46,255,126,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-green)' }}>{n.nama[0]?.toUpperCase()}</span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.nama}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{n.rt_rw || 'RT/RW tidak diisi'}</div>
                </div>
              </div>
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.no_hp || 'No HP tidak diisi'}</span>
                <span style={{ fontSize: 12, color: 'var(--accent-green)', fontWeight: 600 }}>Lihat →</span>
              </div>
            </div>
          ))}
          {filteredNasabahGrid.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <Users size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ margin: 0 }}>Nasabah tidak ditemukan</p>
            </div>
          )}
        </div>
      </AppLayout>
    )
  }

  // =====================
  // TAMPILAN 2: Setoran Nasabah
  // =====================
  return (
    <AppLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <button
            onClick={kembali}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, padding: '0 0 12px 0', transition: 'color 0.2s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--accent-green)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'}
          >
            <ArrowLeft size={15} /> Kembali
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 4 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(46,255,126,0.1)', border: '1px solid rgba(46,255,126,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-green)' }}>{selectedNasabah.nama[0]?.toUpperCase()}</span>
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{selectedNasabah.nama}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: 0 }}>
                {selectedNasabah.rt_rw || '-'} · {filteredData.length} transaksi
              </p>
            </div>
          </div>
        </div>
        <a href="/setoran" className="btn-primary">+ Catat Setoran Baru</a>
      </div>

      {/* Filter bar tampilan 2 */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <select className="input-field" style={{ width: 150 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="semua">Semua Status</option>
          <option value="diterima">Diterima</option>
          <option value="pending">Pending</option>
          <option value="ditolak">Ditolak</option>
        </select>

        <input className="input-field" type="month" style={{ width: 160 }} value={filterBulan} onChange={e => setFilterBulan(e.target.value)} />

        {(filterStatus !== 'semua' || filterBulan || search) && (
          <button className="btn-secondary" style={{ padding: '8px 12px', gap: 6, whiteSpace: 'nowrap' }}
            onClick={() => { setFilterStatus('semua'); setFilterBulan(''); setSearch('') }}>
            <X size={14} /> Reset
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: 20 }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
              <div className="spinner" style={{ width: 32, height: 32 }} />
            </div>
          ) : filteredData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <Filter size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p style={{ margin: 0 }}>Belum ada setoran dari {selectedNasabah.nama}</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Total Berat</th>
                  <th>Total Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map(s => (
                  <tr
                    key={s.id}
                    style={{ cursor: 'pointer', background: selected?.id === s.id ? 'rgba(46,255,126,0.04)' : undefined }}
                    onClick={() => setSelected(s)}
                  >
                    <td style={{ fontSize: 13, fontFamily: 'Space Mono, monospace', color: 'var(--text-secondary)' }}>{s.tanggal}</td>
                    <td style={{ fontFamily: 'Space Mono, monospace', fontSize: 13 }}>{parseFloat(s.total_berat || 0).toFixed(2)} kg</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace', fontSize: 13 }}>{formatRupiah(s.total_nilai || 0)}</td>
                    <td>{statusBadge(s.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {selected && (
          <div className="card" style={{ padding: 24, position: 'sticky', top: 24, maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Detail Setoran</h3>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              {[
                { label: 'Nasabah', value: selectedNasabah.nama },
                { label: 'RT/RW', value: selectedNasabah.rt_rw || '-' },
                { label: 'Tanggal', value: new Date(selected.tanggal).toLocaleDateString('id-ID', { dateStyle: 'full' }) },
                { label: 'Status', value: statusBadge(selected.status) },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>

            {selected.catatan && (
              <div style={{ background: 'var(--bg-elevated)', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
                📝 {selected.catatan}
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Item Sampah</div>
              {(selected.detail_setoran || []).map((d: any) => (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{d.jenis_sampah?.nama || '-'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{d.berat} {d.jenis_sampah?.satuan || 'kg'} × {formatRupiah(d.harga_satuan)}</div>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace' }}>
                    {formatRupiah(d.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: 'var(--bg-elevated)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total Berat</span>
                <span style={{ fontWeight: 800, fontFamily: 'Space Mono, monospace' }}>{parseFloat(selected.total_berat || 0).toFixed(2)} kg</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total Nilai</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace' }}>{formatRupiah(selected.total_nilai || 0)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {selected.status !== 'diterima' && (
                <button className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: 13, padding: '8px' }} onClick={() => updateStatus(selected.id, 'diterima')}>✓ Terima</button>
              )}
              {selected.status !== 'ditolak' && (
                <button className="btn-danger" style={{ flex: 1, justifyContent: 'center', fontSize: 13 }} onClick={() => updateStatus(selected.id, 'ditolak')}>✗ Tolak</button>
              )}
              {selected.status !== 'pending' && (
                <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center', fontSize: 13, padding: '8px' }} onClick={() => updateStatus(selected.id, 'pending')}>⟳ Pending</button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}