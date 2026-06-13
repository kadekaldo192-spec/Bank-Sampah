'use client'
import Sidebar from '@/components/Sidebar'

export default function AppLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ 
        flex: 1, 
        marginLeft: 240,
        minHeight: '100vh',
        padding: '32px',
        maxWidth: 'calc(100vw - 240px)'
      }} className="main-content">
        {title && (
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
            {title}
          </h1>
        )}
        {children}
      </main>
      <style>{`
        @media (max-width: 768px) {
          .main-content { 
            margin-left: 0 !important; 
            max-width: 100vw !important; 
            padding: 16px !important; 
            padding-top: 64px !important; 
          }
        }
      `}</style>
    </div>
  )
}