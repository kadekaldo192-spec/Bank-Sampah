'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase, Nasabah } from '@/lib/supabase'
import AppLayout from '@/components/AppLayout'
import Toast from '@/components/Toast'
import { Plus, Search, Edit2, Trash2, User, Phone, MapPin, X, AlertCircle } from 'lucide-react'

export default function NasabahPage() {
  const [data, setData] = useState<Nasabah[]>([])
  const [filtered, setFiltered] = useState<Nasabah[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editItem, setEditItem] = useState<Nasabah | null>(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [form, setForm] = useState({ nama: '', alamat: '', no_hp: '', rt_rw: '' })
  const [fieldError, setFieldError] = useState<{ nama?: string; no_hp?: string }>({})

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data: res } = await supabase.from('nasabah').select('*').order('created_at', { ascending: false })
    setData(res || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(data.filter(n =>
      n.nama.toLowerCase().includes(q) ||
      (n.no_hp || '').includes(q) ||
      (n.rt_rw || '').toLowerCase().includes(q)
    ))
  }, [search, data])

  function openAdd() {
    setForm({ nama: '', alamat: '', no_hp: '', rt_rw: '' })
    setFieldError({})
    setEditItem(null)
    setModal(true)
  }

  function openEdit(n: Nasabah) {
    setForm({ nama: n.nama, alamat: n.alamat || '', no_hp: n.no_hp || '', rt_rw: n.rt_rw || '' })
    setFieldError({})
    setEditItem(n)
    setModal(true)
  }

  // Hanya cek duplikat no HP
  async function cekDuplikat(): Promise<{ no_hp?: string }> {
    const errors: { no_hp?: string } = {}

    if (form.no_hp.trim()) {
      const dupHP = data.find(n =>
        n.no_hp === form.no_hp.trim() &&
        n.id !== editItem?.id
      )
      if (dupHP) {
        errors.no_hp = `No. HP "${form.no_hp}" sudah digunakan oleh ${dupHP.nama}`
      }
    }

    return errors
  }

  async function save() {
    if (!form.nama.trim()) {
      setFieldError({ nama: 'Nama tidak boleh kosong' })
      return
    }

    setSaving(true)
    setFieldError({})

    const errors = await cekDuplikat()
    if (Object.keys(errors).length > 0) {
      setFieldError(errors)
      setSaving(false)
      return
    }

    try {
      if (editItem) {
        const { error } = await supabase
          .from('nasabah')
          .update({ ...form, nama: form.nama.trim(), updated_at: new Date().toISOString() })
          .eq('id', editItem.id)
        if (error) throw error
        setToast({ msg: 'Nasabah berhasil diperbarui', type: 'success' })
      } else {
        const { error } = await supabase
          .from('nasabah')
          .insert({ ...form, nama: form.nama.trim() })
        if (error) throw error
        setToast({ msg: 'Nasabah berhasil ditambahkan', type: 'success' })
      }
      setModal(false)
      fetchData()
    } catch {
      setToast({ msg: 'Terjadi kesalahan saat menyimpan', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  async function hapus(id: string, nama: string) {
    if (!confirm(`Hapus nasabah "${nama}"?`)) return
    const { error } = await supabase.from('nasabah').delete().eq('id', id)
    if (error) {
      setToast({ msg: 'Gagal menghapus nasabah', type: 'error' })
      return
    }
    setToast({ msg: `Nasabah "${nama}" dihapus`, type: 'success' })
    fetchData()
  }

  return (
    <AppLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Data Nasabah</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            Kelola data nasabah bank sampah · {data.length} nasabah terdaftar
          </p>
        </div>
        <button className="btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah Nasabah
        </button>
      </div>

      <div style={{ position: 'relative', marginBottom: 20, maxWidth: 400 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          className="input-field"
          style={{ paddingLeft: 38 }}
          placeholder="Cari nama, no HP, RT/RW..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <User size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p>{search ? 'Nasabah tidak ditemukan' : 'Belum ada data nasabah'}</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nama</th>
                <th>RT/RW</th>
                <th>No. HP</th>
                <th>Alamat</th>
                <th>Bergabung</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((n, i) => (
                <tr key={n.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(46,255,126,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-green)' }}>
                          {n.nama[0]?.toUpperCase()}
                        </span>
                      </div>
                      <span style={{ fontWeight: 600 }}>{n.nama}</span>
                    </div>
                  </td>
                  <td><span style={{ color: 'var(--text-secondary)' }}>{n.rt_rw || '-'}</span></td>
                  <td>
                    {n.no_hp ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Phone size={13} color="var(--text-muted)" />
                        <span style={{ fontSize: 13 }}>{n.no_hp}</span>
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                  </td>
                  <td style={{ maxWidth: 200 }}>
                    {n.alamat ? (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                        <MapPin size={13} color="var(--text-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {n.alamat}
                        </span>
                      </div>
                    ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {new Date(n.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openEdit(n)}>
                        <Edit2 size={13} /> Edit
                      </button>
                      <button className="btn-danger" onClick={() => hapus(n.id, n.nama)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" style={{ width: '100%', maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: 24, borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                {editItem ? 'Edit Nasabah' : 'Tambah Nasabah'}
              </h2>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Nama Lengkap *
                </label>
                <input
                  className="input-field"
                  placeholder="Nama nasabah"
                  value={form.nama}
                  onChange={e => {
                    setForm(f => ({ ...f, nama: e.target.value }))
                    setFieldError(fe => ({ ...fe, nama: undefined }))
                  }}
                  style={{ borderColor: fieldError.nama ? 'var(--danger)' : undefined }}
                />
                {fieldError.nama && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: 'var(--danger)' }}>
                    <AlertCircle size={13} /> {fieldError.nama}
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  RT/RW
                </label>
                <input
                  className="input-field"
                  placeholder="Contoh: RT 01/RW 03"
                  value={form.rt_rw}
                  onChange={e => setForm(f => ({ ...f, rt_rw: e.target.value }))}
                />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  No. HP
                </label>
                <input
                  className="input-field"
                  placeholder="08xxxxxxxxxx"
                  value={form.no_hp}
                  onChange={e => {
                    setForm(f => ({ ...f, no_hp: e.target.value }))
                    setFieldError(fe => ({ ...fe, no_hp: undefined }))
                  }}
                  style={{ borderColor: fieldError.no_hp ? 'var(--danger)' : undefined }}
                />
                {fieldError.no_hp && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 12, color: 'var(--danger)' }}>
                    <AlertCircle size={13} /> {fieldError.no_hp}
                  </div>
                )}
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Alamat
                </label>
                <textarea
                  className="input-field"
                  placeholder="Alamat lengkap"
                  rows={3}
                  value={form.alamat}
                  onChange={e => setForm(f => ({ ...f, alamat: e.target.value }))}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setModal(false)}>Batal</button>
              <button
                className="btn-primary"
                onClick={save}
                disabled={saving || !form.nama.trim()}
              >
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