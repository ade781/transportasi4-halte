import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const MapExplorer = lazy(() => import('./pages/MapExplorer'))
const RouteRecommendation = lazy(() => import('./pages/RouteRecommendation'))
const ClusterAnalysis = lazy(() => import('./pages/ClusterAnalysis'))
const AssociationRules = lazy(() => import('./pages/AssociationRules'))
const About = lazy(() => import('./pages/about'))

function PageLoader() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="w-1.5 h-6 rounded-full"
            style={{ background: 'var(--accent)', animation: 'pulse-dot 1s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="w-full h-full flex items-center justify-center flex-col gap-4">
      <div className="text-7xl font-bold font-mono" style={{ color: 'var(--border)' }}>404</div>
      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Halaman tidak ditemukan</div>
      <a href="/" className="text-sm px-4 py-2 rounded-lg transition-all"
        style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(74,158,255,0.3)' }}>
        ← Kembali ke Dashboard
      </a>
    </div>
  )
}

const SL = ({ children }) => <Suspense fallback={<PageLoader />}>{children}</Suspense>

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<SL><Dashboard /></SL>} />
        <Route path="/map" element={<SL><MapExplorer /></SL>} />
        <Route path="/recommend" element={<SL><RouteRecommendation /></SL>} />
        <Route path="/clusters" element={<SL><ClusterAnalysis /></SL>} />
        <Route path="/rules" element={<SL><AssociationRules /></SL>} />
        <Route path="/about/*" element={<SL><About /></SL>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
