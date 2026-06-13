'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase-browser'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Leaf, LogIn, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        router.push('/')
        router.refresh()
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { nama },
            emailRedirectTo: `${window.location.origin}/`
          }
        })
        if (error) throw error
        setSuccess('Akun berhasil dibuat! Cek email untuk verifikasi, lalu login.')
        setMode('login')
      }
    } catch (err: any) {
      const msg = err?.message || 'Terjadi kesalahan'
      if (msg.includes('Invalid login credentials')) setError('Email atau password salah')
      else if (msg.includes('User already registered')) setError('Email sudah terdaftar, silakan login')
      else if (msg.includes('Password should be')) setError('Password minimal 6 karakter')
      else setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      backgroundImage: `
        radial-gradient(ellipse at 15% 50%, rgba(46, 255, 126, 0.06) 0%, transparent 55%),
        radial-gradient(ellipse at 85% 20%, rgba(16, 185, 129, 0.05) 0%, transparent 50%)
      `
    }}>
      {/* Left panel — branding */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px',
        borderRight: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        position: 'relative',
        overflow: 'hidden'
      }} className="login-left">
        {/* Decorative circles */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', border: '1px solid var(--border)', opacity: 0.5 }} />
        <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', border: '1px solid var(--border-bright)', opacity: 0.4 }} />
        <div style={{ position: 'absolute', bottom: -100, left: -60, width: 280, height: 280, borderRadius: '50%', border: '1px solid var(--border)', opacity: 0.3 }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 60 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'rgba(46, 255, 126, 0.15)',
              border: '1px solid rgba(46, 255, 126, 0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 20px rgba(46, 255, 126, 0.1)'
            }}>
              <Leaf size={24} color="var(--accent-green)" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>Bank Sampah</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sistem Pencatatan Digital</div>
            </div>
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15, color: 'var(--text-primary)', marginBottom: 20, letterSpacing: '-0.02em' }}>
            Kelola Setoran<br />
            <span style={{ color: 'var(--accent-green)' }}>Sampah</span> dengan<br />
            Mudah & Cepat
          </h1>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 360, margin: 0 }}>
            Platform pencatatan setoran sampah terintegrasi untuk bank sampah. Pantau nasabah, lacak setoran, dan lihat laporan secara real-time.
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 32, marginTop: 48 }}>
            {[
              { label: 'Jenis Sampah', value: '14+' },
              { label: 'Kategori', value: '5' },
              { label: 'Laporan', value: 'Real-time' },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-green)', fontFamily: 'Space Mono, monospace' }}>{value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width: 480,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '60px 48px',
        flexShrink: 0
      }} className="login-right">
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 8px', color: 'var(--text-primary)' }}>
            {mode === 'login' ? 'Selamat Datang 👋' : 'Buat Akun Baru'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
            {mode === 'login'
              ? 'Masuk untuk mengelola data setoran sampah'
              : 'Daftarkan akun admin bank sampah Anda'}
          </p>
        </div>

        {/* Tab switcher */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-elevated)',
          borderRadius: 12,
          padding: 4,
          marginBottom: 28,
          border: '1px solid var(--border)'
        }}>
          {(['login', 'register'] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); setSuccess('') }}
              style={{
                flex: 1,
                padding: '9px',
                borderRadius: 9,
                border: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                transition: 'all 0.2s',
                background: mode === m ? 'var(--bg-card)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.3)' : 'none'
              }}
            >
              {m === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          ))}
        </div>

        {/* Error / Success alert */}
        {error && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            background: 'rgba(255,77,109,0.08)',
            border: '1px solid rgba(255,77,109,0.25)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20, fontSize: 14
          }}>
            <AlertCircle size={16} color="var(--danger)" style={{ flexShrink: 0, marginTop: 1 }} />
            <span style={{ color: 'var(--danger)' }}>{error}</span>
          </div>
        )}
        {success && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            background: 'rgba(46,255,126,0.08)',
            border: '1px solid rgba(46,255,126,0.25)',
            borderRadius: 10, padding: '12px 14px', marginBottom: 20, fontSize: 14
          }}>
            <span style={{ color: 'var(--accent-green)' }}>✓ {success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>
                Nama Lengkap
              </label>
              <input
                className="input-field"
                type="text"
                placeholder="Nama admin / petugas"
                value={nama}
                onChange={e => setNama(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 7 }}>
              Alamat Email
            </label>
            <input
              className="input-field"
              type="email"
              placeholder="contoh@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Password
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => handleForgotPassword(email, supabase)}
                  style={{ fontSize: 12, color: 'var(--accent-green)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  Lupa password?
                </button>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <input
                className="input-field"
                type={showPass ? 'text' : 'password'}
                placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', padding: 0
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {mode === 'register' && (
              <div style={{ marginTop: 6 }}>
                <PasswordStrength password={password} />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}
          >
            {loading ? (
              <div className="spinner" />
            ) : (
              <LogIn size={18} />
            )}
            {loading
              ? (mode === 'login' ? 'Masuk...' : 'Mendaftar...')
              : (mode === 'login' ? 'Masuk ke Aplikasi' : 'Buat Akun')}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-muted)' }}>
          {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setSuccess('') }}
            style={{ color: 'var(--accent-green)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {mode === 'login' ? 'Daftar sekarang' : 'Masuk'}
          </button>
        </p>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .login-left { display: none !important; }
          .login-right { width: 100% !important; padding: 40px 24px !important; }
        }
      `}</style>
    </div>
  )
}

// Password strength indicator
function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 6,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const colors = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--accent-green)', 'var(--accent-green)']
  const labels = ['', 'Lemah', 'Lemah', 'Sedang', 'Kuat']

  if (!password) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ display: 'flex', gap: 3, flex: 1 }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} style={{
            height: 3, flex: 1, borderRadius: 2,
            background: i <= score ? colors[score] : 'var(--border)',
            transition: 'background 0.3s'
          }} />
        ))}
      </div>
      <span style={{ fontSize: 11, color: colors[score], fontWeight: 600, minWidth: 40 }}>{labels[score]}</span>
    </div>
  )
}

// Forgot password handler
async function handleForgotPassword(email: string, supabase: any) {
  if (!email) {
    alert('Isi email terlebih dahulu')
    return
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  })
  if (error) alert('Gagal kirim email: ' + error.message)
  else alert('Link reset password telah dikirim ke ' + email)
}