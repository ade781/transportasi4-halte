import { useState, useEffect, useMemo } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    LineChart, Line, PieChart, Pie,
} from 'recharts'
import { Users, Clock, TrendingUp, Route, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { CLUSTER_COLORS_HEX, CLUSTER_DESCRIPTIONS } from '../utils/constants'

const TT_STYLE = { background: 'var(--bg-panel-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }

const CLUSTER_ICONS = {
    'Commuter Pagi Dini': '🌅',
    'Commuter Sore': '🌆',
    'Commuter Pagi': '☀️',
    'Penumpang Kasual': '🎯',
    'Penumpang Intensif': '⚡',
}

export default function ClusterAnalysis() {
    const [clusterProfiles, setClusterProfiles] = useState(null)
    const [hourlyDist, setHourlyDist] = useState(null)
    const [evalScores, setEvalScores] = useState(null)
    const [bicScores, setBicScores] = useState(null)
    const [featureStats, setFeatureStats] = useState(null)
    const [itemFreqCluster, setItemFreqCluster] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [expandedCluster, setExpandedCluster] = useState(null)

    useEffect(() => {
        Promise.all([
            fetch('/data/cluster_profiles.json').then(r => r.json()),
            fetch('/data/hourly_distribution.json').then(r => r.json()),
            fetch('/data/evaluation_scores.json').then(r => r.json()),
            fetch('/data/bic_scores.json').then(r => r.json()),
            fetch('/data/feature_stats.json').then(r => r.json()),
            fetch('/data/item_freq_cluster.json').then(r => r.json()),
        ]).then(([cp, hd, ev, bic, fs, ifc]) => {
            setClusterProfiles(cp); setHourlyDist(hd); setEvalScores(ev)
            setBicScores(bic); setFeatureStats(fs); setItemFreqCluster(ifc)
            setLoading(false)
        }).catch(err => {
            console.error(err); setError('Gagal memuat data analisis klaster.'); setLoading(false)
        })
    }, [])

    /* radar data normalised to 0-100 */
    const radarData = useMemo(() => {
        if (!clusterProfiles) return []
        const maxTrips = Math.max(...clusterProfiles.map(c => c.mean_n_trips))
        const maxDays = Math.max(...clusterProfiles.map(c => c.mean_n_days_month))
        const maxDuration = Math.max(...clusterProfiles.map(c => c.mean_duration_min))
        return [
            { metric: 'Jam Tap-In', ...Object.fromEntries(clusterProfiles.map(c => [c.label, (c.mean_tapIn_hour / 24 * 100).toFixed(0)])) },
            { metric: 'Durasi', ...Object.fromEntries(clusterProfiles.map(c => [c.label, (c.mean_duration_min / maxDuration * 100).toFixed(0)])) },
            { metric: 'Trips/Hari', ...Object.fromEntries(clusterProfiles.map(c => [c.label, (c.mean_n_trips / maxTrips * 100).toFixed(0)])) },
            { metric: 'Hari/Bulan', ...Object.fromEntries(clusterProfiles.map(c => [c.label, (c.mean_n_days_month / maxDays * 100).toFixed(0)])) },
            { metric: '% Weekend', ...Object.fromEntries(clusterProfiles.map(c => [c.label, c.pct_weekend.toFixed(0)])) },
            { metric: '% Commuter', ...Object.fromEntries(clusterProfiles.map(c => [c.label, c.pct_commuter.toFixed(0)])) },
        ]
    }, [clusterProfiles])

    if (loading) return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="flex gap-1.5">
                {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className="w-1.5 h-6 rounded-full"
                        style={{ background: 'var(--accent)', animation: 'pulse-dot 1s ease-in-out infinite', animationDelay: `${i * 0.15}s` }} />
                ))}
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
            {/* Title */}
            <div>
                <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    Analisis Klaster Penumpang
                </h1>
                <p className="text-[12px] mt-1 leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
                    Gaussian Mixture Model (GMM) mengidentifikasi 5 klaster penumpang berdasarkan pola perjalanan.
                    Model terbaik: K=5 dengan covariance type VVV dan composite score 0.9016.
                    Hasil klaster ini kemudian digunakan sebagai input untuk Association Rule Mining.
                </p>
            </div>

            {/* Model evaluation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        Evaluasi Model — Composite Score
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={evalScores} margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
                            <XAxis dataKey="K" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} domain={[0, 1]} />
                            <Tooltip contentStyle={TT_STYLE}
                                formatter={(v, name) => [v.toFixed(4), name === 'composite_score' ? 'Composite' : 'Silhouette']} />
                            <Line type="monotone" dataKey="composite_score" stroke="#4a9eff" strokeWidth={2}
                                dot={({ cx, cy, payload }) => (
                                    <circle key={payload.K} cx={cx} cy={cy} r={payload.K === 5 ? 6 : 3}
                                        fill="#4a9eff" stroke={payload.K === 5 ? '#fff' : 'none'}
                                        strokeWidth={payload.K === 5 ? 2 : 0} />
                                )} />
                            <Line type="monotone" dataKey="silhouette" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r: 2 }} />
                        </LineChart>
                    </ResponsiveContainer>
                    <div className="flex items-center gap-4 mt-1 justify-center text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded inline-block" style={{ background: '#4a9eff' }} /> Composite</span>
                        <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded inline-block" style={{ background: '#10b981' }} /> Silhouette</span>
                        <span>K=5 terbaik</span>
                    </div>
                </div>

                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                        BIC Score per K
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={bicScores} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                            <XAxis dataKey="K" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickFormatter={v => (v / 1e6).toFixed(1) + 'M'} />
                            <Tooltip contentStyle={TT_STYLE} formatter={v => [v.toLocaleString('id'), 'BIC']} />
                            <Bar dataKey="BIC" radius={[4, 4, 0, 0]}>
                                {bicScores?.map(b => (
                                    <Cell key={b.K} fill={b.K === 5 ? '#4a9eff' : 'var(--border)'} opacity={b.K === 5 ? 1 : 0.6} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Radar comparison */}
            <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                    Perbandingan Profil Klaster
                </h3>
                <div className="flex items-start gap-4">
                    <ResponsiveContainer width="60%" height={280}>
                        <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                            <PolarGrid stroke="var(--border)" />
                            <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <PolarRadiusAxis tick={false} axisLine={false} />
                            {clusterProfiles?.map(c => (
                                <Radar key={c.label} name={c.label} dataKey={c.label}
                                    stroke={CLUSTER_COLORS_HEX[c.label]} fill={CLUSTER_COLORS_HEX[c.label]}
                                    fillOpacity={0.08} strokeWidth={1.5} />
                            ))}
                            <Tooltip contentStyle={TT_STYLE} />
                        </RadarChart>
                    </ResponsiveContainer>
                    <div className="flex-1 space-y-2 pt-6">
                        {clusterProfiles?.map(c => (
                            <div key={c.label} className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full shrink-0"
                                    style={{ background: CLUSTER_COLORS_HEX[c.label] }} />
                                <span className="text-[11px] flex-1" style={{ color: 'var(--text-primary)' }}>{c.label}</span>
                                <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{c.pct_obs}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Cluster cards */}
            <div className="space-y-3">
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Detail Klaster
                </h3>
                {clusterProfiles?.map(c => {
                    const isExpanded = expandedCluster === c.label
                    const clusterHourly = hourlyDist?.[`cluster_${c.cluster}`]?.data || []
                    const topCorridors = itemFreqCluster
                        ?.filter(i => i.cluster_label === c.label)
                        ?.sort((a, b) => b.count - a.count)
                        ?.slice(0, 5) || []
                    const maxFreqCount = topCorridors[0]?.count || 1

                    return (
                        <div key={c.label} className="rounded-xl overflow-hidden"
                            style={{ background: 'var(--bg-panel)', border: `1px solid ${isExpanded ? CLUSTER_COLORS_HEX[c.label] + '55' : 'var(--border)'}` }}>
                            <div className="p-4 cursor-pointer flex items-center gap-3"
                                onClick={() => setExpandedCluster(isExpanded ? null : c.label)}>
                                <span className="text-xl">{CLUSTER_ICONS[c.label] || '📊'}</span>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold" style={{ color: CLUSTER_COLORS_HEX[c.label] }}>{c.label}</div>
                                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                        {c.n_obs.toLocaleString('id')} perjalanan · {c.pct_obs}% dari total
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    {[
                                        { label: 'Avg Jam', value: c.mean_tapIn_hour.toFixed(1) },
                                        { label: 'Durasi', value: `${c.mean_duration_min.toFixed(0)}m` },
                                        { label: 'Trip/Hari', value: c.mean_n_trips.toFixed(1) },
                                    ].map(s => (
                                        <div key={s.label} className="text-center hidden md:block">
                                            <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
                                            <div className="text-xs font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>{s.value}</div>
                                        </div>
                                    ))}
                                </div>
                                {isExpanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} />
                                    : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
                            </div>

                            {isExpanded && (
                                <div className="px-4 pb-4 space-y-3 border-t" style={{ borderColor: 'var(--border)' }}>
                                    {/* Description */}
                                    <p className="text-[12px] leading-relaxed mt-3" style={{ color: 'var(--text-muted)' }}>
                                        {CLUSTER_DESCRIPTIONS[c.label] || ''}
                                    </p>

                                    {/* Metrics grid */}
                                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                                        {[
                                            { l: 'Avg Jam', v: c.mean_tapIn_hour.toFixed(2), u: '' },
                                            { l: 'SD Jam', v: c.sd_tapIn_hour.toFixed(2), u: '' },
                                            { l: 'Durasi', v: c.mean_duration_min.toFixed(1), u: 'min' },
                                            { l: 'Trip/Hari', v: c.mean_n_trips.toFixed(2), u: '' },
                                            { l: 'Hari/Bln', v: c.mean_n_days_month.toFixed(1), u: '' },
                                            { l: 'Weekend', v: c.pct_weekend.toFixed(1), u: '%' },
                                        ].map(s => (
                                            <div key={s.l} className="rounded-lg p-2 text-center"
                                                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{s.l}</div>
                                                <div className="text-xs font-mono font-bold" style={{ color: CLUSTER_COLORS_HEX[c.label] }}>
                                                    {s.v}{s.u}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {/* Hourly chart */}
                                        {clusterHourly.length > 0 && (
                                            <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                                <div className="text-[11px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                                                    <Clock size={12} className="inline mr-1" /> Distribusi Jam
                                                </div>
                                                <ResponsiveContainer width="100%" height={100}>
                                                    <BarChart data={clusterHourly}>
                                                        <XAxis dataKey="hour" tick={{ fontSize: 8, fill: 'var(--text-muted)' }} interval={3}
                                                            tickFormatter={v => `${v}h`} />
                                                        <YAxis hide />
                                                        <Tooltip contentStyle={TT_STYLE}
                                                            labelFormatter={v => `Jam ${v}:00`}
                                                            formatter={v => [v.toLocaleString('id'), 'Perjalanan']} />
                                                        <Bar dataKey="count" fill={CLUSTER_COLORS_HEX[c.label]} radius={[2, 2, 0, 0]} opacity={0.7} />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        )}

                                        {/* Top corridors */}
                                        {topCorridors.length > 0 && (
                                            <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                                <div className="text-[11px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                                                    <Route size={12} className="inline mr-1" /> Top Koridor
                                                </div>
                                                {topCorridors.map((tc, j) => (
                                                    <div key={tc.corridorName} className="flex items-center gap-2 mb-1.5">
                                                        <span className="text-[10px] font-mono w-3 text-right shrink-0" style={{ color: 'var(--text-muted)' }}>
                                                            {j + 1}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-[10px] truncate" style={{ color: 'var(--text-primary)' }}>{tc.corridorName}</div>
                                                            <div className="h-1 rounded-full mt-0.5 overflow-hidden" style={{ background: 'var(--border)' }}>
                                                                <div className="h-full rounded-full"
                                                                    style={{ width: `${(tc.count / maxFreqCount) * 100}%`, background: CLUSTER_COLORS_HEX[c.label], opacity: 0.6 }} />
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--text-muted)' }}>
                                                            {tc.count}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
