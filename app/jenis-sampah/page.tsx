'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase, JenisSampah } from '@/lib/supabase'
import AppLayout from '@/components/AppLayout'
import Toast from '@/components/Toast'
import { Plus, Edit2, Trash2, Recycle, X } from 'lucide-react'

const formatRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

const KATEGORI = ['organik', 'anorganik', 'B3', 'elektronik', 'lainnya'] as const
const SATUAN = ['kg', 'liter', 'unit', 'buah'] as const

const kategoriColor: Record<string, { bg: string; text: string }> = {
  organik: { bg: 'rgba(46,255,126,0.1)', text: 'var(--accent-green)' },
  anorganik: { bg: 'rgba(64,200,255,0.1)', text: 'var(--info)' },
  B3: { bg: 'rgba(255,77,109,0.1)', text: 'var(--danger)' },
  elektronik: { bg: 'rgba(255,179,64,0.1)', text: 'var(--warning)' },
  lainnya: { bg: 'rgba(138,173,150,0.1)', text: 'var(--text-secondary)' },
}

export default function JenisSampahPage() {
  const [data, setData] = useState<JenisSampah[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editItem, setEditItem] = useState<JenisSampah | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [filterKat, setFilterKat] = useState('semua')
  const [form, setForm] = useState({ nama: '', kategori: 'anorganik', satuan: 'kg', harga_per_satuan: '' })

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data: res } = await supabase.from('jenis_sampah').select('*').order('kategori,nama')
    setData(res || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  const filtered = filterKat === 'semua' ? data : data.filter(j => j.kategori === filterKat)

  function openAdd() { setForm({ nama: '', kategori: 'anorganik', satuan: 'kg', harga_per_satuan: '' }); setEditItem(null); setModal(true) }
  function openEdit(j: JenisSampah) { setForm({ nama: j.nama, kategori: j.kategori, satuan: j.satuan, harga_per_satuan: String(j.harga_per_satuan) }); setEditItem(j); setModal(true) }

  async function save() {
    if (!form.nama.trim()) return
    setSaving(true)
    const payload = { nama: form.nama, kategori: form.kategori as any, satuan: form.satuan, harga_per_satuan: parseFloat(form.harga_per_satuan) || 0 }
    try {
      if (editItem) {
        const { error } = await supabase.from('jenis_sampah').update(payload).eq('id', editItem.id)
        if (error) throw error
        setToast({ msg: 'Jenis sampah diperbarui', type: 'success' })
      } else {
        const { error } = await supabase.from('jenis_sampah').insert(payload)
        if (error) throw error
        setToast({ msg: 'Jenis sampah ditambahkan', type: 'success' })
      }
      setModal(false)
      fetch()
    } catch { setToast({ msg: 'Terjadi kesalahan', type: 'error' }) }
    finally { setSaving(false) }
  }

  async function hapus(id: string) {
    if (!confirm('Hapus jenis sampah ini?')) return
    const { error } = await supabase.from('jenis_sampah').delete().eq('id', id)
    if (error) { setToast({ msg: 'Gagal menghapus', type: 'error' }); return }
    setToast({ msg: 'Berhasil dihapus', type: 'success' })
    fetch()
  }

  return (
    <AppLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Jenis Sampah</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Kelola jenis sampah dan harga per satuan</p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah Jenis
        </button>
      </div>

      {/* Category filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['semua', ...KATEGORI].map(k => (
          <button
            key={k}
            onClick={() => setFilterKat(k)}
            style={{
              padding: '6px 16px', borderRadius: 100,
              border: `1px solid ${filterKat === k ? (kategoriColor[k]?.text || 'var(--accent-green)') : 'var(--border)'}`,
              background: filterKat === k ? (kategoriColor[k]?.bg || 'rgba(46,255,126,0.1)') : 'transparent',
              color: filterKat === k ? (kategoriColor[k]?.text || 'var(--accent-green)') : 'var(--text-secondary)',
              fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif',
              textTransform: 'capitalize', transition: 'all 0.2s'
            }}
          >
            {k === 'semua' ? `Semua (${data.length})` : `${k} (${data.filter(d => d.kategori === k).length})`}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filtered.map(j => {
            const col = kategoriColor[j.kategori] || kategoriColor.lainnya
            return (
              <div key={j.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ padding: '3px 12px', borderRadius: 100, fontSize: 11, fontWeight: 700, background: col.bg, color: col.text, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {j.kategori}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-secondary" style={{ padding: '5px 8px', fontSize: 12 }} onClick={() => openEdit(j)}><Edit2 size={13} /></button>
                    <button className="btn-danger" style={{ padding: '5px 8px' }} onClick={() => hapus(j.id)}><Trash2 size={13} /></button>
                  </div>
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{j.nama}</div>
                <div style={{ fontSize: 14, color: 'var(--accent-green)', fontWeight: 700, fontFamily: 'Space Mono, monospace' }}>
                  {formatRupiah(j.harga_per_satuan)}
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 400 }}>/{j.satuan}</span>
                </div>
              </div>
            )
          })}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <Recycle size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
              <p>Tidak ada jenis sampah untuk kategori ini</p>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" style={{ width: '100%', maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{editItem ? 'Edit Jenis Sampah' : 'Tambah Jenis Sampah'}</h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={20} /></button>
            </div>
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Nama Jenis Sampah *</label>
                <input className="input-field" placeholder="Contoh: Botol Plastik PET" value={form.nama} onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Kategori</label>
                  <select className="input-field" value={form.kategori} onChange={e => setForm(f => ({ ...f, kategori: e.target.value }))}>
                    {KATEGORI.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Satuan</label>
                  <select className="input-field" value={form.satuan} onChange={e => setForm(f => ({ ...f, satuan: e.target.value }))}>
                    {SATUAN.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>Harga per Satuan (Rp)</label>
                <input className="input-field" type="number" placeholder="0" min="0" value={form.harga_per_satuan} onChange={e => setForm(f => ({ ...f, harga_per_satuan: e.target.value }))} />
              </div>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setModal(false)}>Batal</button>
              <button className="btn-primary" onClick={save} disabled={saving || !form.nama.trim()}>
                {saving ? <div className="spinner" /> : null}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
