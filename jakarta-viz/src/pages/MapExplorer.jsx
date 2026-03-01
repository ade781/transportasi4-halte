import { useCallback, useMemo, useState, useEffect, useRef } from 'react'
import MapGL, { NavigationControl, ScaleControl, useControl } from 'react-map-gl/maplibre'
import { MapboxOverlay } from '@deck.gl/mapbox'
import { ScatterplotLayer, PathLayer, TextLayer, ArcLayer } from '@deck.gl/layers'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Search, ChevronRight, MapPin, ArrowLeft, Route as RouteIcon, BarChart2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { CLUSTER_COLORS_HEX, CLUSTER_COLORS_RGB, MAP_STYLE, OSRM_BASE } from '../utils/constants'

/* ── DeckGL overlay hooked into react-map-gl (recommended v9 pattern) ── */
function DeckGLOverlay({ layers }) {
    const overlay = useControl(() => new MapboxOverlay({ interleaved: false }))
    overlay.setProps({ layers })
    return null
}

/* ── helpers ── */
const NEON = [
    [0, 255, 198], [255, 82, 82], [130, 80, 255], [255, 200, 0], [0, 200, 255],
    [255, 100, 180], [80, 255, 120], [255, 160, 40], [40, 200, 255], [200, 255, 80],
]
const _cc = new Map()
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; return Math.abs(h) }
function getCorridorColor(id) {
    if (_cc.has(id)) return _cc.get(id)
    const c = NEON[hashStr(id) % NEON.length]; _cc.set(id, c); return c
}
function rgbHex([r, g, b]) { return `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')}` }

const VIEW_MODES = [
    { id: 'corridor', label: 'Koridor' },
    { id: 'cluster', label: 'Klaster' },
    { id: 'density', label: 'Kepadatan' },
    { id: 'od', label: 'OD Flow' },
]

/* ═══════════════════════════════════════════════ */
export default function MapExplorer() {
    const mapRef = useRef(null)
    const [viewState, setViewState] = useState({
        longitude: 106.845, latitude: -6.2, zoom: 11, pitch: 0, bearing: 0,
    })
    const flyTo = useCallback((lng, lat, zoom, duration = 800) => {
        const m = mapRef.current
        if (m) m.flyTo({ center: [lng, lat], zoom, duration })
        else setViewState(v => ({ ...v, longitude: lng, latitude: lat, zoom }))
    }, [])
    const [viewMode, setViewMode] = useState('cluster')
    const [halteData, setHalteData] = useState([])
    const [corridorDensity, setCorridorDensity] = useState([])
    const [odPairs, setOdPairs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCorridor, setSelectedCorridor] = useState(null)
    const [tooltipInfo, setTooltipInfo] = useState(null)
    const [routePath, setRoutePath] = useState(null)
    const [corridorHourly, setCorridorHourly] = useState({})

    useEffect(() => {
        Promise.all([
            fetch('/data/transit_points.json').then(r => r.json()),
            fetch('/data/corridor_density.json').then(r => r.json()),
            fetch('/data/top_od_pairs.json').then(r => r.json()),
            fetch('/data/corridor_hourly.json').then(r => r.json()),
        ]).then(([tp, cd, od, ch]) => {
            // Transform transit_points to halte format with corridor info
            const halte = tp.map((point, idx) => ({
                id: idx,
                name: point.name,
                lat: point.lat,
                lon: point.lon,
                corridors: point.corridors || [],
                n_corridors: point.n_corridors || point.corridors?.length || 0,
                trips: point.n_corridors ? point.n_corridors * 100 : 0
            }))
            setHalteData(halte)
            setCorridorDensity(cd)
            // Only keep top 200 OD pairs sorted by count to prevent lag
            const topOd = od.sort((a, b) => (b.count || 0) - (a.count || 0)).slice(0, 200)
            setOdPairs(topOd)
            const hourlyMap = {}
            if (Array.isArray(ch)) ch.forEach(c => { hourlyMap[c.corridorName] = c.hourly })
            setCorridorHourly(hourlyMap)
            setLoading(false)
        }).catch(err => {
            console.error(err); setError('Gagal memuat data peta.'); setLoading(false)
        })
    }, [])

    const filteredHalte = useMemo(() => {
        // Always show ALL halte on the map
        return halteData
    }, [halteData])

    /* halte filtered for sidebar (only when corridor selected) */
    const corridorHalte = useMemo(() => {
        if (!halteData || !selectedCorridor) return []
        return halteData.filter(h =>
            h.corridors && h.corridors.some(c => c === selectedCorridor)
        ).sort((a, b) => (b.n_corridors || 0) - (a.n_corridors || 0))
    }, [halteData, selectedCorridor])

    const maxTrips = useMemo(() => {
        if (!halteData || halteData.length === 0) return 1
        return Math.max(...halteData.map(h => h.trips || h.n_corridors || 0), 1)
    }, [halteData])

    const corridorList = useMemo(() => corridorDensity.slice(0, 50), [corridorDensity])

    const filteredCorridorList = useMemo(() => {
        if (!searchQuery.trim()) return corridorList
        const q = searchQuery.toLowerCase()
        return corridorList.filter(c => c.corridorName.toLowerCase().includes(q) || c.corridorID.toLowerCase().includes(q))
    }, [corridorList, searchQuery])

    /* OSRM route for selected corridor */
    useEffect(() => {
        if (!selectedCorridor || !halteData) { setRoutePath(null); return }
        const stops = halteData.filter(h =>
            h.corridors && Array.isArray(h.corridors) &&
            h.corridors.some(c => c === selectedCorridor)
        )
        if (stops.length < 2) return
        const sampled = stops.length > 20
            ? stops.filter((_, i) => i % Math.ceil(stops.length / 20) === 0 || i === stops.length - 1) : stops
        const coords = sampled.map(h => `${h.lon},${h.lat}`).join(';')
        fetch(`${OSRM_BASE}/${coords}?overview=full&geometries=geojson`)
            .then(r => r.json()).then(data => {
                if (data.code === 'Ok' && data.routes?.length) setRoutePath(data.routes[0].geometry.coordinates)
                else setRoutePath(stops.map(h => [h.lon, h.lat]))
            }).catch(() => setRoutePath(stops.map(h => [h.lon, h.lat])))
    }, [selectedCorridor, halteData])

    /* deck.gl layers */
    const layers = useMemo(() => {
        const L = []

        /* route path */
        if (selectedCorridor && routePath) {
            const cc = getCorridorColor(selectedCorridor)
            L.push(new PathLayer({
                id: 'route-glow', data: [{ path: routePath }],
                getPath: d => d.path, getColor: [...cc, 50], getWidth: 14,
                widthUnits: 'pixels', capRounded: true, jointRounded: true,
            }))
            L.push(new PathLayer({
                id: 'route-line', data: [{ path: routePath }],
                getPath: d => d.path, getColor: [...cc, 220], getWidth: 5,
                widthUnits: 'pixels', capRounded: true, jointRounded: true,
            }))
        }

        /* OD arcs - max 1 arrow */
        if (viewMode === 'od') {
            L.push(new ArcLayer({
                id: 'od-arcs', data: odPairs.slice(0, 1),
                getSourcePosition: d => [d.lon_from, d.lat_from],
                getTargetPosition: d => [d.lon_to, d.lat_to],
                getSourceColor: [74, 158, 255, 160], getTargetColor: [16, 185, 129, 160],
                getWidth: d => Math.max(1, Math.sqrt(d.count || 1) / 5),
                widthUnits: 'pixels', pickable: true,
            }))
        }

        /* halte scatter */
        L.push(new ScatterplotLayer({
            id: 'halte-scatter', data: filteredHalte,
            getPosition: d => [d.lon, d.lat],
            getFillColor: d => {
                // Check if this halte serves the selected corridor
                const servesSelected = selectedCorridor && d.corridors && d.corridors.some(c => c === selectedCorridor)

                if (viewMode === 'cluster') {
                    // Color by corridor count (density)
                    if (servesSelected) return [255, 87, 34, 255] // Bright orange for selected
                    const density = (d.n_corridors || 0) / 20
                    if (density > 0.75) return [220, 53, 69, 180] // Red: many corridors (faded)
                    if (density > 0.5) return [255, 193, 7, 170] // Amber (faded)
                    if (density > 0.25) return [40, 167, 69, 160] // Green (faded)
                    return [23, 162, 184, 150] // Cyan: few corridors (faded)
                }
                if (viewMode === 'density') {
                    if (servesSelected) return [255, 87, 34, 255] // Bright orange for selected
                    const r = (d.trips || d.n_corridors || 0) / maxTrips
                    if (r > 0.5) return [239, 68, 68, 180]
                    if (r > 0.2) return [245, 158, 11, 170]
                    return [16, 185, 129, 160]
                }
                if (viewMode === 'od') {
                    return [74, 158, 255, 180] // Show all halte in OD mode
                }
                // Default: color by position hash for visual distinction
                if (servesSelected) return [255, 87, 34, 255] // Bright orange for selected
                return [74, 158, 255, 150] // Blue for others (faded)
            },
            getRadius: d => {
                const servesSelected = selectedCorridor && d.corridors && d.corridors.some(c => c === selectedCorridor)
                const baseScale = Math.sqrt((d.trips || d.n_corridors || 0) / maxTrips)
                const scale = servesSelected ? 1.8 : 1
                return (60 + baseScale * 180) * scale
            },
            radiusUnits: 'meters', pickable: true, radiusMinPixels: 3, radiusMaxPixels: 25,
            updateTriggers: { getFillColor: [viewMode, selectedCorridor], getRadius: [maxTrips, selectedCorridor] },
            onHover: ({ object, x, y }) => setTooltipInfo(object ? { object, x, y } : null),
            onClick: ({ object }) => {
                if (object && object.corridors && object.corridors.length > 0) {
                    // Set first corridor of this halte as selected
                    setSelectedCorridor(object.corridors[0])
                    flyTo(object.lon, object.lat, 14)
                }
            },
        }))

        /* labels - always included, visibility controlled by minZoom */
        return L
    }, [filteredHalte, viewMode, maxTrips, selectedCorridor, routePath, odPairs])

    const corridorInfo = useMemo(() => {
        if (!selectedCorridor) return null
        return corridorDensity.find(c => c.corridorName === selectedCorridor)
    }, [selectedCorridor, corridorDensity])

    /* ═══════ RENDER ═══════ */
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
        <div className="flex h-full">
            {/* sidebar */}
            <div className="w-72 shrink-0 flex flex-col h-full overflow-hidden"
                style={{ background: 'var(--bg-panel)', borderRight: '1px solid var(--border)' }}>

                <div className="px-3 py-3 shrink-0" style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-panel-2)' }}>
                    {selectedCorridor ? (
                        <div className="flex items-center gap-2">
                            <button onClick={() => setSelectedCorridor(null)} className="p-1 rounded hover:bg-white/10">
                                <ArrowLeft size={16} style={{ color: 'var(--accent)' }} />
                            </button>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold truncate" style={{ color: 'var(--accent)' }}>
                                    {corridorInfo?.corridorID}
                                </div>
                                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                                    {selectedCorridor}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <RouteIcon size={16} style={{ color: 'var(--accent)' }} />
                            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Koridor</span>
                            <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded"
                                style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                                {corridorList.length}
                            </span>
                        </div>
                    )}
                </div>

                {!selectedCorridor && (
                    <div className="px-3 py-2 shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
                        <div className="flex items-center gap-2 rounded px-3 py-2"
                            style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <Search size={14} style={{ color: 'var(--text-muted)' }} />
                            <input type="text" placeholder="Cari koridor..."
                                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
                                style={{ color: 'var(--text-primary)' }} />
                        </div>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto min-h-0">
                    <AnimatePresence mode="wait">
                        {selectedCorridor && corridorInfo ? (
                            <motion.div key="detail"
                                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                                className="p-3 space-y-3">
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { label: 'Total Perjalanan', value: corridorInfo.total_trips.toLocaleString('id') },
                                        { label: 'Avg Durasi', value: `${corridorInfo.avg_duration} min` },
                                        { label: 'Halte', value: corridorInfo.unique_stops },
                                        { label: 'Commuter', value: `${corridorInfo.pct_commuter}%` },
                                    ].map(s => (
                                        <div key={s.label} className="rounded-lg p-2 text-center"
                                            style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                            <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
                                            <div className="text-sm font-bold font-mono" style={{ color: 'var(--accent)' }}>{s.value}</div>
                                        </div>
                                    ))}
                                </div>

                                <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <div className="text-[11px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Komposisi Klaster</div>
                                    {Object.entries(corridorInfo.cluster_mix).map(([label, data]) => (
                                        <div key={label} className="flex items-center gap-2 mb-1.5">
                                            <span className="w-2 h-2 rounded-full shrink-0"
                                                style={{ background: CLUSTER_COLORS_HEX[label] || '#666' }} />
                                            <span className="text-[10px] flex-1 truncate" style={{ color: 'var(--text-muted)' }}>{label}</span>
                                            <span className="text-[10px] font-mono" style={{ color: 'var(--text-primary)' }}>{data.pct}%</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Hourly distribution chart */}
                                {corridorHourly[selectedCorridor] && (
                                    <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                        <div className="flex items-center gap-1.5 mb-2">
                                            <BarChart2 size={11} style={{ color: 'var(--accent)' }} />
                                            <div className="text-[11px] font-semibold" style={{ color: 'var(--text-primary)' }}>Distribusi Per Jam</div>
                                        </div>
                                        <ResponsiveContainer width="100%" height={120}>
                                            <BarChart data={corridorHourly[selectedCorridor]}
                                                margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
                                                <XAxis dataKey="hour" tick={{ fontSize: 8, fill: 'var(--text-muted)' }}
                                                    tickFormatter={h => `${h}:00`} interval={3} />
                                                <YAxis tick={{ fontSize: 8, fill: 'var(--text-muted)' }} />
                                                <Tooltip
                                                    contentStyle={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', fontSize: 10, borderRadius: 6 }}
                                                    formatter={v => [v, 'Penumpang']}
                                                    labelFormatter={h => `${h}:00`} />
                                                <Bar dataKey="count" fill="#3b82f6" opacity={0.8} radius={[2, 2, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}

                                <div className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <div className="text-[11px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Daftar Halte ({corridorHalte.length})</div>
                                    {corridorHalte.map(h => (
                                        <div key={h.name} className="flex items-center gap-2 py-1 cursor-pointer hover:opacity-80"
                                            onClick={() => flyTo(h.lon, h.lat, 15, 600)}>
                                            <MapPin size={10} style={{ color: 'var(--accent)' }} />
                                            <span className="text-[11px] flex-1 truncate" style={{ color: 'var(--text-primary)' }}>{h.name}</span>
                                            <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{h.n_corridors} kor</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div key="list"
                                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                                {filteredCorridorList.map(c => {
                                    const pct = (c.total_trips / (corridorList[0]?.total_trips || 1)) * 100
                                    return (
                                        <div key={c.corridorName}
                                            className="px-3 py-2.5 cursor-pointer border-b transition-all hover:bg-white/[0.03]"
                                            style={{ borderColor: 'var(--border)' }}
                                            onClick={() => {
                                                setSelectedCorridor(c.corridorName)
                                                // Find halte that serve this corridor
                                                const stops = halteData.filter(h =>
                                                    h.corridors && Array.isArray(h.corridors) &&
                                                    h.corridors.some(corr => corr === c.corridorName)
                                                )
                                                if (stops.length) {
                                                    const lat = stops.reduce((s, h) => s + h.lat, 0) / stops.length
                                                    const lon = stops.reduce((s, h) => s + h.lon, 0) / stops.length
                                                    flyTo(lon, lat, 12)
                                                }
                                            }}>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0"
                                                    style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>{c.corridorID}</span>
                                                <span className="text-xs truncate flex-1" style={{ color: 'var(--text-primary)' }}>{c.corridorName}</span>
                                                <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
                                            </div>
                                            <div className="mt-1.5 flex items-center gap-2">
                                                <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'var(--accent)', opacity: 0.6 }} />
                                                </div>
                                                <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--text-muted)' }}>
                                                    {c.total_trips.toLocaleString('id')}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* map */}
            <div className="flex-1 relative min-w-0 h-full">
                <MapGL
                    ref={mapRef}
                    {...viewState}
                    onMove={e => setViewState(e.viewState)}
                    mapStyle={MAP_STYLE}
                    attributionControl={false}
                    style={{ width: '100%', height: '100%' }}
                    cursor={tooltipInfo ? 'pointer' : 'grab'}
                >
                    <DeckGLOverlay layers={layers} />
                    <NavigationControl position="bottom-left" showCompass showZoom />
                    <ScaleControl position="bottom-left" unit="metric" />
                </MapGL>

                {/* view mode toggles */}
                <div className="absolute top-3 left-3 z-10 flex gap-1">
                    {VIEW_MODES.map(m => (
                        <button key={m.id} onClick={() => setViewMode(m.id)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
                            style={{
                                background: viewMode === m.id ? 'var(--accent-dim)' : 'var(--bg-panel)',
                                border: viewMode === m.id ? '1px solid rgba(74,158,255,0.4)' : '1px solid var(--border)',
                                color: viewMode === m.id ? 'var(--accent)' : 'var(--text-muted)',
                            }}>
                            {m.label}
                        </button>
                    ))}
                </div>

                {/* legend */}
                <div className="absolute bottom-16 right-3 z-10 rounded-lg p-3"
                    style={{ background: 'rgba(26,26,26,0.9)', border: '1px solid var(--border)', backdropFilter: 'blur(8px)' }}>
                    <div className="text-[10px] font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                        {viewMode === 'cluster' ? 'Klaster' : viewMode === 'density' ? 'Kepadatan' : viewMode === 'od' ? 'OD Flow' : 'Koridor'}
                    </div>
                    {viewMode === 'cluster' && Object.entries(CLUSTER_COLORS_HEX).map(([label, color]) => (
                        <div key={label} className="flex items-center gap-1.5 mb-1">
                            <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{label}</span>
                        </div>
                    ))}
                    {viewMode === 'density' && ['Sangat Padat|#ef4444', 'Padat|#f59e0b', 'Normal|#10b981'].map(s => {
                        const [l, c] = s.split('|')
                        return (
                            <div key={l} className="flex items-center gap-1.5 mb-1">
                                <span className="w-2 h-2 rounded-full" style={{ background: c }} />
                                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{l}</span>
                            </div>
                        )
                    })}
                    {viewMode === 'od' && (
                        <>
                            <div className="flex items-center gap-1.5 mb-1"><span className="w-3 h-0.5 rounded" style={{ background: '#4a9eff' }} /><span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Asal</span></div>
                            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded" style={{ background: '#10b981' }} /><span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Tujuan</span></div>
                        </>
                    )}
                </div>

                {/* tooltip */}
                {tooltipInfo && (
                    <div className="absolute pointer-events-none z-50 max-w-xs"
                        style={{ left: tooltipInfo.x + 12, top: tooltipInfo.y - 10 }}>
                        <div className="rounded-lg text-sm" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', padding: '10px 12px' }}>
                            <div className="font-semibold mb-1" style={{ color: 'var(--accent)' }}>{tooltipInfo.object.name}</div>
                            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{tooltipInfo.object.corridorName}</div>
                            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                                <span style={{ color: 'var(--text-muted)' }}>Perjalanan</span>
                                <span className="font-mono">{tooltipInfo.object.trips?.toLocaleString('id')}</span>
                                <span style={{ color: 'var(--text-muted)' }}>Klaster</span>
                                <span className="font-mono text-[10px]">{tooltipInfo.object.dominantCluster}</span>
                                <span style={{ color: 'var(--text-muted)' }}>Avg Jam</span>
                                <span className="font-mono">{tooltipInfo.object.avgHour?.toFixed(1)}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
