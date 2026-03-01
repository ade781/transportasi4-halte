import { useState, useEffect, useMemo } from 'react'
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
    ScatterChart, Scatter, ZAxis, CartesianGrid, ReferenceLine,
} from 'recharts'
import { Network, TrendingUp, Users, ArrowRight, ChevronDown, ChevronUp, ArrowUpDown, BarChart2 } from 'lucide-react'
import { CLUSTER_COLORS_HEX } from '../utils/constants'

const TT = { background: 'var(--bg-panel-2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }

const CLUSTER_ICONS = {
    'Commuter Pagi Dini': '🌅',
    'Commuter Sore': '🌆',
    'Commuter Pagi': '☀️',
    'Penumpang Kasual': '🎯',
    'Penumpang Intensif': '⚡',
}

const CLUSTER_INTERP = {
    1: 'Commuter pagi dini (04–06) dengan 87 aturan asosiasi. Pola tapIn → tapOut sangat konsisten dengan confidence 40-73% dan lift hingga 121.76×, menunjukkan rutinitas perjalanan terstruktur setiap hari.',
    2: 'Commuter sore (15–19) dengan 65 aturan asosiasi. Pola pulang kerja dengan confidence 25-49% dan lift hingga 72.06×, mencerminkan rute pulang yang sangat terprediksi meski lebih variatif dari pagi dini.',
    3: 'Commuter pagi reguler (06–09) dengan 65 aturan asosiasi. Confidence 15-38% dan lift hingga 92.21×, menunjukkan perjalanan pagi dengan pola yang terstruktur namun lebih fleksibel.',
    4: 'Penumpang kasual dengan 46 aturan asosiasi. Confidence 20-48% dan lift hingga 62.86×, menunjukkan perjalanan tidak rutin dengan pola tertentu yang terdeteksi.',
    5: 'Penumpang intensif dengan 102 aturan asosiasi (paling banyak). Confidence 20-71% dan lift hingga 95.88×, mencerminkan multi-leg commute pattern yang sangat beragam dan kompleks.',
}

function Loading() {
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

/* Sort table header */
function SortTh({ label, col, sortKey, sortDir, onSort }) {
    const active = sortKey === col
    return (
        <th
            className="px-3 py-2 text-left cursor-pointer select-none whitespace-nowrap"
            style={{ color: active ? 'var(--accent)' : 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}
            onClick={() => onSort(col)}
        >
            <span className="flex items-center gap-1">
                {label}
                {active ? (sortDir === 'desc' ? <ChevronDown size={11} /> : <ChevronUp size={11} />) : <ArrowUpDown size={10} style={{ opacity: 0.4 }} />}
            </span>
        </th>
    )
}

/* Scatter tooltip */
function ScatterTip({ active, payload }) {
    if (!active || !payload?.length) return null
    const d = payload[0].payload
    return (
        <div className="rounded-lg p-3 text-[11px] space-y-1" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', maxWidth: 280 }}>
            <p style={{ color: 'var(--accent)' }} className="font-semibold leading-snug">{(d.lhs || []).join(' + ')} → {(d.rhs || []).join(' + ')}</p>
            <p style={{ color: 'var(--text-muted)' }}>Support: <span style={{ color: 'var(--text-primary)' }}>{(d.support * 100).toFixed(2)}%</span></p>
            <p style={{ color: 'var(--text-muted)' }}>Confidence: <span style={{ color: 'var(--text-primary)' }}>{(d.confidence * 100).toFixed(1)}%</span></p>
            <p style={{ color: 'var(--text-muted)' }}>Lift: <span style={{ color: 'var(--accent)' }}>{d.lift.toFixed(2)}×</span></p>
        </div>
    )
}

export default function AssociationRules() {
    const [summary, setSummary] = useState(null)
    const [allRules, setAllRules] = useState(null)
    const [itemSupport, setItemSupport] = useState(null)  // array[5]
    const [topItemsets, setTopItemsets] = useState(null)  // object {1..5}
    const [halteStats, setHalteStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [selectedCluster, setSelectedCluster] = useState(5)   // default cluster 5 (paling banyak rules)
    const [sortKey, setSortKey] = useState('lift')
    const [expandedRuleIdx, setExpandedRuleIdx] = useState(null)
    const [sortDir, setSortDir] = useState('desc')
    const [showItemsets, setShowItemsets] = useState(false)

    useEffect(() => {
        Promise.all([
            fetch('/data/arm_summary.json').then(r => r.json()),
            fetch('/data/cluster_rules.json').then(r => r.json()),
            fetch('/data/arm_item_support.json').then(r => r.json()),
            fetch('/data/arm_top_itemsets.json').then(r => r.json()),
            fetch('/data/halte_stats_simple.json').then(r => r.json()),
        ]).then(([s, r, is, ti, hs]) => {
            // Group flat item-support array by cluster number: {1:[...], 2:[...], ...}
            const groupedIs = {}
            is.forEach(d => {
                if (!groupedIs[d.cluster]) groupedIs[d.cluster] = []
                groupedIs[d.cluster].push(d)
            })
            setSummary(s); setAllRules(r); setItemSupport(groupedIs); setTopItemsets(ti); setHalteStats(hs)
            setLoading(false)
        }).catch(err => { console.error(err); setError('Gagal memuat data ARM.'); setLoading(false) })
    }, [])

    const clusterRules = useMemo(() => {
        if (!allRules) return []
        return allRules.filter(r => r.cluster === selectedCluster)
    }, [allRules, selectedCluster])

    const sortedRules = useMemo(() => {
        return [...clusterRules].sort((a, b) =>
            sortDir === 'desc' ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]
        )
    }, [clusterRules, sortKey, sortDir])

    const clusterItemSupport = useMemo(() => {
        if (!itemSupport) return []
        return (itemSupport[selectedCluster] || []).slice(0, 15).map(d => ({
            ...d,
            short: d.corridor.length > 28 ? d.corridor.slice(0, 27) + '…' : d.corridor,
            pct: +(d.support * 100).toFixed(2),
        }))
    }, [itemSupport, selectedCluster])

    const clusterSummary = useMemo(() => {
        if (!summary?.clusters) return null
        const key = `C${selectedCluster}`
        const data = summary.clusters[key]
        return data ? { cluster: selectedCluster, ...data } : null
    }, [summary, selectedCluster])

    const scatterData = useMemo(() => clusterRules.map(r => ({
        ...r,
        x: +(r.support * 100).toFixed(3),
        y: +(r.confidence * 100).toFixed(1),
        z: r.lift,
    })), [clusterRules])

    function handleSort(col) {
        if (sortKey === col) setSortDir(d => d === 'desc' ? 'asc' : 'desc')
        else { setSortKey(col); setSortDir('desc') }
    }

    if (loading) return <Loading />
    if (error) return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="text-sm" style={{ color: '#ef4444' }}>{error}</div>
        </div>
    )

    const selColor = CLUSTER_COLORS_HEX[clusterSummary?.label] || '#4a9eff'
    const selIcon = CLUSTER_ICONS[clusterSummary?.label] || '📊'

    return (
        <div className="h-full overflow-y-auto p-4 lg:p-6 space-y-5">
            {/* ─── Title ─── */}
            <div>
                <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    Association Rule Mining — FP-Growth
                </h1>
                <p className="text-[12px] mt-1 leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
                    {summary?.description}
                </p>
            </div>

            {/* ─── Cluster selector cards ─── */}
            <div className="grid grid-cols-5 gap-2">
                {Object.entries(summary?.clusters || {}).map(([key, s]) => {
                    const clusterNum = parseInt(key.replace('C', ''))
                    const labelText = ['Commuter Pagi Dini', 'Commuter Sore', 'Commuter Pagi', 'Penumpang Kasual', 'Penumpang Intensif'][clusterNum - 1]
                    const color = CLUSTER_COLORS_HEX[labelText] || '#4a9eff'
                    const icon = CLUSTER_ICONS[labelText] || '📊'
                    const active = clusterNum === selectedCluster
                    return (
                        <button key={clusterNum}
                            onClick={() => setSelectedCluster(clusterNum)}
                            className="rounded-xl p-3 text-left transition-all"
                            style={{
                                background: active ? `${color}18` : 'var(--bg-panel)',
                                border: `1px solid ${active ? color : 'var(--border)'}`,
                                transform: active ? 'translateY(-2px)' : 'none',
                                boxShadow: active ? `0 4px 16px ${color}28` : 'none',
                            }}>
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-base">{icon}</span>
                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                                    style={{ background: `${color}22`, color }}>C{clusterNum}</span>
                            </div>
                            <div className="text-[10px] font-semibold leading-tight mb-2"
                                style={{ color: active ? color : 'var(--text-primary)' }}>{labelText}</div>
                            <div className="space-y-1">
                                <div className="flex justify-between text-[9px]" style={{ color: 'var(--text-muted)' }}>
                                    <span>Rules</span>
                                    <span className="font-mono font-bold" style={{ color: s.n_rules > 0 ? color : 'var(--text-muted)' }}>
                                        {s.n_rules}
                                    </span>
                                </div>
                                <div className="flex justify-between text-[9px]" style={{ color: 'var(--text-muted)' }}>
                                    <span>Top Lift</span>
                                    <span className="font-mono font-bold" style={{ color }}>
                                        {s.top_rule_lift ? s.top_rule_lift.toFixed(1) + '×' : '—'}
                                    </span>
                                </div>
                            </div>
                        </button>
                    )
                })}
            </div>

            {/* ─── Selected cluster header ─── */}
            <div className="rounded-xl px-4 py-3 flex items-start gap-3"
                style={{ background: `${selColor}10`, border: `1px solid ${selColor}40` }}>
                <span className="text-2xl mt-0.5">{selIcon}</span>
                <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold" style={{ color: selColor }}>
                        Cluster {selectedCluster}: {clusterSummary?.label}
                    </div>
                    <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        {CLUSTER_INTERP[selectedCluster]}
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-3 shrink-0 text-right">
                    {[
                        ['Total Rules', clusterSummary?.n_rules],
                        ['Rules (Lift > 1)', clusterSummary?.n_rules_lift_gt1],
                    ].map(([k, v]) => (
                        <div key={k}>
                            <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{k}</div>
                            <div className="text-sm font-bold font-mono" style={{ color: selColor }}>{v}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── Charts row ─── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Item support bar */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2 mb-3">
                        <BarChart2 size={13} style={{ color: selColor }} />
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Top 15 Koridor Dominan
                        </h3>
                        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>(single-item support)</span>
                    </div>
                    {clusterItemSupport.length > 0 ? (
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart data={clusterItemSupport} layout="vertical"
                                margin={{ top: 0, right: 40, left: 4, bottom: 0 }}>
                                <XAxis type="number" tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                                    tickFormatter={v => v + '%'} />
                                <YAxis type="category" dataKey="short" width={170}
                                    tick={{ fontSize: 9, fill: 'var(--text-muted)' }} />
                                <Tooltip contentStyle={TT}
                                    formatter={(v, _, p) => [`${v}% (${p.payload.corridor})`, 'Support']} />
                                <Bar dataKey="pct" radius={[0, 4, 4, 0]}>
                                    {clusterItemSupport.map((_, i) => (
                                        <Cell key={i} fill={selColor} opacity={1 - i * 0.045} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-52 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                            Tidak ada data item support.
                        </div>
                    )}
                </div>

                {/* Scatter: support vs confidence */}
                <div className="rounded-xl p-4" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2 mb-1">
                        <Network size={13} style={{ color: selColor }} />
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Support vs Confidence
                        </h3>
                        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>(ukuran ∝ Lift)</span>
                    </div>
                    {scatterData.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={260}>
                                <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
                                    <XAxis type="number" dataKey="x" name="Support"
                                        tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                                        tickFormatter={v => v + '%'}
                                        label={{ value: 'Support (%)', position: 'insideBottom', offset: -12, fontSize: 10, fill: 'var(--text-muted)' }} />
                                    <YAxis type="number" dataKey="y" name="Confidence"
                                        tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                                        tickFormatter={v => v + '%'}
                                        label={{ value: 'Confidence (%)', angle: -90, position: 'insideLeft', offset: 15, fontSize: 10, fill: 'var(--text-muted)' }} />
                                    <ZAxis type="number" dataKey="z" range={[40, 400]} name="Lift" />
                                    <Tooltip content={<ScatterTip />} />
                                    <ReferenceLine y={50} stroke="var(--border)" strokeDasharray="4 4" opacity={0.5} />
                                    <Scatter data={scatterData} fill={selColor} fillOpacity={0.7} stroke={selColor} strokeWidth={1} />
                                </ScatterChart>
                            </ResponsiveContainer>
                            <p className="text-[9px] text-center" style={{ color: 'var(--text-muted)' }}>
                                Hover titik untuk detail aturan · Garis putus = min_confidence threshold
                            </p>
                        </>
                    ) : (
                        <div className="h-52 flex items-center justify-center">
                            <div className="text-center space-y-2">
                                <Network size={28} style={{ color: 'var(--border)', margin: '0 auto' }} />
                                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                    Tidak ada aturan asosiasi untuk cluster ini.
                                </p>
                                <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                    Coba cluster lain atau turunkan threshold confidence.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Top rules cards ─── */}
            {sortedRules.length > 0 && (
                <div className="space-y-2">
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Top Aturan Asosiasi — Cluster {selectedCluster}
                        <span className="text-[10px] font-normal ml-2" style={{ color: 'var(--text-muted)' }}>
                            (diurutkan berdasarkan Lift tertinggi)
                        </span>
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                        {sortedRules.slice(0, 5).map((r, i) => {
                            const liftStrength = r.lift >= 20 ? 'SANGAT KUAT' : r.lift >= 10 ? 'KUAT' : r.lift >= 5 ? 'MODERAT' : 'LEMAH-MODERAT'
                            const liftColor = r.lift >= 20 ? '#10b981' : r.lift >= 10 ? '#4a9eff' : r.lift >= 5 ? '#f59e0b' : '#ef4444'
                            const isExpanded = expandedRuleIdx === i
                            return (
                                <div key={i}>
                                    <button onClick={() => setExpandedRuleIdx(isExpanded ? null : i)}
                                        className="w-full text-left rounded-xl p-3 flex items-center gap-3 transition-all hover:opacity-80"
                                        style={{ background: 'var(--bg-panel)', border: `1px solid ${isExpanded ? liftColor : 'var(--border)'}` }}>
                                        <span className="text-lg font-bold font-mono shrink-0 w-7 text-center"
                                            style={{ color: 'var(--text-muted)' }}>#{i + 1}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="text-xs font-medium px-2 py-0.5 rounded"
                                                    style={{ background: `${selColor}18`, color: selColor }}>
                                                    {(r.lhs || []).join(' + ')}
                                                </span>
                                                <ArrowRight size={12} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                                <span className="text-xs font-medium px-2 py-0.5 rounded"
                                                    style={{ background: `${liftColor}18`, color: liftColor }}>
                                                    {(r.rhs || []).join(' + ')}
                                                </span>
                                            </div>
                                            <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                                                Confidence {(r.confidence * 100).toFixed(1)}% pengguna yang memakai anteseden juga memakai konsekuen —
                                                {' '}{r.lift.toFixed(1)}× lebih kuat dari ekspektasi random
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-3 gap-3 shrink-0 text-center text-[10px]">
                                            <div>
                                                <div style={{ color: 'var(--text-muted)' }}>Support</div>
                                                <div className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                                                    {(r.support * 100).toFixed(2)}%
                                                </div>
                                            </div>
                                            <div>
                                                <div style={{ color: 'var(--text-muted)' }}>Confidence</div>
                                                <div className="font-mono font-bold" style={{ color: selColor }}>
                                                    {(r.confidence * 100).toFixed(1)}%
                                                </div>
                                            </div>
                                            <div>
                                                <div style={{ color: 'var(--text-muted)' }}>Lift</div>
                                                <div className="font-mono font-bold" style={{ color: liftColor }}>
                                                    {r.lift.toFixed(2)}×
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-[9px] px-1.5 py-0.5 rounded font-semibold shrink-0"
                                            style={{ background: `${liftColor}22`, color: liftColor }}>
                                            {liftStrength}
                                        </span>
                                    </button>
                                    {isExpanded && halteStats && (
                                        <div className="mt-1 rounded-lg p-2 grid grid-cols-2 gap-2 text-[10px]"
                                            style={{ background: `${liftColor}08`, border: `1px solid ${liftColor}22` }}>
                                            <div>
                                                <div style={{ color: liftColor }} className="font-semibold mb-1">Top 3 Tap-In</div>
                                                {halteStats.tap_in?.slice(0, 3).map((h, j) => (
                                                    <div key={j} className="flex justify-between py-0.5" style={{ color: 'var(--text-muted)' }}>
                                                        <span>{h[0]}</span>
                                                        <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>{h[1]}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div>
                                                <div style={{ color: liftColor }} className="font-semibold mb-1">Top 3 Tap-Out</div>
                                                {halteStats.tap_out?.slice(0, 3).map((h, j) => (
                                                    <div key={j} className="flex justify-between py-0.5" style={{ color: 'var(--text-muted)' }}>
                                                        <span>{h[0]}</span>
                                                        <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>{h[1]}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* ─── Full rules table ─── */}
            {sortedRules.length > 0 && (
                <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between px-4 py-2.5"
                        style={{ borderBottom: '1px solid var(--border)' }}>
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Tabel Lengkap Association Rules
                            <span className="text-[10px] font-normal ml-2" style={{ color: 'var(--text-muted)' }}>
                                ({sortedRules.length} rules · klik header untuk sort)
                            </span>
                        </h3>
                        <TrendingUp size={14} style={{ color: selColor }} />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-panel-2)' }}>
                                    <th className="px-3 py-2 text-left text-[11px] font-semibold"
                                        style={{ color: 'var(--text-muted)', minWidth: 220 }}>
                                        Antecedent (Jika)
                                    </th>
                                    <th className="px-3 py-2 text-left text-[11px] font-semibold"
                                        style={{ color: 'var(--text-muted)', minWidth: 200 }}>
                                        Consequent (Maka)
                                    </th>
                                    <SortTh label="Support" col="support" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                    <SortTh label="Confidence" col="confidence" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                    <SortTh label="Lift" col="lift" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
                                </tr>
                            </thead>
                            <tbody>
                                {sortedRules.map((r, i) => {
                                    const liftColor = r.lift >= 20 ? '#10b981' : r.lift >= 10 ? '#4a9eff' : r.lift >= 5 ? '#f59e0b' : '#ef4444'
                                    return (
                                        <tr key={i}
                                            style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--bg-panel-2)' }}>
                                            <td className="px-3 py-2 font-medium" style={{ color: selColor, fontSize: 11 }}>
                                                {(r.lhs || []).join(' + ')}
                                            </td>
                                            <td className="px-3 py-2 font-medium" style={{ color: 'var(--text-primary)', fontSize: 11 }}>
                                                {(r.rhs || []).join(' + ')}
                                            </td>
                                            <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                                                {(r.support * 100).toFixed(2)}%
                                            </td>
                                            <td className="px-3 py-2 font-mono text-center font-semibold" style={{ color: selColor, fontSize: 11 }}>
                                                {(r.confidence * 100).toFixed(1)}%
                                            </td>
                                            <td className="px-3 py-2 font-mono text-center font-bold" style={{ color: liftColor, fontSize: 11 }}>
                                                {r.lift.toFixed(2)}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ─── Top frequent itemsets (expandable) ─── */}
            {topItemsets && (
                <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <button
                        className="w-full flex items-center justify-between px-4 py-2.5 text-left"
                        style={{ borderBottom: showItemsets ? '1px solid var(--border)' : 'none' }}
                        onClick={() => setShowItemsets(v => !v)}>
                        <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            Top Frequent Itemsets — Cluster {selectedCluster}
                            <span className="text-[10px] font-normal ml-2" style={{ color: 'var(--text-muted)' }}>
                                (diurutkan panjang lalu support)
                            </span>
                        </h3>
                        {showItemsets ? <ChevronUp size={14} style={{ color: 'var(--text-muted)' }} />
                            : <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />}
                    </button>
                    {showItemsets && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-panel-2)' }}>
                                        <th className="px-3 py-2 text-left text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>No</th>
                                        <th className="px-3 py-2 text-left text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Itemset (Koridor)</th>
                                        <th className="px-3 py-2 text-center text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Len</th>
                                        <th className="px-3 py-2 text-center text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>Support</th>
                                        <th className="px-3 py-2 text-center text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>%</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(topItemsets[String(selectedCluster)] || []).map((item, i) => (
                                        <tr key={i}
                                            style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'var(--bg-panel-2)' }}>
                                            <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{i + 1}</td>
                                            <td className="px-3 py-2 font-medium" style={{ color: item.length > 1 ? selColor : 'var(--text-primary)', fontSize: 11 }}>
                                                {item.itemsets_str}
                                                {item.length > 1 && (
                                                    <span className="ml-1.5 text-[9px] px-1 py-0.5 rounded font-semibold"
                                                        style={{ background: `${selColor}22`, color: selColor }}>multi</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)', fontSize: 11 }}>{item.length}</td>
                                            <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                                                {item.support.toFixed(4)}
                                            </td>
                                            <td className="px-3 py-2 font-mono text-center font-semibold" style={{ color: selColor, fontSize: 11 }}>
                                                {(item.support * 100).toFixed(2)}%
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ─── All-clusters summary table ─── */}
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                <div className="px-4 py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
                    <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Ringkasan ARM — Semua Cluster
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-panel-2)' }}>
                                {['Cluster', 'Label', 'Transaksi', 'Rules (Lift>1)', 'Top Lift', 'Top Rule'].map(h => (
                                    <th key={h} className="px-3 py-2 text-left text-[11px] font-semibold whitespace-nowrap"
                                        style={{ color: 'var(--text-muted)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {Object.entries(summary?.clusters || {}).map(([key, s], i) => {
                                const clusterNum = parseInt(key.replace('C', ''))
                                const labelText = ['Commuter Pagi Dini', 'Commuter Sore', 'Commuter Pagi', 'Penumpang Kasual', 'Penumpang Intensif'][clusterNum - 1]
                                const color = CLUSTER_COLORS_HEX[labelText] || '#4a9eff'
                                const active = clusterNum === selectedCluster
                                return (
                                    <tr key={clusterNum}
                                        onClick={() => setSelectedCluster(clusterNum)}
                                        className="cursor-pointer transition-colors"
                                        style={{
                                            borderBottom: '1px solid var(--border)',
                                            background: active ? `${color}10` : i % 2 === 0 ? 'transparent' : 'var(--bg-panel-2)',
                                        }}>
                                        <td className="px-3 py-2 font-mono font-bold text-center" style={{ color }}>C{clusterNum}</td>
                                        <td className="px-3 py-2 font-medium whitespace-nowrap" style={{ color: active ? color : 'var(--text-primary)' }}>
                                            {CLUSTER_ICONS[labelText]} {labelText}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)' }}>
                                            —
                                        </td>
                                        <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)' }}>
                                            {(s.n_rules_lift_gt1 ?? 0)}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)' }}>
                                            {s.top_rule_lift ? s.top_rule_lift.toFixed(2) + 'x' : '—'}
                                        </td>
                                        <td className="px-3 py-2 font-mono text-center" style={{ color: 'var(--text-muted)' }}>
                                            {s.top_rule ? s.top_rule.substring(0, 30) + (s.top_rule.length > 30 ? '...' : '') : '—'}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ─── Metodologi ─── */}
            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Metodologi ARM</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                        {
                            icon: '🛒', title: 'Market Basket Construction',
                            desc: 'Satu "basket" = satu transaksi perjalanan dengan 2 item: koridor tapIn dan koridor tapOut. Pendekatan per-transaksi ini lebih sederhana dan langsung menangkap pola perjalanan: dari mana naik → kemana turun.',
                        },
                        {
                            icon: '🌳', title: 'FP-Growth Algorithm',
                            desc: 'FP-Growth membangun FP-Tree untuk menemukan frequent itemsets tanpa kandidat generasi berulang. Lebih efisien dari Apriori, terutama untuk data sparce dengan banyak koridor unik (216 koridor).',
                        },
                        {
                            icon: '📐', title: 'Metric Interpretation',
                            desc: 'Support = prevalensi, Confidence = P(B|A) (probabilitas bersyarat), Lift = kekuatan asosiasi relatif. Lift > 1 berarti korelasi positif; Lift > 10 = asosiasi kuat secara praktis.',
                        },
                    ].map(m => (
                        <div key={m.title} className="rounded-lg p-3" style={{ background: 'var(--bg-panel-2)', border: '1px solid var(--border)' }}>
                            <div className="flex items-center gap-2 mb-1.5">
                                <span className="text-base">{m.icon}</span>
                                <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{m.title}</span>
                            </div>
                            <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{m.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
