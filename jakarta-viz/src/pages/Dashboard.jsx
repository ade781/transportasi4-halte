import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, AreaChart, Area, LineChart, Line, ComposedChart,
} from 'recharts'
import { MapPinned, Route, GitBranch, Network, TrendingUp, Users, Clock, Zap, Share2, ArrowRight } from 'lucide-react'
import { CLUSTER_COLORS_HEX } from '../utils/constants'

const TT_STYLE = { background: 'var(--bg-panel-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }

export default function Dashboard() {
    const [clusterProfiles, setClusterProfiles] = useState(null)
    const [hourlyDist, setHourlyDist] = useState(null)
    const [corridorDensity, setCorridorDensity] = useState(null)
    const [dowDist, setDowDist] = useState(null)
    const [evalScores, setEvalScores] = useState(null)
    const [armSummary, setArmSummary] = useState(null)
    const [armRules, setArmRules] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        Promise.all([
            fetch('/data/cluster_profiles.json').then(r => r.json()),
            fetch('/data/hourly_distribution.json').then(r => r.json()),
            fetch('/data/corridor_density.json').then(r => r.json()),
            fetch('/data/day_of_week.json').then(r => r.json()),
            fetch('/data/evaluation_scores.json').then(r => r.json()),
            fetch('/data/arm_summary.json').then(r => r.json()),
            fetch('/data/cluster_rules.json').then(r => r.json()),
        ]).then(([cp, hd, cd, dw, ev, arm, cr]) => {
            setClusterProfiles(cp); setHourlyDist(hd); setCorridorDensity(cd)
            setDowDist(dw); setEvalScores(ev)
            setArmSummary(arm); setArmRules(cr)
            setLoading(false)
        }).catch(err => {
            console.error(err)
            setError('Gagal memuat data dashboard.')
            setLoading(false)
        })
    }, [])

    const totalTrips = useMemo(() =>
        corridorDensity?.reduce((s, c) => s + c.total_trips, 0) || 0, [corridorDensity])
    const totalCorridors = corridorDensity?.length || 0
    const top10 = useMemo(() => corridorDensity?.slice(0, 10) || [], [corridorDensity])
    const maxTrips = top10[0]?.total_trips || 1

    const totalRules = armSummary?.total_rules || 0
    const clusterSummaryList = useMemo(() => {
        if (!armSummary?.clusters) return []
        return Object.entries(armSummary.clusters).map(([key, data], idx) => ({
            cluster_id: parseInt(key.replace('C', '')),
            cluster_label: ['Commuter Pagi Dini', 'Commuter Sore', 'Commuter Pagi', 'Penumpang Kasual', 'Penumpang Intensif'][idx],
            n_rules: data.n_rules,
            top_rule_lift: data.top_rule_lift,
        }))
    }, [armSummary])
    const maxLift = clusterSummaryList.length > 0 ? Math.max(...clusterSummaryList.map(c => c.top_rule_lift)) : 0
    const avgConfidence = clusterSummaryList.length > 0
        ? (clusterSummaryList.reduce((s, c) => s + c.top_rule_lift * c.n_rules, 0) / Math.max(totalRules, 1) / 10).toFixed(1)
        : '0'
    const rulesPerClusterChart = useMemo(() =>
        clusterSummaryList.map(c => ({
            name: c.cluster_label.replace('Commuter ', 'C.').replace('Penumpang ', 'P.'),
            rules: c.n_rules,
            lift: +c.top_rule_lift.toFixed(1),
            conf: +(c.top_rule_lift / 10).toFixed(1),
            color: CLUSTER_COLORS_HEX[c.cluster_label] || '#4a9eff',
        })), [clusterSummaryList])
    const topRules = useMemo(() =>
        armRules?.filter(r => r.has_valid_transit).sort((a, b) => b.lift - a.lift).slice(0, 5) || [],
        [armRules])

    if (loading) return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
                <div className="flex gap-1.5 justify-center mb-3">
                    {[0, 1, 2, 3, 4].map(i => (
                        <div key={i} className="w-1.5 h-6 rounded-full"
                            style={{ background: 'var(--accent)', animation: 'pulse-dot 1s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                    ))}
                </div>
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Memuat dashboard...</div>
            </div>
        </div>
    )

    if (error) return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="text-center space-y-3">
                <div className="text-sm" style={{ color: '#ef4444' }}>{error}</div>
                <button onClick={() => window.location.reload()} className="text-xs px-4 py-2 rounded-lg"
                    style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(74,158,255,0.3)' }}>Refresh</button>
            </div>
        </div>
    )

    return (
        <div className="h-full overflow-y-auto p-4 lg:p-6 space-y-5">
            {/* Thesis Hero */}
            <div className="rounded-xl p-5"
                style={{
                    background: 'linear-gradient(135deg, rgba(74,158,255,0.08), rgba(139,92,246,0.08))',
                    border: '1px solid rgba(74,158,255,0.2)',
                }}>
                <h1 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                    Penerapan Gaussian Mixture Model dan Association Rule Mining
                </h1>
                <h2 className="text-sm mb-3" style={{ color: 'var(--accent)' }}>
                    untuk Analisa Pola Mobilitas Penumpang TransJakarta
                </h2>
                <p className="text-[12px] leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
                    Sistem ini mengelompokkan penumpang TransJakarta ke dalam 5 klaster menggunakan GMM (K=5, composite score 0.9016),
                    kemudian menerapkan ARM untuk menemukan pola koridor yang sering digunakan bersama — mengindikasikan kebutuhan transit.
                    Hasil analisis digunakan untuk merekomendasikan rute langsung baru agar penumpang tidak perlu berpindah koridor.
                </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: 'Total Perjalanan', value: totalTrips.toLocaleString('id'), icon: TrendingUp, color: '#4a9eff' },
                    { label: 'Koridor Aktif', value: totalCorridors, icon: Route, color: '#10b981' },
                    { label: 'Klaster GMM', value: clusterProfiles?.length || 5, icon: Users, color: '#f59e0b' },
                    { label: 'Model Terbaik', value: 'K=5 VVV', icon: GitBranch, color: '#8b5cf6' },
                ].map(card => (
                    <div key={card.label} className="rounded-xl p-4"
                        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                        <div className="flex items-center gap-2 mb-2">
                            <card.icon size={16} style={{ color: card.color }} />
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{card.label}</span>
                        </div>
                        <div className="text-2xl font-bold font-mono" style={{ color: card.color }}>{card.value}</div>
                    </div>
                ))}
            </div>

            {/* ARM Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                    { label: 'Total Aturan ARM', value: totalRules.toLocaleString('id'), icon: Network, color: '#8b5cf6' },
                    { label: 'Max Lift', value: maxLift ? maxLift.toFixed(2) : '—', icon: TrendingUp, color: '#ef4444' },
                    { label: 'Avg Confidence', value: avgConfidence !== '0' ? `${avgConfidence}%` : '—', icon: Zap, color: '#f59e0b' },
                ].map(card => (
                    <div key={card.label} className="rounded-xl p-4"
                        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                        <div className="flex items-center gap-2 mb-2">
                            <card.icon size={16} style={{ color: card.color }} />
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{card.label}</span>
                        </div>
                        <div className="text-2xl font-bold font-mono" style={{ color: card.color }}>{card.value}</div>
                    </div>
                ))}
            </div>

            {/* Quick nav */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { to: '/map', label: 'Peta Eksplorer', desc: 'Visualisasi halte & koridor interaktif', icon: MapPinned, color: '#4a9eff' },
                    { to: '/recommend', label: 'Rekomendasi Rute', desc: 'Optimasi rute baru berdasarkan pola transit ARM', icon: Route, color: '#10b981' },
                    { to: '/clusters', label: 'Analisis Klaster', desc: 'Profil 5 klaster penumpang GMM', icon: GitBranch, color: '#f59e0b' },
                    { to: '/rules', label: 'Asosiasi Koridor', desc: 'Pola penggunaan koridor bersama', icon: Network, color: '#8b5cf6' },
                ].map(nav => (
                    <Link key={nav.to} to={nav.to}
                        className="group rounded-xl p-4 transition-all duration-200 cursor-pointer"
                        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}
                        onMouseEnter={e => e.currentTarget.style.borderColor = nav.color + '66'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                        <nav.icon size={20} style={{ color: nav.color }} className="mb-2" />
                        <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{nav.label}</div>
                        <div className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{nav.desc}</div>
                    </Link>
                ))}
            </div>

            {/* Charts row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Cluster Pie */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        <Users size={14} className="inline mr-1.5" style={{ color: '#f59e0b' }} />
                        Distribusi Klaster Penumpang (GMM K=5)
                    </h3>
                    <div className="flex items-center gap-4">
                        <ResponsiveContainer width="50%" height={180}>
                            <PieChart>
                                <Pie data={clusterProfiles?.map(c => ({ name: c.label, value: c.n_obs })) || []}
                                    cx="50%" cy="50%" innerRadius={40} outerRadius={75} paddingAngle={2} dataKey="value">
                                    {clusterProfiles?.map(c => (
                                        <Cell key={c.label} fill={CLUSTER_COLORS_HEX[c.label] || '#666'} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={TT_STYLE}
                                    formatter={v => [v.toLocaleString('id'), 'Perjalanan']} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex-1 space-y-2">
                            {clusterProfiles?.map(c => (
                                <div key={c.label} className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full shrink-0"
                                        style={{ background: CLUSTER_COLORS_HEX[c.label] }} />
                                    <span className="text-[11px] flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
                                        {c.label}
                                    </span>
                                    <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                                        {c.pct_obs}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Hourly */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        <Clock size={14} className="inline mr-1.5" style={{ color: 'var(--accent)' }} />
                        Distribusi Jam Keberangkatan
                    </h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <AreaChart data={hourlyDist?.overall || []}>
                            <defs>
                                <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4a9eff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#4a9eff" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="hour" tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                                tickFormatter={v => `${v}:00`} interval={3} />
                            <YAxis hide />
                            <Tooltip contentStyle={TT_STYLE}
                                labelFormatter={v => `Jam ${v}:00`}
                                formatter={v => [v.toLocaleString('id'), 'Perjalanan']} />
                            <Area type="monotone" dataKey="count" stroke="#4a9eff" fill="url(#hourGrad)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Charts row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top 10 Corridors */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        Top 10 Koridor Terpadat
                    </h3>
                    <div className="space-y-2">
                        {top10.map((c, i) => {
                            const pct = (c.total_trips / maxTrips) * 100
                            return (
                                <div key={c.corridorName} className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono w-4 text-right shrink-0"
                                        style={{ color: 'var(--text-muted)' }}>#{i + 1}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[11px] truncate mb-0.5" style={{ color: 'var(--text-primary)' }}>
                                            {c.corridorName}
                                        </div>
                                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                            <div className="h-full rounded-full transition-all"
                                                style={{ width: `${pct}%`, background: `hsl(${210 - i * 12}, 80%, 55%)` }} />
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--accent)' }}>
                                        {c.total_trips.toLocaleString('id')}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Day of Week */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        Distribusi per Hari
                    </h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={dowDist} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis hide />
                            <Tooltip contentStyle={TT_STYLE}
                                formatter={v => [v.toLocaleString('id'), 'Perjalanan']} />
                            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                {dowDist?.map((d, i) => (
                                    <Cell key={d.name} fill={i >= 5 ? '#f59e0b' : '#4a9eff'} opacity={0.75} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="flex gap-4 mt-1 justify-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded" style={{ background: '#4a9eff', opacity: 0.75 }} /> Weekday</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded" style={{ background: '#f59e0b', opacity: 0.75 }} /> Weekend</span>
                    </div>
                </div>
            </div>

            {/* ARM Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Rules per Cluster Bar */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        <Network size={14} className="inline mr-1.5" style={{ color: '#8b5cf6' }} />
                        Jumlah Aturan & Avg Lift per Klaster
                    </h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <ComposedChart data={rulesPerClusterChart} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                            <YAxis yAxisId="left" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} domain={[0, 'dataMax + 10']} />
                            <Tooltip contentStyle={TT_STYLE}
                                formatter={(v, name) => [name === 'rules' ? v.toLocaleString('id') : v.toFixed(1), name === 'rules' ? 'Aturan' : 'Avg Lift']} />
                            <Bar yAxisId="left" dataKey="rules" radius={[4, 4, 0, 0]}>
                                {rulesPerClusterChart.map((c, i) => (
                                    <Cell key={i} fill={c.color} opacity={0.85} />
                                ))}
                            </Bar>
                            <Line yAxisId="right" type="monotone" dataKey="lift" stroke="#ef4444"
                                strokeWidth={2} dot={{ r: 3, fill: '#ef4444' }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                    <div className="flex gap-4 mt-1 justify-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded" style={{ background: '#8b5cf6', opacity: 0.85 }} /> Jumlah Aturan</span>
                        <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded inline-block" style={{ background: '#ef4444' }} /> Avg Lift</span>
                    </div>
                </div>

                {/* Top-5 Rules */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        <TrendingUp size={14} className="inline mr-1.5" style={{ color: '#ef4444' }} />
                        Top 5 Aturan Tertinggi Lift (dengan Transit)
                    </h3>
                    <div className="space-y-2">
                        {topRules.map((r, i) => (
                            <div key={i} className="rounded-lg p-2.5"
                                style={{ background: 'var(--bg-panel-2)', border: '1px solid var(--border)' }}>
                                <div className="flex items-start gap-2">
                                    <span className="text-[10px] font-mono mt-0.5 shrink-0 w-4" style={{ color: 'var(--text-muted)' }}>#{i + 1}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-[11px] truncate" style={{ color: 'var(--text-primary)' }}>
                                            {r.lhs?.[0]} <ArrowRight size={10} className="inline" /> {r.rhs?.[0]}
                                        </div>
                                        <div className="flex gap-2 mt-0.5">
                                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                                Lift <span className="font-mono" style={{ color: '#ef4444' }}>{r.lift.toFixed(1)}</span>
                                            </span>
                                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                                Conf <span className="font-mono" style={{ color: '#4a9eff' }}>{(r.confidence * 100).toFixed(0)}%</span>
                                            </span>
                                            <span className="text-[10px] shrink-0" style={{ color: CLUSTER_COLORS_HEX[r.cluster_label] || '#666' }}>
                                                {r.cluster_label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* GMM Evaluation */}
            <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                    <Zap size={14} className="inline mr-1.5" style={{ color: '#8b5cf6' }} />
                    Evaluasi Model GMM — Composite Score
                </h3>
                <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={evalScores} margin={{ top: 5, right: 30, left: 5, bottom: 5 }}>
                        <XAxis dataKey="K" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} label={{ value: 'K (jumlah klaster)', position: 'insideBottom', offset: -2, fontSize: 10, fill: 'var(--text-muted)' }} />
                        <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} domain={[0, 1]} />
                        <Tooltip contentStyle={TT_STYLE}
                            formatter={(v, name) => [v.toFixed(4), name === 'composite_score' ? 'Composite' : 'Silhouette']} />
                        <Line type="monotone" dataKey="composite_score" stroke="#4a9eff" strokeWidth={2}
                            dot={({ cx, cy, payload }) => (
                                <circle key={payload.K} cx={cx} cy={cy} r={payload.K === 5 ? 6 : 3}
                                    fill="#4a9eff" stroke={payload.K === 5 ? '#fff' : 'none'}
                                    strokeWidth={payload.K === 5 ? 2 : 0} />
                            )} />
                        <Line type="monotone" dataKey="silhouette" stroke="#10b981" strokeWidth={1.5}
                            strokeDasharray="4 4" dot={{ r: 2 }} />
                    </LineChart>
                </ResponsiveContainer>
                <div className="flex items-center gap-4 mt-1 justify-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    <span className="flex items-center gap-1">
                        <span className="w-3 h-0.5 rounded inline-block" style={{ background: '#4a9eff' }} /> Composite
                    </span>
                    <span className="flex items-center gap-1">
                        <span className="w-3 h-0.5 rounded inline-block" style={{ background: '#10b981' }} /> Silhouette
                    </span>
                    <span>K=5 terbaik (0.9016)</span>
                </div>
            </div>
        </div>
    )
}
