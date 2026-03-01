import { NavLink, useLocation } from 'react-router-dom'
import { Bus, LayoutDashboard, MapPinned, Route, GitBranch, Network, BookOpen, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'

const NAV_ITEMS = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/map', label: 'Peta', icon: MapPinned },
    { to: '/recommend', label: 'Rekomendasi', icon: Route },
    { to: '/clusters', label: 'Klaster', icon: GitBranch },
    { to: '/rules', label: 'Asosiasi', icon: Network },
    { to: '/halte', label: 'Halte', icon: MapPin },
    { to: '/about', label: 'Tentang', icon: BookOpen },
]

export default function Navbar() {
    const location = useLocation()
    const [time, setTime] = useState(new Date())

    useEffect(() => {
        const t = setInterval(() => setTime(new Date()), 1000)
        return () => clearInterval(t)
    }, [])

    const timeStr = time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    return (
        <nav className="shrink-0 flex items-center justify-between px-4 py-2 z-50"
            style={{ background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }}>
            {/* Branding */}
            <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-7 h-7 rounded-md"
                    style={{ background: 'var(--accent-dim)', border: '1px solid var(--border)' }}>
                    <Bus size={15} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                    <div className="text-sm font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
                        TransJKT Navigator
                    </div>
                    <div className="text-[9px] tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        GMM + ARM · Analisa Mobilitas
                    </div>
                </div>
            </div>

            {/* Nav links */}
            <div className="flex items-center gap-0.5">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                    const isActive = to === '/about'
                        ? location.pathname.startsWith('/about')
                        : location.pathname === to
                    return (
                        <NavLink
                            key={to}
                            to={to}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150"
                            style={{
                                background: isActive ? 'var(--accent-dim)' : 'transparent',
                                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                                borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                            }}
                        >
                            <Icon size={13} />
                            <span className="hidden lg:inline">{label}</span>
                        </NavLink>
                    )
                })}
            </div>

            {/* Clock */}
            <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                {timeStr}
            </div>
        </nav>
    )
}
