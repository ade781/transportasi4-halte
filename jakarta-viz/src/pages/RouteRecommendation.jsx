import { useState, useEffect, useMemo, useCallback } from 'react'
import Map, { NavigationControl, ScaleControl } from 'react-map-gl/maplibre'
import DeckGL from '@deck.gl/react'
import { ScatterplotLayer, PathLayer, TextLayer, ArcLayer } from '@deck.gl/layers'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
    Search, ArrowRight, Users, TrendingUp, Route as RouteIcon,
    ArrowLeft, ChevronRight, Info, Zap, GitBranch, MapPin,
} from 'lucide-react'
import { CLUSTER_COLORS_HEX, CLUSTER_COLORS_RGB, MAP_STYLE, OSRM_BASE } from '../utils/constants'

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function haversineKm(a, b) {
    const R = 6371, toR = x => x * Math.PI / 180
    const dLat = toR(b.lat - a.lat), dLon = toR(b.lon - a.lon)
    const h = Math.sin(dLat / 2) ** 2 +
        Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}
function centroid(stops) {
    return {
        lat: stops.reduce((s, h) => s + h.lat, 0) / stops.length,
        lon: stops.reduce((s, h) => s + h.lon, 0) / stops.length,
    }
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
export default function RouteRecommendation() {
    /* â”€â”€ data state â”€â”€ */
    const [rules, setRules] = useState(null)
    const [transitPoints, setTransitPoints] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    /* â”€â”€ UI state â”€â”€ */
    const [selectedCluster, setSelectedCluster] = useState('all')
    const [selectedRule, setSelectedRule] = useState(null)
    const [searchQ, setSearchQ] = useState('')
    const [sortBy, setSortBy] = useState('count')
    /* 'all' | 'high' (lift â‰¥ 50) | 'med' (10 â‰¤ lift < 50) */
    const [transitFilter, setTransitFilter] = useState('all')

    /* â”€â”€ map state â”€â”€ */
    const [viewState, setViewState] = useState({
        longitude: 106.845, latitude: -6.2, zoom: 11, pitch: 0, bearing: 0,
    })
    const [lhsPath, setLhsPath] = useState(null)
    const [rhsPath, setRhsPath] = useState(null)
    const [routeLoading, setRouteLoading] = useState(false)
    const [odPairs, setOdPairs] = useState(null)
    const [halteStats, setHalteStats] = useState(null)

    /* â”€â”€ fetch â”€â”€ */
    useEffect(() => {
        Promise.all([
            fetch('/data/cluster_rules.json').then(r => r.json()),
            fetch('/data/transit_points.json').then(r => r.json()),
            fetch('/data/top_od_pairs.json').then(r => r.json()),
            fetch('/data/top_halte_stats.json').then(r => r.json()),
        ]).then(([cr, tp, od, hs]) => {
            setRules(cr); setTransitPoints(tp); setOdPairs(od); setHalteStats(hs)
            setLoading(false)
        }).catch(err => {
            console.error(err)
            setError('Gagal memuat data. Pastikan file data tersedia.')
            setLoading(false)
        })
    }, [])

    /* â”€â”€ derived: cluster labels â”€â”€ */
    const clusterLabels = useMemo(() => {
        if (!rules) return []
        return [...new Set(rules.map(r => r.cluster_label))]
    }, [rules])

    /* â”€â”€ derived: filtered & sorted rules â”€â”€ */
    const filteredRules = useMemo(() => {
        let list = rules || []
        if (selectedCluster !== 'all') {
            list = list.filter(r => r.cluster_label === selectedCluster)
        }
        if (transitFilter === 'high') {
            list = list.filter(r => r.lift >= 50)
        } else if (transitFilter === 'med') {
            list = list.filter(r => r.lift >= 10 && r.lift < 50)
        }
        if (searchQ.trim()) {
            const q = searchQ.toLowerCase()
            list = list.filter(r =>
                [...(r.lhs || []), ...(r.rhs || [])].some(c => c.toLowerCase().includes(q))
            )
        }
        const sorted = [...list]
        if (sortBy === 'count') sorted.sort((a, b) => (b.count || 0) - (a.count || 0))
        else if (sortBy === 'lift') sorted.sort((a, b) => (b.lift || 0) - (a.lift || 0))
        else if (sortBy === 'confidence') sorted.sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
        return sorted
    }, [selectedCluster, rules, searchQ, sortBy, transitFilter])

    /* â”€â”€ derived: counts per filter â”€â”€ */
    const transitCounts = useMemo(() => {
        if (!rules) return { all: 0, high: 0, med: 0 }
        const base = selectedCluster !== 'all' ? rules.filter(r => r.cluster_label === selectedCluster) : rules
        return {
            all: base.length,
            high: base.filter(r => r.lift >= 50).length,
            med: base.filter(r => r.lift >= 10 && r.lift < 50).length,
        }
    }, [rules, selectedCluster])

    /* â”€â”€ derived: corridor â†’ stops map â”€â”€ */
    const corridorStopsMap = useMemo(() => {
        if (!transitPoints) return {}
        const m = {}
        for (const tp of transitPoints) {
            if (tp.corridors && Array.isArray(tp.corridors)) {
                for (const corridor of tp.corridors) {
                    if (!m[corridor]) m[corridor] = []
                    m[corridor].push({
                        name: tp.name,
                        lat: tp.lat,
                        lon: tp.lon,
                        n_corridors: tp.n_corridors || tp.corridors.length || 0
                    })
                }
            }
        }
        return m
    }, [transitPoints])

    /* â”€â”€ derived: transit points lookup by name â”€â”€ */
    const transitLookup = useMemo(() => {
        if (!transitPoints) return {}
        const m = {}
        for (const tp of transitPoints) {
            m[tp.name] = tp
        }
        return m
    }, [transitPoints])
    /* — derived: halte tap-in/tap-out stats lookup — */
    const halteTapStats = useMemo(() => {
        if (!halteStats) return {}
        const m = {}
        for (const h of halteStats) {
            if (!m[h.name]) m[h.name] = { tapIn: 0, tapOut: 0 }
            if (h.point_type === 'TAP IN') m[h.name].tapIn = h.count
            else if (h.point_type === 'TAP OUT') m[h.name].tapOut = h.count
        }
        return m
    }, [halteStats])
    /* â"€â"€ derived: OD flows for selected rule â"€â"€ */
    const filteredOdFlows = useMemo(() => {
        if (!selectedRule || !odPairs) return []

        const lhsSet = new Set(selectedRule.lhs)
        const rhsSet = new Set(selectedRule.rhs)

        // Filter OD pairs: origin di lhs corridor, destination di rhs corridor
        return odPairs.filter(od =>
            lhsSet.has(od.corridor_from) && rhsSet.has(od.corridor_to)
        ).sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 2) // top 2 flows
    }, [selectedRule, odPairs])
    /* â”€â”€ derived: visualization data for the selected rule â”€â”€ */
    const ruleViz = useMemo(() => {
        if (!selectedRule) return null
        const lhsStops = selectedRule.lhs.flatMap(c => corridorStopsMap[c] || [])
        const rhsStops = selectedRule.rhs.flatMap(c => corridorStopsMap[c] || [])
        if (!lhsStops.length || !rhsStops.length) return null

        const lhsCenter = centroid(lhsStops)
        const rhsCenter = centroid(rhsStops)
        const distKm = haversineKm(lhsCenter, rhsCenter)

        /* Transit points from shared halte (from rule data, NOT closestPair) */
        /* transit_points are strings (halte names) â€” look up full data from transitLookup */
        const sharedTransitStops = (selectedRule.transit_points || [])
            .map(tpName => {
                const match = transitLookup[tpName]
                return match || null
            })
            .filter(tp => tp && tp.lat && tp.lon)

        return { lhsStops, rhsStops, lhsCenter, rhsCenter, distKm, sharedTransitStops }
    }, [selectedRule, corridorStopsMap, transitLookup])

    /* â”€â”€ fetch OSRM road route when selected rule changes â”€â”€ */
    useEffect(() => {
        if (!ruleViz) { setLhsPath(null); setRhsPath(null); return }
        const { lhsCenter, rhsCenter, lhsStops, rhsStops } = ruleViz
        setRouteLoading(true)

        const lhsSorted = [...lhsStops].sort((a, b) => (b.n_corridors || 0) - (a.n_corridors || 0)).slice(0, 5)
        const rhsSorted = [...rhsStops].sort((a, b) => (b.n_corridors || 0) - (a.n_corridors || 0)).slice(0, 5)

        const lhsWaypoints = [
            `${lhsCenter.lon},${lhsCenter.lat}`,
            ...lhsSorted.map(h => `${h.lon},${h.lat}`),
        ].join(';')
        const rhsWaypoints = [
            `${rhsCenter.lon},${rhsCenter.lat}`,
            ...rhsSorted.map(h => `${h.lon},${h.lat}`),
        ].join(';')

        const fetchRoute = (wp) =>
            fetch(`${OSRM_BASE}/${wp}?overview=full&geometries=geojson`)
                .then(r => r.json())
                .then(data => (data.code === 'Ok' && data.routes?.length) ? data.routes[0].geometry.coordinates : null)
                .catch(() => null)

        Promise.all([fetchRoute(lhsWaypoints), fetchRoute(rhsWaypoints)])
            .then(([lRoute, rRoute]) => {
                setLhsPath(lRoute || lhsSorted.map(h => [h.lon, h.lat]))
                setRhsPath(rRoute || rhsSorted.map(h => [h.lon, h.lat]))
            })
            .finally(() => setRouteLoading(false))
    }, [ruleViz])

    /* â”€â”€ DeckGL layers â”€â”€ */
    const layers = useMemo(() => {
        if (!transitPoints) return []
        const L = []

        if (ruleViz) {
            /* When rule selected: show all halte dimmed, then highlight LHS/RHS */
            L.push(new ScatterplotLayer({
                id: 'all-halte-bg', data: transitPoints,
                getPosition: d => [d.lon, d.lat],
                getFillColor: [55, 55, 55, 40],
                getRadius: 35, radiusUnits: 'meters',
                pickable: false,
            }))

            /* Origin-Destination Flow Arcs - max 1 arrow */
            if (filteredOdFlows.length > 0) {
                const maxCount = Math.max(...filteredOdFlows.map(od => od.count || 0))
                const odFlowsLimited = filteredOdFlows.slice(0, 1)
                L.push(new ArcLayer({
                    id: 'od-flow-arcs',
                    data: odFlowsLimited.map(od => ({
                        ...od,
                        source: [od.lon_from, od.lat_from],
                        target: [od.lon_to, od.lat_to],
                    })),
                    getSourcePosition: d => d.source,
                    getTargetPosition: d => d.target,
                    getSourceColor: [74, 158, 255, 200],
                    getTargetColor: [239, 68, 68, 200],
                    getWidth: d => Math.max(2, Math.min(12, (d.count / maxCount) * 8)),
                    pickable: true,
                }))
            }

            /* LHS halte (blue) - highlight */
            if (ruleViz.lhsStops && ruleViz.lhsStops.length > 0) {
                L.push(new ScatterplotLayer({
                    id: 'lhs', data: ruleViz.lhsStops,
                    getPosition: d => [d.lon, d.lat],
                    getFillColor: [74, 158, 255, 220],
                    getRadius: d => 70 + Math.sqrt(d.n_corridors || 1) * 8,
                    radiusUnits: 'meters', pickable: true,
                }))
            }

            /* RHS halte (red) - highlight */
            if (ruleViz.rhsStops && ruleViz.rhsStops.length > 0) {
                L.push(new ScatterplotLayer({
                    id: 'rhs', data: ruleViz.rhsStops,
                    getPosition: d => [d.lon, d.lat],
                    getFillColor: [239, 68, 68, 220],
                    getRadius: d => 70 + Math.sqrt(d.n_corridors || 1) * 8,
                    radiusUnits: 'meters', pickable: true,
                }))
            }

            /* â”€â”€ SHARED TRANSIT HALTE (amber, larger) â”€â”€ */
            if (ruleViz.sharedTransitStops.length > 0) {
                L.push(new ScatterplotLayer({
                    id: 'transit-shared', data: ruleViz.sharedTransitStops,
                    getPosition: d => [d.lon, d.lat],
                    getFillColor: [245, 158, 11, 240],
                    getRadius: 120, radiusUnits: 'meters', pickable: true,
                    stroked: true, getLineColor: [245, 158, 11, 100], lineWidthMinPixels: 2,
                }))
                /* glow ring */
                L.push(new ScatterplotLayer({
                    id: 'transit-glow', data: ruleViz.sharedTransitStops,
                    getPosition: d => [d.lon, d.lat],
                    getFillColor: [245, 158, 11, 40],
                    getRadius: 200, radiusUnits: 'meters',
                }))
            }

            /* labels at higher zoom */
            if (viewState.zoom >= 12) {
                // Labels removed
            }

            /* proposed direct route - OSRM road path */
            /* LHS corridor route (blue) */
            if (lhsPath && lhsPath.length > 1) {
                L.push(new PathLayer({
                    id: 'lhs-route-glow',
                    data: [{ path: lhsPath }],
                    getPath: d => d.path,
                    getColor: [59, 130, 246, 60],
                    getWidth: 14, widthUnits: 'pixels',
                    capRounded: true, jointRounded: true,
                }))
                L.push(new PathLayer({
                    id: 'lhs-route',
                    data: [{ path: lhsPath }],
                    getPath: d => d.path,
                    getColor: [59, 130, 246, 220],
                    getWidth: 4, widthUnits: 'pixels',
                    capRounded: true, jointRounded: true,
                }))
            }
            /* RHS corridor route (red) */
            if (rhsPath && rhsPath.length > 1) {
                L.push(new PathLayer({
                    id: 'rhs-route-glow',
                    data: [{ path: rhsPath }],
                    getPath: d => d.path,
                    getColor: [239, 68, 68, 60],
                    getWidth: 14, widthUnits: 'pixels',
                    capRounded: true, jointRounded: true,
                }))
                L.push(new PathLayer({
                    id: 'rhs-route',
                    data: [{ path: rhsPath }],
                    getPath: d => d.path,
                    getColor: [239, 68, 68, 220],
                    getWidth: 4, widthUnits: 'pixels',
                    capRounded: true, jointRounded: true,
                }))
            }
        } else {
            /* NO rule selected - show all halte colored by cluster */
            L.push(new ScatterplotLayer({
                id: 'all-halte', data: transitPoints,
                getPosition: d => [d.lon, d.lat],
                getFillColor: d => {
                    const nc = d.n_corridors || 1
                    if (nc >= 8) return [220, 53, 69, 180]
                    if (nc >= 5) return [255, 193, 7, 170]
                    if (nc >= 3) return [40, 167, 69, 160]
                    return [128, 128, 128, 140]
                },
                getRadius: d => 45 + Math.sqrt(d.n_corridors || 1) * 8,
                radiusUnits: 'meters', pickable: true,
            }))
        }

        return L
    }, [transitPoints, ruleViz, viewState.zoom, lhsPath, rhsPath, filteredOdFlows])

    const onViewStateChange = useCallback(({ viewState: vs }) => setViewState(vs), [])

    /* â”€â”€ actions â”€â”€ */
    const handleSelectRule = rule => {
        setSelectedRule(rule)
        const allStops = [
            ...rule.lhs.flatMap(c => corridorStopsMap[c] || []),
            ...rule.rhs.flatMap(c => corridorStopsMap[c] || []),
        ]
        if (allStops.length) {
            const c = centroid(allStops)
            setViewState(v => ({ ...v, longitude: c.lon, latitude: c.lat, zoom: 12, transitionDuration: 800 }))
        }
    }

    /* â•â•â•â•â•â•â•â•â•â•â• RENDER â•â•â•â•â•â•â•â•â•â•â• */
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
                <button onClick={() => window.location.reload()}
                    className="text-xs px-4 py-2 rounded-lg"
                    style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(74,158,255,0.3)' }}>
                    Refresh
                </button>
            </div>
        </div>
    )

    return (
        <div className="flex h-full relative overflow-hidden">

            {/* â•â•â•â• LEFT PANEL â€” compact rule list â•â•â•â• */}
            <div className="w-72 shrink-0 flex flex-col h-full overflow-hidden z-10"
                style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}>

                {/* header */}
                <div className="px-4 pt-4 pb-3 shrink-0 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2 mb-1">
                        <RouteIcon size={14} style={{ color: 'var(--accent)' }} />
                        <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Rekomendasi Rute</span>
                    </div>
                    <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                        Pasangan koridor dengan pola transit kuat. Klik untuk detail & visualisasi peta.
                    </p>
                </div>

                {/* search + sort */}
                <div className="px-3 py-2.5 shrink-0 space-y-2 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="flex items-center gap-2 rounded-lg px-3 py-1.5"
                        style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                        <Search size={12} style={{ color: 'var(--text-muted)' }} />
                        <input type="text" placeholder="Cari koridor..." value={searchQ}
                            onChange={e => { setSearchQ(e.target.value); setSelectedRule(null) }}
                            className="flex-1 bg-transparent text-xs outline-none" style={{ color: 'var(--text-primary)' }} />
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        {[['count', 'Txn'], ['lift', 'Lift'], ['confidence', 'Conf']].map(([k, l]) => (
                            <button key={k} onClick={() => setSortBy(k)}
                                className="py-1 rounded text-[10px] font-semibold transition-all"
                                style={{
                                    background: sortBy === k ? 'var(--accent-dim)' : 'transparent',
                                    color: sortBy === k ? 'var(--accent)' : 'var(--text-muted)',
                                    border: sortBy === k ? '1px solid rgba(74,158,255,0.3)' : '1px solid var(--border)',
                                }}>{l}</button>
                        ))}
                    </div>
                </div>

                {/* rule count strip or back button */}
                {!selectedRule && (
                    <div className="px-3 py-1.5 text-[10px] shrink-0 border-b flex items-center justify-between"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
                        <span><strong style={{ color: 'var(--text-primary)' }}>{filteredRules.length}</strong> aturan</span>
                    </div>
                )}

                {/* rule list - show all when no selection */}
                {!selectedRule && (
                    <div className="flex-1 overflow-y-auto min-h-0">
                        {filteredRules.length === 0 && (
                            <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>
                                <RouteIcon size={24} className="mx-auto mb-2 opacity-30" />
                                <div className="text-xs">Tidak ada pola ditemukan</div>
                            </div>
                        )}
                        {filteredRules.map((rule, i) => {
                            const isSelected = selectedRule === rule
                            const clColor = CLUSTER_COLORS_HEX[rule.cluster_label] || '#888'
                            const liftColor = rule.lift >= 50 ? '#ef4444' : rule.lift >= 20 ? '#f59e0b' : 'var(--accent)'
                            return (
                                <div key={i}
                                    className="px-3 py-2.5 cursor-pointer border-b transition-all"
                                    style={{
                                        borderColor: 'var(--border)',
                                        background: isSelected ? 'rgba(74,158,255,0.07)' : 'transparent',
                                        borderLeft: isSelected ? '3px solid var(--accent)' : '3px solid transparent',
                                    }}
                                    onClick={() => handleSelectRule(rule)}>
                                    {/* corridor chips */}
                                    <div className="flex items-center gap-1 flex-wrap mb-1.5">
                                        {rule.lhs.map(c => (
                                            <span key={c} className="text-[9px] px-1.5 py-0.5 rounded"
                                                style={{ background: 'rgba(74,158,255,0.1)', color: '#4a9eff' }}>{c}</span>
                                        ))}
                                        <ArrowRight size={9} style={{ color: 'var(--text-muted)' }} />
                                        {rule.rhs.map(c => (
                                            <span key={c} className="text-[9px] px-1.5 py-0.5 rounded"
                                                style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{c}</span>
                                        ))}
                                        {rule.has_valid_transit && <MapPin size={9} style={{ color: '#f59e0b' }} />}
                                    </div>
                                    {/* metrics */}
                                    <div className="flex items-center gap-2 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                                        <span className="font-mono font-bold" style={{ color: liftColor }}>L:{rule.lift?.toFixed(1)}</span>
                                        <span>{rule.count} txn</span>
                                        <span className="ml-auto text-[8px] font-semibold px-1 py-0.5 rounded"
                                            style={{ background: `${clColor}18`, color: clColor }}>
                                            {rule.cluster_label?.split(' ').slice(-1)[0]}
                                        </span>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* selected rule detail - show only when rule is selected */}
                {selectedRule && (
                    <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
                        {/* back button */}
                        <div className="px-3 py-2.5 shrink-0 border-b" style={{ borderColor: 'var(--border)' }}>
                            <button onClick={() => setSelectedRule(null)}
                                className="flex items-center gap-1.5 text-[11px] px-2 py-1.5 rounded"
                                style={{ color: 'var(--accent)', background: 'rgba(74,158,255,0.08)', border: '1px solid rgba(74,158,255,0.2)' }}>
                                <ArrowLeft size={12} />
                                Kembali ke list
                            </button>
                        </div>

                        {/* single rule display - large */}
                        <div className="px-3 py-3 shrink-0 border-b" style={{ borderColor: 'var(--border)' }}>
                            <div className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>Pola Transit Terpilih</div>

                            {/* big corridor display */}
                            <div className="flex items-center gap-3 mb-4 p-3 rounded-lg"
                                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                <div className="flex-1">
                                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Dari</div>
                                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                        {selectedRule.lhs.map(c => (
                                            <span key={c} className="text-sm px-2.5 py-1.5 rounded-lg font-semibold"
                                                style={{ background: 'rgba(74,158,255,0.15)', color: '#4a9eff', border: '1px solid rgba(74,158,255,0.3)' }}>
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-center mb-4">
                                <div className="flex items-center gap-2 px-3 py-2 rounded"
                                    style={{ background: 'rgba(74,158,255,0.08)', border: '1px solid rgba(74,158,255,0.2)' }}>
                                    <ArrowRight size={14} style={{ color: 'var(--accent)' }} />
                                    <span className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>Ke</span>
                                </div>
                            </div>

                            <div className="flex-1">
                                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Tujuan</div>
                                <div className="flex items-center gap-1.5 flex-wrap mt-1 p-3 rounded-lg"
                                    style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    {selectedRule.rhs.map(c => (
                                        <span key={c} className="text-sm px-2.5 py-1.5 rounded-lg font-semibold"
                                            style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>
                                            {c}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* quick info */}
                        <div className="px-3 py-3 shrink-0 space-y-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
                            <div className="flex items-center justify-between p-2 rounded" style={{ background: 'var(--bg-base)' }}>
                                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Perjalanan Cocok</span>
                                <span className="text-sm font-bold" style={{ color: '#4a9eff' }}>{selectedRule.count?.toLocaleString('id') || '-'}</span>
                            </div>
                            {selectedRule.count_lhs != null && (
                                <div className="flex items-center justify-between p-2 rounded" style={{ background: 'var(--bg-base)' }}>
                                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Perjalanan Asal</span>
                                    <span className="text-sm font-bold" style={{ color: '#94a3b8' }}>{selectedRule.count_lhs?.toLocaleString('id') || '-'}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between p-2 rounded" style={{ background: 'var(--bg-base)' }}>
                                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Lift</span>
                                <span className="text-sm font-bold font-mono" style={{ color: '#f59e0b' }}>{selectedRule.lift?.toFixed(1) || '-'}</span>
                            </div>
                            <div className="flex items-center justify-between p-2 rounded" style={{ background: 'var(--bg-base)' }}>
                                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Confidence</span>
                                <span className="text-sm font-bold font-mono" style={{ color: '#10b981' }}>{selectedRule.confidence != null ? (selectedRule.confidence * 100).toFixed(0) + '%' : '-'}</span>
                            </div>
                            {selectedRule.cluster_label && (
                                <div className="flex items-center justify-between p-2 rounded" style={{ background: 'var(--bg-base)' }}>
                                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Klaster</span>
                                    <span className="text-[10px] font-semibold" style={{ color: CLUSTER_COLORS_HEX[selectedRule.cluster_label] }}>
                                        {selectedRule.cluster_label}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* transit indicator */}
                        <div className="px-3 py-2 shrink-0">
                            {selectedRule.has_valid_transit && (
                                <div className="flex items-center gap-1.5 px-3 py-2 rounded" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                                    <MapPin size={12} style={{ color: '#f59e0b' }} />
                                    <span className="text-[10px]" style={{ color: '#f59e0b' }}>Ada halte bersama untuk transit</span>
                                </div>
                            )}
                            {!selectedRule.has_valid_transit && (
                                <div className="flex items-center gap-1.5 px-3 py-2 rounded" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                    <span className="text-[10px]" style={{ color: '#ef4444' }}>Tidak ada halte bersama</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* â•â•â•â• MAP (center, fills rest of width) â•â•â•â• */}
            <div className="flex-1 relative min-w-0 h-full">
                <DeckGL viewState={viewState} onViewStateChange={onViewStateChange}
                    controller={{ touchRotate: true, dragRotate: true }} layers={layers}
                    getCursor={({ isDragging, isHovering }) => isDragging ? 'grabbing' : isHovering ? 'pointer' : 'grab'}>
                    <Map mapStyle={MAP_STYLE} attributionControl={false}>
                        <NavigationControl position="bottom-left" showCompass showZoom />
                        <ScaleControl position="bottom-left" unit="metric" />
                    </Map>
                </DeckGL>

                {/* â”€â”€ cluster + lift filter pills OVERLAY â”€â”€ */}
                <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5 max-w-lg">
                    {/* cluster pills */}
                    <button onClick={() => { setSelectedCluster('all'); setSelectedRule(null) }}
                        className="px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all"
                        style={{
                            background: selectedCluster === 'all' ? 'var(--accent-dim)' : 'rgba(26,26,26,0.85)',
                            color: selectedCluster === 'all' ? 'var(--accent)' : 'var(--text-muted)',
                            border: selectedCluster === 'all' ? '1px solid rgba(74,158,255,0.4)' : '1px solid var(--border)',
                            backdropFilter: 'blur(8px)',
                        }}>
                        Semua
                    </button>
                    {clusterLabels.map(l => {
                        const col = CLUSTER_COLORS_HEX[l] || '#888'
                        return (
                            <button key={l} onClick={() => { setSelectedCluster(l); setSelectedRule(null) }}
                                className="px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all"
                                style={{
                                    background: selectedCluster === l ? `${col}22` : 'rgba(26,26,26,0.85)',
                                    color: selectedCluster === l ? col : 'var(--text-muted)',
                                    border: selectedCluster === l ? `1px solid ${col}55` : '1px solid var(--border)',
                                    backdropFilter: 'blur(8px)',
                                }}>
                                <span className="inline-block w-1.5 h-1.5 rounded-full mr-1" style={{ background: col }} />
                                {l}
                            </button>
                        )
                    })}
                    {/* lift filter pills */}
                    <div className="w-full h-0" />
                    {[
                        { k: 'all', l: 'Lift: Semua', color: 'var(--text-muted)' },
                        { k: 'high', l: 'Lift >= 50', color: '#ef4444' },
                        { k: 'med', l: 'Lift 10-50', color: '#f59e0b' },
                    ].map(f => (
                        <button key={f.k} onClick={() => { setTransitFilter(f.k); setSelectedRule(null) }}
                            className="px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all"
                            style={{
                                background: transitFilter === f.k ? `rgba(26,26,26,0.95)` : 'rgba(26,26,26,0.75)',
                                color: transitFilter === f.k ? f.color : 'var(--text-muted)',
                                border: transitFilter === f.k ? `1px solid ${f.color}55` : '1px solid var(--border)',
                                backdropFilter: 'blur(8px)',
                            }}>
                            {f.l} ({transitCounts[f.k]})
                        </button>
                    ))}
                </div>

                {/* â”€â”€ no rule hint â”€â”€ */}
                {!selectedRule && (
                    <div className="absolute bottom-10 right-3 z-10 rounded-xl p-3 max-w-[240px]"
                        style={{ background: 'rgba(26,26,26,0.92)', border: '1px solid var(--border)', backdropFilter: 'blur(8px)' }}>
                        <div className="flex items-start gap-2">
                            <Info size={13} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }} />
                            <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Peta halte</strong> diwarnai per klaster GMM.
                                Pilih pola transit di panel kiri untuk melihat visualisasi rute rekomendasi.
                            </p>
                        </div>
                    </div>
                )}

                {/* â”€â”€ loading indicator â”€â”€ */}
                {routeLoading && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-4 py-2 rounded-lg"
                        style={{ background: 'rgba(26,26,26,0.9)', border: '1px solid var(--border)' }}>
                        <div className="flex gap-1.5 items-center">
                            <div className="flex gap-1">
                                {[0, 1, 2].map(i => (
                                    <div key={i} className="w-1 h-4 rounded-full"
                                        style={{ background: 'var(--accent)', animation: 'pulse-dot 1s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />
                                ))}
                            </div>
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Memuat rute...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* â•â•â•â• RIGHT DETAIL PANEL â€” slides in â•â•â•â• */}
            <div className="absolute top-0 right-0 h-full z-20 transition-all duration-300 ease-in-out overflow-y-auto"
                style={{
                    width: selectedRule ? '360px' : '0',
                    background: 'var(--bg-panel)',
                    borderLeft: selectedRule ? '1px solid var(--border)' : 'none',
                    overflowX: 'hidden',
                }}>
                {selectedRule && (
                    <div className="w-[360px] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Detail Pola Transit</span>
                            <button onClick={() => setSelectedRule(null)}
                                className="text-[11px] px-2 py-1 rounded hover:opacity-80"
                                style={{ color: 'var(--text-muted)', background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                tutup ×
                            </button>
                        </div>

                        {/* corridor badges */}
                        <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-[9px] uppercase tracking-widest mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>Pola Transit</div>
                            <div className="flex items-center gap-2 flex-wrap">
                                {selectedRule.lhs.map(c => (
                                    <span key={c} className="text-[11px] px-2 py-1 rounded-full"
                                        style={{ background: 'rgba(74,158,255,0.12)', color: '#4a9eff', border: '1px solid rgba(74,158,255,0.25)' }}>
                                        {c}
                                    </span>
                                ))}
                                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                                {selectedRule.rhs.map(c => (
                                    <span key={c} className="text-[11px] px-2 py-1 rounded-full"
                                        style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' }}>
                                        {c}
                                    </span>
                                ))}
                            </div>
                            {selectedRule.cluster_label && (
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full" style={{ background: CLUSTER_COLORS_HEX[selectedRule.cluster_label] }} />
                                    <span className="text-[10px]" style={{ color: CLUSTER_COLORS_HEX[selectedRule.cluster_label] }}>
                                        {selectedRule.cluster_label}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* metrics */}
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { label: 'Transaksi', value: selectedRule.count?.toLocaleString('id') || '-', color: '#4a9eff' },
                                { label: 'Lift', value: selectedRule.lift?.toFixed(1) || '-', color: '#f59e0b' },
                                { label: 'Confidence', value: selectedRule.confidence != null ? (selectedRule.confidence * 100).toFixed(0) + '%' : '-', color: '#10b981' },
                            ].map(m => (
                                <div key={m.label} className="rounded-lg p-2.5 text-center"
                                    style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{m.label}</div>
                                    <div className="text-lg font-bold font-mono" style={{ color: m.color }}>{m.value}</div>
                                </div>
                            ))}
                        </div>

                        {/* transit points */}
                        {selectedRule.has_valid_transit && selectedRule.transit_points?.length > 0 && (
                            <div className="rounded-xl p-3.5"
                                style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.25)' }}>
                                <div className="flex items-center gap-2 mb-2">
                                    <MapPin size={13} style={{ color: '#f59e0b' }} />
                                    <span className="text-[11px] font-semibold" style={{ color: '#f59e0b' }}>
                                        Halte Bersama ({selectedRule.transit_points.length})
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedRule.transit_points.map(tpName => {
                                        const tpData = transitLookup[tpName]
                                        return (
                                            <span key={tpName}
                                                className={`text-[10px] px-2 py-1 rounded-full ${tpData ? 'cursor-pointer hover:opacity-80' : 'opacity-60'}`}
                                                style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.35)' }}
                                                onClick={() => {
                                                    if (tpData) setViewState(v => ({ ...v, longitude: tpData.lon, latitude: tpData.lat, zoom: 16, transitionDuration: 600 }))
                                                }}>
                                                <MapPin size={9} className="inline mr-0.5" /> {tpName}
                                            </span>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {!selectedRule.has_valid_transit && (
                            <div className="rounded-xl p-3"
                                style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                <p className="text-[10px]" style={{ color: '#ef4444' }}>
                                    Tidak ada halte bersama - penumpang harus berjalan kaki untuk transit.
                                </p>
                            </div>
                        )}

                        {/* recommendation box */}
                        <div className="rounded-xl p-4"
                            style={{
                                background: 'linear-gradient(135deg, rgba(74,158,255,0.08), rgba(239,68,68,0.08))',
                                border: '1px solid rgba(74,158,255,0.2)',
                            }}>
                            <div className="flex items-center gap-2 mb-2">
                                <Info size={13} style={{ color: 'var(--accent)' }} />
                                <span className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>Rekomendasi</span>
                            </div>
                            <ul className="space-y-2 text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                                <li>
                                    <strong>{selectedRule.count}</strong> perjalanan cocok dari{' '}
                                    {selectedRule.count_lhs != null && <><strong>{selectedRule.count_lhs?.toLocaleString('id')}</strong> perjalanan asal </>}
                                    klaster{' '}
                                    {selectedRule.cluster_label && <span style={{ color: CLUSTER_COLORS_HEX[selectedRule.cluster_label] }}>{selectedRule.cluster_label}</span>}{' '}
                                    — lift {selectedRule.lift?.toFixed(0)}x dari acak.
                                </li>
                                {ruleViz && (
                                    <li>
                                        Jarak antar pusat koridor ~<strong>{ruleViz.distKm.toFixed(1)} km</strong>.
                                        {ruleViz.sharedTransitStops.length > 0 && (
                                            <> <strong style={{ color: '#f59e0b' }}>{ruleViz.sharedTransitStops.length} halte bersama</strong> tersedia.</>
                                        )}
                                    </li>
                                )}
                                <li>
                                    <Zap size={11} className="inline mr-1" style={{ color: '#10b981' }} />
                                    <strong style={{ color: '#10b981' }}>Buat rute langsung</strong>{' '}
                                    <span style={{ color: '#4a9eff' }}>{selectedRule.lhs.join(', ')}</span>{' '}
                                    {'->'}{' '}
                                    <span style={{ color: '#ef4444' }}>{selectedRule.rhs.join(', ')}</span>
                                    {selectedRule.has_valid_transit ? ', melewati halte bersama.' : ', karena transit tidak tersedia.'}
                                </li>
                            </ul>
                        </div>

                        {/* halte lists */}
                        {ruleViz && (
                            <>
                                <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <div className="text-[10px] font-semibold mb-1.5" style={{ color: '#4a9eff' }}>
                                        Halte Asal: {selectedRule.lhs.join(', ')} ({ruleViz.lhsStops.length})
                                    </div>
                                    {ruleViz.lhsStops.sort((a, b) => (b.n_corridors || 0) - (a.n_corridors || 0)).slice(0, 8).map(h => {
                                        const ts = halteTapStats[h.name]
                                        return (
                                            <div key={h.name} className="flex items-center gap-2 py-0.5 text-[10px] cursor-pointer hover:opacity-70"
                                                onClick={() => setViewState(v => ({ ...v, longitude: h.lon, latitude: h.lat, zoom: 15, transitionDuration: 600 }))}>
                                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#4a9eff' }} />
                                                <span className="flex-1 truncate" style={{ color: 'var(--text-primary)' }}>{h.name}</span>
                                                {ts && <span className="font-mono text-[9px] whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>in:{ts.tapIn.toLocaleString('id')} out:{ts.tapOut.toLocaleString('id')}</span>}
                                                {!ts && <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{(h.n_corridors || 0)} koridor</span>}
                                            </div>
                                        )
                                    })}
                                    {ruleViz.lhsStops.length > 8 && <div className="text-[9px] mt-1" style={{ color: 'var(--text-muted)' }}>+{ruleViz.lhsStops.length - 8} lainnya</div>}
                                </div>
                                <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <div className="text-[10px] font-semibold mb-1.5" style={{ color: '#ef4444' }}>
                                        Halte Tujuan: {selectedRule.rhs.join(', ')} ({ruleViz.rhsStops.length})
                                    </div>
                                    {ruleViz.rhsStops.sort((a, b) => (b.n_corridors || 0) - (a.n_corridors || 0)).slice(0, 8).map(h => {
                                        const ts = halteTapStats[h.name]
                                        return (
                                            <div key={h.name} className="flex items-center gap-2 py-0.5 text-[10px] cursor-pointer hover:opacity-70"
                                                onClick={() => setViewState(v => ({ ...v, longitude: h.lon, latitude: h.lat, zoom: 15, transitionDuration: 600 }))}>
                                                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#ef4444' }} />
                                                <span className="flex-1 truncate" style={{ color: 'var(--text-primary)' }}>{h.name}</span>
                                                {ts && <span className="font-mono text-[9px] whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>in:{ts.tapIn.toLocaleString('id')} out:{ts.tapOut.toLocaleString('id')}</span>}
                                                {!ts && <span className="font-mono text-[9px]" style={{ color: 'var(--text-muted)' }}>{(h.n_corridors || 0)} koridor</span>}
                                            </div>
                                        )
                                    })}
                                    {ruleViz.rhsStops.length > 8 && <div className="text-[9px] mt-1" style={{ color: 'var(--text-muted)' }}>+{ruleViz.rhsStops.length - 8} lainnya</div>}
                                </div>

                                {/* --- Tap In / Tap Out Summary --- */}
                                {(() => {
                                    const lhsTap = ruleViz.lhsStops.reduce((acc, h) => {
                                        const t = halteTapStats[h.name]
                                        if (t) { acc.tapIn += t.tapIn; acc.tapOut += t.tapOut }
                                        return acc
                                    }, { tapIn: 0, tapOut: 0 })
                                    const rhsTap = ruleViz.rhsStops.reduce((acc, h) => {
                                        const t = halteTapStats[h.name]
                                        if (t) { acc.tapIn += t.tapIn; acc.tapOut += t.tapOut }
                                        return acc
                                    }, { tapIn: 0, tapOut: 0 })
                                    return (
                                        <div className="rounded-xl p-3.5" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                            <div className="text-[9px] uppercase tracking-widest mb-2 font-semibold" style={{ color: 'var(--text-muted)' }}>Data Tap In / Tap Out</div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="rounded-lg p-2" style={{ background: 'rgba(74,158,255,0.06)', border: '1px solid rgba(74,158,255,0.2)' }}>
                                                    <div className="text-[9px] mb-1 font-semibold" style={{ color: '#4a9eff' }}>Koridor Asal</div>
                                                    <div className="flex justify-between text-[10px]">
                                                        <span style={{ color: 'var(--text-muted)' }}>Tap In</span>
                                                        <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>{lhsTap.tapIn.toLocaleString('id')}</span>
                                                    </div>
                                                    <div className="flex justify-between text-[10px]">
                                                        <span style={{ color: 'var(--text-muted)' }}>Tap Out</span>
                                                        <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>{lhsTap.tapOut.toLocaleString('id')}</span>
                                                    </div>
                                                </div>
                                                <div className="rounded-lg p-2" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                                    <div className="text-[9px] mb-1 font-semibold" style={{ color: '#ef4444' }}>Koridor Tujuan</div>
                                                    <div className="flex justify-between text-[10px]">
                                                        <span style={{ color: 'var(--text-muted)' }}>Tap In</span>
                                                        <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>{rhsTap.tapIn.toLocaleString('id')}</span>
                                                    </div>
                                                    <div className="flex justify-between text-[10px]">
                                                        <span style={{ color: 'var(--text-muted)' }}>Tap Out</span>
                                                        <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>{rhsTap.tapOut.toLocaleString('id')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })()}
                            </>
                        )}

                        {/* legend */}
                        <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-[10px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Legenda Peta</div>
                            <div className="space-y-1.5">
                                {[
                                    { color: '#4a9eff', label: 'Halte Koridor Asal' },
                                    { color: '#ef4444', label: 'Halte Koridor Tujuan' },
                                    { color: '#f59e0b', label: 'Halte Bersama (Transit)' },
                                    { color: '#3b82f6', label: 'Rute Asal (Biru)', line: true },
                                    { color: '#ef4444', label: 'Rute Tujuan (Merah)', line: true },
                                ].map(l => (
                                    <div key={l.label} className="flex items-center gap-1.5">
                                        {l.line
                                            ? <span className="w-5 h-0.5 rounded flex-shrink-0" style={{ background: l.color }} />
                                            : <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: l.color }} />
                                        }
                                        <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{l.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
