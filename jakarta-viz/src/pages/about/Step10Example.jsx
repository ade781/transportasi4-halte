import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, Formula, DataTable, StepByStepCalc, MetricCard, HighlightBox, AnimatedFlowChart, CompareColumns } from './shared'

/* ────────────── Route Determination Animator ────────────── */
const ROUTE_STEPS = [
    {
        title: '1. Ambil Aturan Asosiasi',
        desc: 'Dari ARM klaster Commuter Sore, ambil aturan dengan lift tertinggi.',
        visual: 'rule',
        data: {
            antecedent: 'Kor.Ciledug-BlokM',
            consequent: 'Kor.BlokM-Kota',
            support: '35.6%',
            confidence: '57.1%',
            lift: '1.42',
        }
    },
    {
        title: '2. Kumpulkan Halte dari Kedua Koridor',
        desc: 'Ambil semua halte yang berada di koridor antecedent dan consequent.',
        visual: 'halte',
        data: {
            antecedent_halte: ['Ciledug', 'Cipulir', 'KebLama', 'Pos Pengumben', 'SmpLimun', 'Blok M'],
            consequent_halte: ['Blok M', 'Masjd Agung', 'Bundaran HI', 'Sarinah', 'Monas', 'Harmoni', 'Sawah Besar', 'Mangga Dua', 'Kota'],
        }
    },
    {
        title: '3. Hitung Centroid (Titik Pusat)',
        desc: 'Rata-ratakan koordinat semua halte per koridor untuk menemukan titik pusat geografis.',
        visual: 'centroid',
        data: {
            centroid_a: { lat: '-6.2553', lon: '106.7812', label: 'Centroid Ciledug-BlokM' },
            centroid_b: { lat: '-6.1684', lon: '106.8254', label: 'Centroid BlokM-Kota' },
        }
    },
    {
        title: '4. Cari Halte Terdekat ke Centroid Lawan',
        desc: 'Dari halte-halte koridor A, cari yang paling dekat ke centroid B (dan sebaliknya).',
        visual: 'closest',
        data: {
            from_a_closest: { halte: 'Blok M', dist: '2.3 km', to: 'Centroid BlokM-Kota' },
            from_b_closest: { halte: 'Blok M', dist: '1.8 km', to: 'Centroid Ciledug-BlokM' },
            note: 'Halte Blok M adalah titik temu karena merupakan halte di kedua koridor.'
        }
    },
    {
        title: '5. Tentukan Origin & Destination',
        desc: 'Dari halte terdekat di tiap koridor, tentukan titik asal (origin) dan tujuan (destination) rute baru.',
        visual: 'od',
        data: {
            origin: { halte: 'Ciledug', koridor: 'Kor.Ciledug-BlokM', reason: 'Halte terjauh dari centroid BlokM-Kota (demand ujung koridor)' },
            destination: { halte: 'Kota', koridor: 'Kor.BlokM-Kota', reason: 'Halte terjauh dari centroid Ciledug-BlokM (demand ujung koridor)' },
        }
    },
    {
        title: '6. Query OSRM untuk Rute Jalan',
        desc: 'Gunakan OSRM API untuk mendapatkan rute jalan aktual, bukan garis lurus.',
        visual: 'osrm',
        data: {
            url: 'https://router.project-osrm.org/route/v1/driving/106.7102,-6.2898;106.8451,-6.1385?geometries=geojson',
            distance: '28.4 km',
            duration: '52 menit (estimasi tanpa macet)',
            waypoints: 14,
        }
    },
    {
        title: '7. Hasil: Rute Baru Direkomendasikan',
        desc: 'Rute langsung Ciledug → Kota tanpa perlu transit di Blok M!',
        visual: 'result',
        data: {
            route: 'Ciledug → Kota (via OSRM road)',
            savingPercent: '~35%',
            savingTime: '~30 menit',
            originalTime: '~84 menit (transit di Blok M)',
            newTime: '~52 menit (rute langsung)',
        }
    },
]

function RouteAnimator() {
    const [step, setStep] = useState(0)
    const [playing, setPlaying] = useState(false)
    const timer = useRef(null)

    const next = useCallback(() => setStep(s => Math.min(s + 1, ROUTE_STEPS.length - 1)), [])
    const prev = useCallback(() => setStep(s => Math.max(s - 1, 0)), [])
    const reset = useCallback(() => { setStep(0); setPlaying(false) }, [])

    useEffect(() => {
        if (playing) {
            timer.current = setInterval(() => {
                setStep(s => {
                    if (s >= ROUTE_STEPS.length - 1) { setPlaying(false); return s }
                    return s + 1
                })
            }, 4000)
        }
        return () => clearInterval(timer.current)
    }, [playing])

    const s = ROUTE_STEPS[step]

    return (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            {/* toolbar */}
            <div className="flex items-center gap-2 px-4 py-2" style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border)' }}>
                <button onClick={() => setPlaying(!playing)} className="p-1.5 rounded-lg hover:bg-white/10 transition">
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button onClick={prev} disabled={step === 0} className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition"><SkipBack size={14} /></button>
                <button onClick={next} disabled={step === ROUTE_STEPS.length - 1} className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-30 transition"><SkipForward size={14} /></button>
                <button onClick={reset} className="p-1.5 rounded-lg hover:bg-white/10 transition"><RotateCcw size={14} /></button>
                <div className="flex-1" />
                <div className="flex gap-1">
                    {ROUTE_STEPS.map((_, i) => (
                        <div key={i} className="w-2 h-2 rounded-full cursor-pointer transition-all"
                            onClick={() => setStep(i)}
                            style={{ background: i <= step ? 'var(--accent)' : 'var(--border)' }} />
                    ))}
                </div>
                <span className="text-[10px] font-mono ml-2" style={{ color: 'var(--text-muted)' }}>
                    {step + 1}/{ROUTE_STEPS.length}
                </span>
            </div>

            <AnimatePresence mode="wait">
                <motion.div key={step}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="px-4 py-3">
                    <div className="text-[13px] font-bold mb-1" style={{ color: 'var(--accent)' }}>{s.title}</div>
                    <div className="text-[11px] mb-3" style={{ color: 'var(--text-muted)' }}>{s.desc}</div>

                    {/* Rule visual */}
                    {s.visual === 'rule' && (
                        <div className="grid grid-cols-5 gap-1 text-center">
                            {Object.entries(s.data).map(([k, v]) => (
                                <motion.div key={k} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: Object.keys(s.data).indexOf(k) * 0.1 }}
                                    className="rounded-lg p-2" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                                    <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{k}</div>
                                    <div className="text-[11px] font-bold font-mono" style={{ color: k === 'lift' ? '#10b981' : 'var(--accent)' }}>{v}</div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* Halte visual */}
                    {s.visual === 'halte' && (
                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg p-3" style={{ background: '#3b82f608', border: '1px solid #3b82f630' }}>
                                <div className="text-[10px] font-bold mb-2" style={{ color: '#3b82f6' }}>Halte Antecedent (Ciledug-BlokM)</div>
                                {s.data.antecedent_halte.map((h, i) => (
                                    <motion.div key={h} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="text-[11px] py-0.5 font-mono" style={{ color: 'var(--text-muted)' }}>
                                        • {h}
                                    </motion.div>
                                ))}
                            </div>
                            <div className="rounded-lg p-3" style={{ background: '#f59e0b08', border: '1px solid #f59e0b30' }}>
                                <div className="text-[10px] font-bold mb-2" style={{ color: '#f59e0b' }}>Halte Consequent (BlokM-Kota)</div>
                                {s.data.consequent_halte.map((h, i) => (
                                    <motion.div key={h} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="text-[11px] py-0.5 font-mono" style={{ color: 'var(--text-muted)' }}>
                                        • {h}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Centroid visual */}
                    {s.visual === 'centroid' && (
                        <div className="grid grid-cols-2 gap-3">
                            {[s.data.centroid_a, s.data.centroid_b].map((c, i) => (
                                <motion.div key={c.label} initial={{ scale: 0 }} animate={{ scale: 1 }}
                                    transition={{ delay: i * 0.3, type: 'spring' }}
                                    className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                                    <div className="text-[10px] font-bold mb-1" style={{ color: i === 0 ? '#3b82f6' : '#f59e0b' }}>{c.label}</div>
                                    <div className="text-[14px] font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                                        ({c.lat}, {c.lon})
                                    </div>
                                    <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                                        = mean(lat semua halte), mean(lon semua halte)
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* Closest halte visual */}
                    {s.visual === 'closest' && (
                        <div className="space-y-2">
                            {[s.data.from_a_closest, s.data.from_b_closest].map((c, i) => (
                                <motion.div key={i} initial={{ x: i === 0 ? -30 : 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: i * 0.2 }}
                                    className="flex items-center gap-3 rounded-lg p-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold"
                                        style={{ background: i === 0 ? '#3b82f620' : '#f59e0b20', color: i === 0 ? '#3b82f6' : '#f59e0b' }}>
                                        {i === 0 ? 'A' : 'B'}
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-[12px] font-bold" style={{ color: 'var(--text-primary)' }}>{c.halte}</div>
                                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>→ {c.to} · Jarak: {c.dist}</div>
                                    </div>
                                </motion.div>
                            ))}
                            <div className="text-[10px] italic px-2" style={{ color: 'var(--text-muted)' }}>{s.data.note}</div>
                        </div>
                    )}

                    {/* Origin-Destination visual */}
                    {s.visual === 'od' && (
                        <div className="grid grid-cols-2 gap-3">
                            {[s.data.origin, s.data.destination].map((d, i) => (
                                <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: i * 0.2 }}
                                    className="rounded-lg p-3" style={{ background: `${i === 0 ? '#10b981' : '#ef4444'}08`, border: `1px solid ${i === 0 ? '#10b981' : '#ef4444'}30` }}>
                                    <div className="text-[10px] font-bold mb-1" style={{ color: i === 0 ? '#10b981' : '#ef4444' }}>
                                        {i === 0 ? '🟢 ORIGIN' : '🔴 DESTINATION'}
                                    </div>
                                    <div className="text-[14px] font-bold" style={{ color: 'var(--text-primary)' }}>{d.halte}</div>
                                    <div className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{d.koridor}</div>
                                    <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{d.reason}</div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                    {/* OSRM visual */}
                    {s.visual === 'osrm' && (
                        <div className="space-y-2">
                            <Code>{s.data.url}</Code>
                            <div className="grid grid-cols-3 gap-2">
                                <MetricCard label="Jarak" value={s.data.distance} sub="via jalan raya" color="#3b82f6" />
                                <MetricCard label="Estimasi" value={s.data.duration} sub="tanpa macet" color="#f59e0b" />
                                <MetricCard label="Waypoints" value={s.data.waypoints} sub="titik jalan" color="#8b5cf6" />
                            </div>
                        </div>
                    )}

                    {/* Result visual */}
                    {s.visual === 'result' && (
                        <div className="space-y-3">
                            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                                className="rounded-xl p-4 text-center"
                                style={{ background: '#10b98115', border: '2px solid #10b98150' }}>
                                <div className="text-[10px] font-bold mb-1" style={{ color: '#10b981' }}>RUTE BARU DIREKOMENDASIKAN</div>
                                <div className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>{s.data.route}</div>
                            </motion.div>
                            <div className="grid grid-cols-2 gap-2">
                                <MetricCard label="Waktu Sebelum" value={s.data.originalTime} sub="transit di BlokM" color="#ef4444" />
                                <MetricCard label="Waktu Sesudah" value={s.data.newTime} sub="rute langsung" color="#10b981" />
                            </div>
                            <div className="text-center">
                                <span className="text-[14px] font-bold" style={{ color: '#10b981' }}>
                                    Penghematan: {s.data.savingPercent} ({s.data.savingTime})
                                </span>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    )
}

/* ────────────── MAIN ────────────── */
export default function Step10Example() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={FlaskConical} iconColor="#ef4444"
                    subtitle="LANGKAH 10 DARI 11"
                    title="Contoh Perhitungan Lengkap: Dari ARM ke Rute Baru" />
                <P>
                    Halaman ini mendemonstrasikan end-to-end bagaimana sebuah aturan asosiasi (ARM rule)
                    ditransformasi menjadi rekomendasi rute TransJakarta yang konkret. Ikuti 7 langkah
                    dalam animasi di bawah.
                </P>
            </Panel>

            {/* ── Interactive route determination ── */}
            <Panel>
                <H3>🎬 Demo Interaktif: Penentuan Rute Baru</H3>
                <P>Tekan ▶ untuk melihat proses penentuan rute langkah demi langkah:</P>
                <RouteAnimator />
            </Panel>

            {/* ── Full pipeline diagram ── */}
            <Panel>
                <H3>Alur Lengkap: ARM Rule → Rute Baru</H3>
                <AnimatedFlowChart steps={[
                    { label: 'ARM output: rule top-lift', detail: 'Kor.Ciledug-BlokM → Kor.BlokM-Kota (lift 1.42)' },
                    { label: 'Kumpulkan halte antecedent', detail: '6 halte: Ciledug, Cipulir, KebLama, Pos Pengumben, SmpLimun, Blok M' },
                    { label: 'Kumpulkan halte consequent', detail: '9 halte: Blok M, Masjd Agung, Bundaran HI, Sarinah, Monas, Harmoni, Sawah Besar, Mangga Dua, Kota' },
                    { label: 'Hitung centroid per koridor', detail: 'centroid_A = (-6.2553, 106.7812), centroid_B = (-6.1684, 106.8254)' },
                    { label: 'Cari halte terdekat ke centroid lawan', detail: 'Dari A: Blok M (2.3km ke centroid_B), Dari B: Blok M (1.8km ke centroid_A)' },
                    { label: 'Tentukan origin (ujung A) & destination (ujung B)', detail: 'Origin = Ciledug, Destination = Kota' },
                    { label: 'Query OSRM road routing', detail: '106.7102,-6.2898 → 106.8451,-6.1385 via jalan raya' },
                    { label: 'Hasilkan rute baru + polyline', detail: 'Ciledug → Kota, 28.4 km, ~52 mnt (hemat ~35%)' },
                ]} />
            </Panel>

            {/* ── Centroid calculation detail ── */}
            <Panel>
                <H3>Detail Perhitungan Centroid</H3>
                <Formula>{'Centroid = (mean(lat₁,...,latₙ), mean(lon₁,...,lonₙ))'}</Formula>
                <StepByStepCalc title="Centroid Koridor Ciledug-BlokM (6 halte)" steps={[
                    'Lat: -6.2898, -6.2714, -6.2567, -6.2442, -6.2339, -6.2358',
                    'Lon: 106.7102, 106.7213, 106.7398, 106.7576, 106.7771, 106.7812',
                    '',
                    'Centroid lat = (-6.2898 + -6.2714 + -6.2567 + -6.2442 + -6.2339 + -6.2358) / 6',
                    'Centroid lat = -37.5318 / 6 = -6.2553',
                    '',
                    'Centroid lon = (106.7102 + 106.7213 + 106.7398 + 106.7576 + 106.7771 + 106.7812) / 6',
                    'Centroid lon = 640.6872 / 6 = 106.7812',
                    '',
                    'Centroid Ciledug-BlokM = (-6.2553, 106.7812)',
                ]} />
            </Panel>

            {/* ── Haversine distance ── */}
            <Panel>
                <H3>Perhitungan Jarak Haversine</H3>
                <Formula>{'d = 2R · arcsin(√(sin²(Δφ/2) + cos(φ₁)·cos(φ₂)·sin²(Δλ/2)))'}</Formula>
                <P>
                    Jarak Haversine menghitung jarak shortest-path di permukaan bola antara dua titik koordinat.
                    R = 6.371 km (radius Bumi rata-rata).
                </P>
                <StepByStepCalc title="Jarak Halte Blok M ke Centroid BlokM-Kota" steps={[
                    'Blok M: (-6.2358, 106.7812)',
                    'Centroid BlokM-Kota: (-6.1684, 106.8254)',
                    '',
                    'Δφ = -6.1684 - (-6.2358) = 0.0674° = 0.001176 rad',
                    'Δλ = 106.8254 - 106.7812 = 0.0442° = 0.000771 rad',
                    '',
                    'a = sin²(0.000588) + cos(-6.2358°)·cos(-6.1684°)·sin²(0.000386)',
                    'a = 3.46×10⁻⁷ + 0.9941 × 0.9942 × 1.49×10⁻⁷',
                    'a = 3.46×10⁻⁷ + 1.48×10⁻⁷ = 4.94×10⁻⁷',
                    '',
                    'd = 2 × 6371 × arcsin(√4.94×10⁻⁷)',
                    'd ≈ 2.3 km',
                ]} />
            </Panel>

            {/* ── OSRM explanation ── */}
            <Panel>
                <H3>OSRM (Open Source Routing Machine)</H3>
                <P>
                    OSRM menghasilkan rute jalan aktual (bukan garis lurus) menggunakan data OpenStreetMap.
                    API mengembalikan geometry dalam format GeoJSON yang langsung bisa ditampilkan di peta.
                </P>
                <Code>{`// Request
GET /route/v1/driving/{lon1},{lat1};{lon2},{lat2}
    ?geometries=geojson
    &overview=full

// Response (simplified)
{
  "routes": [{
    "distance": 28423.7,   // meter
    "duration": 3120.5,    // detik
    "geometry": {
      "type": "LineString",
      "coordinates": [
        [106.7102, -6.2898],   // start
        [106.7145, -6.2876],   // waypoint 1
        ...
        [106.8451, -6.1385]    // end
      ]
    }
  }]
}`}</Code>
                <Note type="info">
                    OSRM gratis (open-source) dan tidak memerlukan API key. Routing mengikuti aturan lalu lintas
                    one-way street, turn restrictions, dll. Hasil rute dirender sebagai PathLayer di peta.
                </Note>
            </Panel>

            {/* ── Multiple rules → multiple routes ── */}
            <Panel>
                <H3>Dari Banyak Rules ke Banyak Rute</H3>
                <P>
                    Proses di atas diulang untuk setiap aturan asosiasi yang signifikan di setiap klaster.
                    Total rute yang direkomendasikan bergantung pada jumlah rules dengan lift {'>'} 1:
                </P>
                <DataTable headers={['Klaster', 'Rules Ditemukan', 'Rute Direkomendasikan', 'Avg Savings']}
                    rows={[
                        ['Commuter Pagi Dini', '0', '—', '—'],
                        ['Commuter Sore', '2', '2', '~35%'],
                        ['Commuter Pagi', '16', '10', '~28%'],
                        ['Penumpang Kasual', '0', '—', '—'],
                        ['Penumpang Intensif', '512', '120+', '~30%'],
                    ]} />
                <div className="mt-3 grid grid-cols-2 gap-3">
                    <MetricCard label="Total Rules" value="530" sub="dari 5 klaster" color="#3b82f6" />
                    <MetricCard label="Top Rules" value="132" sub="by lift tertinggi" color="#10b981" />
                </div>
            </Panel>

            {/* ── Takeaway ── */}
            <Panel>
                <H3>Rangkuman</H3>
                <Note type="tip">
                    Proses end-to-end dari ARM rule ke rute baru melibatkan 7 langkah:
                    ambil rule → kumpulkan halte → hitung centroid → cari halte terdekat → tentukan O/D →
                    query OSRM → render rute. Setiap langkah dapat dilihat dalam animasi interaktif di atas.
                </Note>
            </Panel>
        </PageWrapper>
    )
}
