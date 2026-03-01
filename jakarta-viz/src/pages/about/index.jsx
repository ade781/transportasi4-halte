import { useState, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ListOrdered, Database, Layers, GitBranch, Cpu, BarChart2,
    Target, Network, TrendingUp, FlaskConical, FileText,
    ChevronLeft, ChevronRight, BookOpen,
} from 'lucide-react'

/* lazy-load each step page for code-splitting */
const Step01 = lazy(() => import('./Step01Pipeline'))
const Step02 = lazy(() => import('./Step02Data'))
const Step03 = lazy(() => import('./Step03Features'))
const Step04 = lazy(() => import('./Step04GMM'))
const Step05 = lazy(() => import('./Step05EM'))
const Step06 = lazy(() => import('./Step06BIC'))
const Step07 = lazy(() => import('./Step07Clusters'))
const Step08 = lazy(() => import('./Step08ARM'))
const Step09 = lazy(() => import('./Step09Metrics'))
const Step10 = lazy(() => import('./Step10Example'))
const Step11 = lazy(() => import('./Step11Interpretation'))

const STEPS = [
    { path: '1-alur', label: '1. Alur Penelitian', icon: ListOrdered, color: '#06b6d4', element: <Step01 /> },
    { path: '2-data', label: '2. Data & Preprocessing', icon: Database, color: '#10b981', element: <Step02 /> },
    { path: '3-fitur', label: '3. Fitur & Z-Score', icon: Layers, color: '#8b5cf6', element: <Step03 /> },
    { path: '4-gmm', label: '4. Cara Kerja GMM', icon: GitBranch, color: '#3b82f6', element: <Step04 /> },
    { path: '5-em', label: '5. Algoritma EM', icon: Cpu, color: '#06b6d4', element: <Step05 /> },
    { path: '6-bic', label: '6. BIC & K=5', icon: BarChart2, color: '#f59e0b', element: <Step06 /> },
    { path: '7-klaster', label: '7. 5 Klaster', icon: Target, color: '#10b981', element: <Step07 /> },
    { path: '8-arm', label: '8. FP-Growth ARM', icon: Network, color: '#8b5cf6', element: <Step08 /> },
    { path: '9-metrik', label: '9. Support, Conf, Lift', icon: TrendingUp, color: '#f59e0b', element: <Step09 /> },
    { path: '10-contoh', label: '10. Contoh ARM', icon: FlaskConical, color: '#06b6d4', element: <Step10 /> },
    { path: '11-interpretasi', label: '11. Rekomendasi Rute', icon: FileText, color: '#10b981', element: <Step11 /> },
]

function MiniLoader() {
    return (
        <div className="flex items-center justify-center py-20">
            <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-4 rounded-full"
                        style={{ background: 'var(--accent)', animation: 'pulse-dot 1s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
            </div>
        </div>
    )
}

/* ─── sidebar navigation ─── */
function Sidebar({ collapsed, setCollapsed }) {
    const location = useLocation()
    const currentPath = location.pathname.split('/about/')[1] || ''

    return (
        <motion.aside
            animate={{ width: collapsed ? 48 : 220 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="shrink-0 h-full overflow-y-auto overflow-x-hidden flex flex-col"
            style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}>

            {/* header */}
            <div className="flex items-center justify-between px-3 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                {!collapsed && (
                    <div className="flex items-center gap-2 min-w-0">
                        <BookOpen size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                        <span className="text-[11px] font-bold truncate" style={{ color: 'var(--text-primary)' }}>Tentang Penelitian</span>
                    </div>
                )}
                <button onClick={() => setCollapsed(c => !c)}
                    className="p-1 rounded hover:bg-white/5 shrink-0" style={{ color: 'var(--text-muted)' }}>
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </div>

            {/* nav items */}
            <nav className="flex-1 py-2 space-y-0.5 px-1.5">
                {STEPS.map(({ path, label, icon: Icon, color }) => {
                    const isActive = currentPath === path || currentPath.startsWith(path + '/')
                    return (
                        <NavLink key={path} to={`/about/${path}`}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] transition-all duration-150 group relative"
                            style={{
                                background: isActive ? `${color}15` : 'transparent',
                                color: isActive ? color : 'var(--text-muted)',
                                borderLeft: isActive ? `2px solid ${color}` : '2px solid transparent',
                            }}>
                            <Icon size={13} className="shrink-0" />
                            {!collapsed && <span className="truncate font-medium">{label}</span>}
                            {collapsed && (
                                <div className="absolute left-12 top-1/2 -translate-y-1/2 px-2 py-1 rounded text-[10px] font-medium
                                    opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap"
                                    style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
                                    {label}
                                </div>
                            )}
                        </NavLink>
                    )
                })}
            </nav>

            {/* progress indicator */}
            {!collapsed && (
                <div className="px-3 py-3" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="text-[10px] mb-1.5" style={{ color: 'var(--text-muted)' }}>Progres Baca</div>
                    <div className="flex gap-0.5">
                        {STEPS.map(({ path, color }) => {
                            const visited = currentPath === path
                            return (
                                <div key={path} className="h-1 flex-1 rounded-full transition-colors"
                                    style={{ background: visited ? color : 'var(--border)' }} />
                            )
                        })}
                    </div>
                </div>
            )}
        </motion.aside>
    )
}

/* ─── bottom navigation (prev / next step) ─── */
function BottomNav() {
    const location = useLocation()
    const currentPath = location.pathname.split('/about/')[1] || ''
    const idx = STEPS.findIndex(s => s.path === currentPath)
    const prev = idx > 0 ? STEPS[idx - 1] : null
    const next = idx < STEPS.length - 1 ? STEPS[idx + 1] : null

    return (
        <div className="flex items-center justify-between pt-6 pb-2 mt-4" style={{ borderTop: '1px solid var(--border)' }}>
            {prev ? (
                <NavLink to={`/about/${prev.path}`}
                    className="flex items-center gap-2 text-[12px] px-3 py-2 rounded-lg transition-colors hover:bg-white/[0.03]"
                    style={{ color: prev.color, border: `1px solid ${prev.color}30` }}>
                    <ChevronLeft size={13} />
                    <span className="font-medium">{prev.label}</span>
                </NavLink>
            ) : <div />}
            {next ? (
                <NavLink to={`/about/${next.path}`}
                    className="flex items-center gap-2 text-[12px] px-3 py-2 rounded-lg transition-colors hover:bg-white/[0.03]"
                    style={{ color: next.color, background: `${next.color}10`, border: `1px solid ${next.color}30` }}>
                    <span className="font-medium">{next.label}</span>
                    <ChevronRight size={13} />
                </NavLink>
            ) : <div />}
        </div>
    )
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN LAYOUT
   ═══════════════════════════════════════════════════════════════════ */
export default function About() {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div className="h-full flex overflow-hidden">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

            <main className="flex-1 overflow-y-auto">
                <div className="max-w-3xl mx-auto px-5 py-6">
                    <Suspense fallback={<MiniLoader />}>
                        <AnimatePresence mode="wait">
                            <Routes>
                                <Route index element={<Navigate to="1-alur" replace />} />
                                {STEPS.map(({ path, element }) => (
                                    <Route key={path} path={path} element={element} />
                                ))}
                                <Route path="*" element={<Navigate to="1-alur" replace />} />
                            </Routes>
                        </AnimatePresence>
                    </Suspense>

                    <BottomNav />

                    <div className="text-center text-[10px] py-3" style={{ color: 'var(--text-muted)' }}>
                        TransJKT Navigator · Visualisasi Interaktif Thesis GMM + ARM · 2025–2026
                    </div>
                </div>
            </main>
        </div>
    )
}
