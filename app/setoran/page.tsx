'use client'
import { useEffect, useState } from 'react'
import { supabase, Nasabah, JenisSampah, DetailSetoran } from '@/lib/supabase'
import AppLayout from '@/components/AppLayout'
import Toast from '@/components/Toast'
import { Plus, Trash2, PackagePlus, Search, ChevronDown } from 'lucide-react'
import { useRouter } from 'next/navigation'

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function SetoranPage() {
  const router = useRouter()
  const [nasabahList, setNasabahList] = useState<Nasabah[]>([])
  const [jenisList, setJenisList] = useState<JenisSampah[]>([])
  const [nasabahId, setNasabahId] = useState('')
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0])
  const [catatan, setCatatan] = useState('')
  const [items, setItems] = useState<(DetailSetoran & { tempId: number })[]>([])
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [nasabahSearch, setNasabahSearch] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)

  useEffect(() => {
    supabase.from('nasabah').select('*').order('nama').then(r => setNasabahList(r.data || []))
    supabase.from('jenis_sampah').select('*').order('kategori,nama').then(r => setJenisList(r.data || []))
  }, [])

  const filteredNasabah = nasabahList.filter(n =>
    n.nama.toLowerCase().includes(nasabahSearch.toLowerCase()) ||
    (n.rt_rw || '').toLowerCase().includes(nasabahSearch.toLowerCase())
  )
  const selectedNasabah = nasabahList.find(n => n.id === nasabahId)

  function addItem() {
    if (jenisList.length === 0) return
    const first = jenisList[0]
    setItems(prev => [...prev, {
      tempId: Date.now(),
      jenis_sampah_id: first.id,
      berat: 0,
      harga_satuan: first.harga_per_satuan,
      subtotal: 0
    }])
  }

  function updateItem(tempId: number, field: string, value: any) {
    setItems(prev => prev.map(item => {
      if (item.tempId !== tempId) return item
      const updated = { ...item, [field]: value }
      if (field === 'jenis_sampah_id') {
        const j = jenisList.find(j => j.id === value)
        if (j) {
          updated.harga_satuan = j.harga_per_satuan
          updated.subtotal = updated.berat * j.harga_per_satuan
        }
      }
      if (field === 'berat') {
        updated.subtotal = value * updated.harga_satuan
      }
      return updated
    }))
  }

  function removeItem(tempId: number) {
    setItems(prev => prev.filter(i => i.tempId !== tempId))
  }

  const totalBerat = items.reduce((s, i) => s + (i.berat || 0), 0)
  const totalNilai = items.reduce((s, i) => s + (i.subtotal || 0), 0)

  async function submit() {
    if (!nasabahId) { setToast({ msg: 'Pilih nasabah terlebih dahulu', type: 'error' }); return }
    if (items.length === 0) { setToast({ msg: 'Tambahkan minimal 1 item sampah', type: 'error' }); return }
    if (items.some(i => i.berat <= 0)) { setToast({ msg: 'Berat harus lebih dari 0', type: 'error' }); return }

    setSaving(true)
    try {
      const { data: setoran, error: e1 } = await supabase.from('setoran').insert({
        nasabah_id: nasabahId,
        tanggal,
        catatan,
        status: 'diterima',
        total_berat: totalBerat,
        total_nilai: totalNilai
      }).select().single()

      if (e1 || !setoran) throw e1

      const details = items.map(i => ({
        setoran_id: setoran.id,
        jenis_sampah_id: i.jenis_sampah_id,
        berat: i.berat,
        harga_satuan: i.harga_satuan,
        subtotal: i.subtotal
      }))

      const { error: e2 } = await supabase.from('detail_setoran').insert(details)
      if (e2) throw e2

      setToast({ msg: 'Setoran berhasil dicatat!', type: 'success' })
      setTimeout(() => router.push('/riwayat'), 1500)
    } catch (err) {
      console.error(err)
      setToast({ msg: 'Gagal menyimpan setoran', type: 'error' })
    } finally { setSaving(false) }
  }

  const kategoriColors: Record<string, string> = {
    organik: 'var(--accent-green)',
    anorganik: 'var(--info)',
    B3: 'var(--danger)',
    elektronik: 'var(--warning)',
    lainnya: 'var(--text-secondary)'
  }

  return (
    <AppLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Catat Setoran Sampah</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Input data setoran sampah nasabah</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'flex-start' }}>
        {/* Left: Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Nasabah + Tanggal */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Informasi Setoran</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Nasabah selector */}
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Nasabah *</label>
                <div
                  style={{ 
                    background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10,
                    padding: '10px 14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <span style={{ fontSize: 14, color: selectedNasabah ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {selectedNasabah ? selectedNasabah.nama : 'Pilih nasabah...'}
                  </span>
                  <ChevronDown size={16} color="var(--text-muted)" />
                </div>
                {showDropdown && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4,
                    background: 'var(--bg-elevated)', border: '1px solid var(--border-bright)',
                    borderRadius: 12, zIndex: 20, overflow: 'hidden',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                  }}>
                    <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ position: 'relative' }}>
                        <Search size={14} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                          className="input-field"
                          style={{ paddingLeft: 28, fontSize: 13, padding: '7px 10px 7px 28px' }}
                          placeholder="Cari nasabah..."
                          value={nasabahSearch}
                          onChange={e => setNasabahSearch(e.target.value)}
                          autoFocus
                        />
                      </div>
                    </div>
                    <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                      {filteredNasabah.map(n => (
                        <div
                          key={n.id}
                          style={{ padding: '10px 14px', cursor: 'pointer', fontSize: 14, transition: 'background 0.1s', background: nasabahId === n.id ? 'rgba(46,255,126,0.1)' : undefined }}
                          onMouseEnter={e => { if (nasabahId !== n.id) (e.target as HTMLElement).style.background = 'var(--bg-card)' }}
                          onMouseLeave={e => { if (nasabahId !== n.id) (e.target as HTMLElement).style.background = '' }}
                          onClick={() => { setNasabahId(n.id); setShowDropdown(false); setNasabahSearch('') }}
                        >
                          <div style={{ fontWeight: 600 }}>{n.nama}</div>
                          {n.rt_rw && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{n.rt_rw}</div>}
                        </div>
                      ))}
                      {filteredNasabah.length === 0 && (
                        <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>Nasabah tidak ditemukan</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Tanggal Setoran</label>
                <input className="input-field" type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} />
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Catatan (opsional)</label>
              <textarea className="input-field" placeholder="Catatan tambahan..." rows={2} value={catatan} onChange={e => setCatatan(e.target.value)} style={{ resize: 'vertical' }} />
            </div>
          </div>

          {/* Items */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Daftar Sampah</h3>
              <button className="btn-primary" style={{ padding: '8px 14px', fontSize: 13 }} onClick={addItem}>
                <Plus size={14} /> Tambah Item
              </button>
            </div>

            {items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                <PackagePlus size={36} style={{ marginBottom: 12, opacity: 0.3 }} />
                <p style={{ margin: 0, fontSize: 14 }}>Klik "Tambah Item" untuk menambah jenis sampah</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Header */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 140px 120px 40px', gap: 12, padding: '0 4px' }}>
                  {['Jenis Sampah', 'Berat (kg)', 'Harga/Satuan', 'Subtotal', ''].map(h => (
                    <div key={h} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</div>
                  ))}
                </div>
                {items.map(item => {
                  const jenis = jenisList.find(j => j.id === item.jenis_sampah_id)
                  return (
                    <div key={item.tempId} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 140px 120px 40px', gap: 12, alignItems: 'center', background: 'var(--bg-elevated)', borderRadius: 12, padding: '12px 16px' }}>
                      <select
                        className="input-field"
                        style={{ fontSize: 13, padding: '8px 10px' }}
                        value={item.jenis_sampah_id}
                        onChange={e => updateItem(item.tempId, 'jenis_sampah_id', e.target.value)}
                      >
                        {jenisList.map(j => (
                          <option key={j.id} value={j.id}>{j.nama} ({j.kategori})</option>
                        ))}
                      </select>
                      <input
                        className="input-field"
                        type="number"
                        style={{ fontSize: 13, padding: '8px 10px' }}
                        min="0"
                        step="0.1"
                        placeholder="0.0"
                        value={item.berat || ''}
                        onChange={e => updateItem(item.tempId, 'berat', parseFloat(e.target.value) || 0)}
                      />
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Space Mono, monospace' }}>
                        {formatRupiah(item.harga_satuan)}/{jenis?.satuan || 'kg'}
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace' }}>
                        {formatRupiah(item.subtotal)}
                      </div>
                      <button className="btn-danger" style={{ padding: '6px', border: 'none', background: 'none', color: 'var(--danger)' }} onClick={() => removeItem(item.tempId)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Summary */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 700 }}>Ringkasan Setoran</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              {[
                { label: 'Nasabah', value: selectedNasabah?.nama || '-' },
                { label: 'Tanggal', value: tanggal ? new Date(tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }) : '-' },
                { label: 'Jumlah Item', value: `${items.length} jenis` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
                </div>
              ))}

              <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total Berat</span>
                <span style={{ fontSize: 16, fontWeight: 800, fontFamily: 'Space Mono, monospace' }}>{totalBerat.toFixed(2)} kg</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total Nilai</span>
                <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace' }}>{formatRupiah(totalNilai)}</span>
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
              onClick={submit}
              disabled={saving || !nasabahId || items.length === 0}
            >
              {saving ? <div className="spinner" /> : <PackagePlus size={18} />}
              {saving ? 'Menyimpan...' : 'Simpan Setoran'}
            </button>

            <button
              className="btn-secondary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 10 }}
              onClick={() => router.push('/riwayat')}
            >
              Lihat Riwayat
            </button>
          </div>

          {/* Jenis sampah legend */}
          {jenisList.length > 0 && (
            <div className="card" style={{ padding: 20, marginTop: 16 }}>
              <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>Kategori Sampah</h4>
              {(['organik', 'anorganik', 'B3', 'elektronik', 'lainnya'] as const).map(kat => {
                const count = jenisList.filter(j => j.kategori === kat).length
                if (count === 0) return null
                return (
                  <div key={kat} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: kategoriColors[kat] }} />
                      <span style={{ fontSize: 13, textTransform: 'capitalize' }}>{kat}</span>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count} jenis</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .form-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </AppLayout>
  )
}

const kategoriColors: Record<string, string> = {
  organik: 'var(--accent-green)',
  anorganik: 'var(--info)',
  B3: 'var(--danger)',
  elektronik: 'var(--warning)',
  lainnya: 'var(--text-secondary)'
}
