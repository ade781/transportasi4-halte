import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, P, Note, Tag, DataTable, MetricCard, AnimatedProgress, HighlightBox } from './shared'

const CLUSTERS = [
    {
        name: 'Commuter Pagi Dini', color: '#6366f1', pct: '14.46%', count: '~1.243',
        avgJam: '06:00', avgDurasi: '40.0 mnt', avgTrips: '1.78', hariAktif: '23.8',
        weekend: '21.2%', commuter: '100%',
        traits: [
            'Jam berangkat sangat awal (~06:00) — kemungkinan pekerja shift pagi, buruh pabrik, atau penghuni daerah pinggiran yang harus berangkat dini hari agar sampai tepat waktu.',
            'Durasi terpendek ~40 mnt — jarak menengah, rute yang digunakan cenderung lebih pendek dan langsung.',
            '100% commuter — semua penumpang klaster ini berpola bolak-balik reguler tiap hari kerja. Pola sangat konsisten.',
            'Cukup aktif di akhir pekan (21.2%) — cukup berbeda dari commuter murni; kemungkinan ada yang pakai TransJakarta untuk aktivitas non-kerja juga pada Sabtu.',
            'Dalam sebulan aktif ~23.8 hari — sangat reguler, hampir setiap hari.',
            'Fitur khas: z_tapIn_hour sangat negatif (di bawah rata-rata), menandakan jam berangkat jauh lebih awal dari penumpang pada umumnya.',
        ],
        koridor: ['Koridor Ciledug–Blok M', 'Koridor Lebak Bulus–Blok M', 'Koridor 8'],
        insight: 'Segmen ini membutuhkan layanan BRT pagi dini yang andal (mulai 05:00). Keterlambatan bus pada jam 05:00–06:30 akan sangat berdampak.',
    },
    {
        name: 'Commuter Sore', color: '#f59e0b', pct: '36.26%', count: '~3.116',
        avgJam: '18:17', avgDurasi: '83.9 mnt', avgTrips: '1.87', hariAktif: '21.8',
        weekend: '0.9%', commuter: '100%',
        traits: [
            'Klaster TERBESAR (36.26% = ~3.116 penumpang) — segmen dominan penumpang TransJakarta.',
            'Jam tap-in dominan sore (~18:17) = jam pulang kerja. Ini adalah penumpang yang tap-in saat PULANG kantor ke rumah.',
            'Durasi TERLAMA (~83.9 mnt = 1 jam 24 menit) — mereka tinggal di daerah jauh dari pusat kota dan harus melewati banyak koridor atau rute panjang.',
            'Hampir tidak pernah naik akhir pekan (hanya 0.9%) — murni penumpang untuk keperluan kerja. Tidak menggunakan TransJakarta untuk rekreasi.',
            '100% commuter — semua memiliki pola bolak-balik sangat reguler.',
            'Durasi mereka yang panjang mengindikasikan banyak transit — peluang terbesar untuk rekomendasi rute langsung baru.',
        ],
        koridor: ['Koridor Blok M–Kota', 'Koridor Harmoni–Pulogadung', 'Koridor Ragunan–Monas'],
        insight: 'Rute pulang sore dengan durasi >80 mnt menandakan bottleneck. Rute langsung tanpa transit bisa memangkas waktu tempuh 30–50%.',
    },
    {
        name: 'Commuter Pagi', color: '#10b981', pct: '25.25%', count: '~2.169',
        avgJam: '07:57', avgDurasi: '69.7 mnt', avgTrips: '2.06', hariAktif: '20.2',
        weekend: '5.6%', commuter: '100%',
        traits: [
            'Klaster terbesar kedua (25.25%) — commuter standar berangkat pagi ~07:57 (rush hour sesungguhnya).',
            'Hampir 100% commuter dengan frekuensi 2.06 trip/hari = pergi + pulang. Pola paling "klasik" dari commuter.',
            'Hanya 5.6% di akhir pekan — sesekali pakai TransJakarta di weekend, tapi sangat jarang.',
            'Aktif ~20.2 hari/bulan — konsisten hadir tiap hari kerja. Reliabilitas tinggi.',
            'Kelompok ini adalah "penumpang tipikal" yang sering digambarkan dalam kebijakan transportasi publik — pekerja kantor standar.',
            'Durasi 69.7 mnt — perjalanan cukup panjang, menengah antara Commuter Pagi Dini (40 mnt) dan Commuter Sore (83.9 mnt).',
        ],
        koridor: ['Koridor Blok M–Kota', 'Koridor Ciputat–CSW', 'Koridor Pulogadung–Harmoni'],
        insight: 'Rush hour 07:30–08:30 perlu kapasitas bus maksimal. Klaster ini paling terpengaruh oleh kemacetan pagi.',
    },
    {
        name: 'Penumpang Kasual', color: '#ef4444', pct: '14.35%', count: '~1.233',
        avgJam: '13:23', avgDurasi: '73.1 mnt', avgTrips: '1.56', hariAktif: '5.5',
        weekend: '59.5%', commuter: '0%',
        traits: [
            'Bukan commuter (0% is_commuter) — TIDAK memiliki pola bolak-balik reguler apapun.',
            '59.5% perjalanan terjadi di akhir pekan — ini pengguna rekreasi, belanja, jalan-jalan, atau wisata kota.',
            'Hanya aktif ~5.5 hari/bulan — pengguna sangat sporadis. Mungkin pengunjung dari luar kota atau pengguna moda lain yang sesekali naik BRT.',
            'Jam tengah hari ~13:23 — tidak terikat rush hour, naik TransJakarta ketika mereka mau saja.',
            'Durasi 73.1 mnt — ternyata cukup panjang, menandakan perjalanan jarak menengah-jauh meskipun sporadis.',
            'Klaster ini membutuhkan strategi layanan yang berbeda: signage yang jelas, petunjuk rute untuk first-time user, dan layanan weekend yang memadai.',
        ],
        koridor: ['Koridor 1 (Blok M–Kota)', 'Koridor warga', 'Rute wisata'],
        insight: 'Potensi untuk meningkatkan ridership weekend. Paket wisata TransJakarta atau tiket harian bisa menarik mereka.',
    },
    {
        name: 'Penumpang Intensif', color: '#8b5cf6', pct: '9.68%', count: '~832',
        avgJam: '12:02', avgDurasi: '69.0 mnt', avgTrips: '4.02', hariAktif: '25.7',
        weekend: '13.0%', commuter: '100%',
        traits: [
            '"Power user" TransJakarta — rata-rata 4.02 trip PER HARI, jauh di atas klaster lain (max ~2 trip).',
            '25.7 hari aktif per bulan — hampir setiap hari termasuk beberapa hari di akhir pekan. Pengguna paling loyal.',
            '100% commuter — sangat konsisten dan berpola ketat.',
            'Trip rate 4× menunjukkan kemungkinan mereka sering transit (tap beberapa kali per hari) atau memiliki jadwal shift 2 sesi kerja.',
            'Jam tap-in rata-rata 12:02 — tersebar di siang hari, bukan terpusat di rush hour. Ini konsisten dengan pola multi-trip.',
            'Durasi 69.0 mnt per trip — perjalanan cukup panjang. Dengan 4 trip/hari, mereka menghabiskan ~4.6 jam per hari di TransJakarta!',
        ],
        koridor: ['Koridor Tanah Abang–Kebayoran Lama', 'Koridor Blok M–Kota', 'Multiple koridor'],
        insight: 'Segmen terkecil (9.68%) tapi pengguna paling loyal. Program loyalitas atau diskon multi-trip bisa sangat efektif.',
    },
]

export default function Step07Clusters() {
    const [expandedCluster, setExpandedCluster] = useState(0)

    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={Target} iconColor="#10b981"
                    subtitle="LANGKAH 7 DARI 11"
                    title="Profil 5 Klaster Penumpang TransJakarta" />
                <P>
                    Setelah GMM K=5 selesai, setiap penumpang di-assign ke klaster dominannya.
                    Berikut profil lengkap dari kelima klaster — karakteristik, pola perilaku,
                    dan implikasi untuk perencanaan transportasi.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    {CLUSTERS.map(c => <Tag key={c.name} color={c.color}>{c.name}</Tag>)}
                </div>
            </Panel>

            {/* ── Overview table ── */}
            <Panel>
                <H3>Ringkasan 5 Klaster</H3>
                <DataTable
                    headers={['Klaster', 'Avg Jam', 'Avg Durasi', 'Trips/Hari', 'Hari/Bln', '% Weekend', '% Commuter', 'Proporsi']}
                    rows={CLUSTERS.map(c => [c.name, c.avgJam, c.avgDurasi, c.avgTrips, c.hariAktif, c.weekend, c.commuter, c.pct])}
                />
            </Panel>

            {/* ── Proportions visualization ── */}
            <Panel>
                <H3>Distribusi Proporsi Klaster</H3>
                <div className="flex gap-1 h-8 rounded-lg overflow-hidden mt-3" style={{ border: '1px solid var(--border)' }}>
                    {CLUSTERS.map(c => (
                        <motion.div key={c.name}
                            className="h-full flex items-center justify-center text-[9px] font-bold cursor-pointer hover:brightness-125 transition-all"
                            style={{ width: c.pct, background: c.color, color: '#fff', minWidth: 40 }}
                            whileHover={{ scale: 1.05 }}
                            onClick={() => setExpandedCluster(CLUSTERS.indexOf(c))}>
                            {c.pct}
                        </motion.div>
                    ))}
                </div>
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                    {CLUSTERS.map(c => (
                        <div key={c.name} className="flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c.color }} />
                            {c.name}
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── Metric cards ── */}
            <Panel>
                <H3>Statistik Utama per Klaster</H3>
                <div className="grid grid-cols-5 gap-2 mt-3">
                    {CLUSTERS.map(c => (
                        <MetricCard key={c.name} label={c.name.split(' ').slice(-1)[0]} value={c.count} sub={c.pct} color={c.color} />
                    ))}
                </div>
            </Panel>

            {/* ── Detailed profiles (selectable) ── */}
            <Panel>
                <H3>Penjelasan Detail — Klik Klaster untuk Membuka</H3>
                <div className="flex flex-wrap gap-1.5 mt-2 mb-4">
                    {CLUSTERS.map((c, i) => (
                        <button key={c.name} onClick={() => setExpandedCluster(i)}
                            className="text-[11px] px-3 py-1.5 rounded-lg font-medium transition-all"
                            style={{
                                background: expandedCluster === i ? `${c.color}20` : 'transparent',
                                color: expandedCluster === i ? c.color : 'var(--text-muted)',
                                border: `1px solid ${expandedCluster === i ? c.color + '50' : 'var(--border)'}`,
                            }}>
                            {c.name}
                        </button>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {CLUSTERS.map((c, i) => i === expandedCluster && (
                        <motion.div key={c.name}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="rounded-xl overflow-hidden"
                            style={{ border: '1px solid var(--border)' }}>

                            {/* header */}
                            <div className="px-5 py-3 flex items-center gap-3"
                                style={{ background: `${c.color}12`, borderBottom: '1px solid var(--border)' }}>
                                <div className="w-4 h-4 rounded-full" style={{ background: c.color }} />
                                <span className="font-bold text-sm" style={{ color: c.color }}>{c.name}</span>
                                <span className="ml-auto text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                                    {c.pct} · {c.count} penumpang
                                </span>
                            </div>

                            {/* stats row */}
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-px" style={{ background: 'var(--border)' }}>
                                {[
                                    { l: 'Avg Jam', v: c.avgJam },
                                    { l: 'Avg Durasi', v: c.avgDurasi },
                                    { l: 'Trips/Hari', v: c.avgTrips },
                                    { l: 'Hari/Bulan', v: c.hariAktif },
                                    { l: '% Weekend', v: c.weekend },
                                    { l: 'Commuter', v: c.commuter },
                                ].map(s => (
                                    <div key={s.l} className="px-3 py-2 text-center" style={{ background: 'var(--bg-panel)' }}>
                                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{s.l}</div>
                                        <div className="text-[13px] font-bold font-mono" style={{ color: c.color }}>{s.v}</div>
                                    </div>
                                ))}
                            </div>

                            {/* traits */}
                            <div className="px-5 py-4">
                                <div className="text-[11px] font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Karakteristik Detail:</div>
                                <ul className="space-y-1.5 text-[12px] list-disc list-inside" style={{ color: 'var(--text-muted)' }}>
                                    {c.traits.map((t, ti) => <li key={ti}>{t}</li>)}
                                </ul>
                            </div>

                            {/* koridor */}
                            <div className="px-5 py-3" style={{ borderTop: '1px solid var(--border)' }}>
                                <div className="text-[11px] font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>Koridor Dominan:</div>
                                <div className="flex flex-wrap gap-1.5">
                                    {c.koridor.map(k => <Tag key={k} color={c.color}>{k}</Tag>)}
                                </div>
                            </div>

                            {/* insight */}
                            <div className="px-5 py-3" style={{ borderTop: '1px solid var(--border)', background: `${c.color}06` }}>
                                <div className="flex items-start gap-2 text-[12px]">
                                    <span className="text-sm">💡</span>
                                    <div>
                                        <span className="font-bold" style={{ color: c.color }}>Implikasi: </span>
                                        <span style={{ color: 'var(--text-muted)' }}>{c.insight}</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </Panel>

            {/* ── Feature comparison bars ── */}
            <Panel>
                <H3>Perbandingan Fitur Antar Klaster</H3>
                <P>Visualisasi bar menunjukkan nilai relatif tiap fitur numerik per klaster:</P>

                {[
                    { feat: 'Rata-rata Jam Tap-In', values: [6.00, 18.17, 7.95, 13.38, 12.04], max: 22, unit: '' },
                    { feat: 'Rata-rata Durasi (mnt)', values: [40.0, 83.9, 69.7, 73.1, 69.0], max: 100, unit: ' mnt' },
                    { feat: 'Rata-rata Trip/Hari', values: [1.78, 1.87, 2.06, 1.56, 4.02], max: 5, unit: '' },
                    { feat: 'Hari Aktif/Bulan', values: [23.8, 21.8, 20.2, 5.5, 25.7], max: 30, unit: '' },
                    { feat: '% Weekend', values: [21.2, 0.9, 5.6, 59.5, 13.0], max: 70, unit: '%' },
                ].map(f => (
                    <div key={f.feat} className="mt-4">
                        <div className="text-[11px] font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{f.feat}</div>
                        <div className="space-y-1">
                            {CLUSTERS.map((c, ci) => (
                                <div key={c.name} className="flex items-center gap-2">
                                    <span className="text-[9px] w-20 truncate text-right" style={{ color: c.color }}>{c.name.split(' ').slice(-1)[0]}</span>
                                    <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                        <motion.div className="h-full rounded-full" style={{ background: c.color }}
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(f.values[ci] / f.max) * 100}%` }}
                                            transition={{ duration: 0.6, delay: ci * 0.08 }} />
                                    </div>
                                    <span className="text-[10px] font-mono w-12 text-right" style={{ color: 'var(--text-muted)' }}>
                                        {f.values[ci]}{f.unit}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </Panel>

            {/* ── Key takeaway ── */}
            <Panel>
                <H3>Kesimpulan Profil Klaster</H3>
                <Note type="tip">
                    5 klaster ini berhasil menangkap <strong>5 tipe perilaku perjalanan yang distingtif</strong>:
                    dua segmen jam berangkat (pagi dini vs pagi standar), satu segmen jam pulang (sore),
                    satu segmen kasual non-commuter, dan satu segmen power user. Setiap segmen memiliki
                    kebutuhan layanan TransJakarta yang berbeda — mulai dari kapasitas bus, frekuensi layanan,
                    hingga strategi rekomendasi rute.
                </Note>
            </Panel>
        </PageWrapper>
    )
}
