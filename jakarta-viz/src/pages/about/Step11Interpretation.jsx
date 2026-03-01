import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, DataTable, MetricCard, HighlightBox, CompareColumns, AnimatedFlowChart, Formula } from './shared'

const CONCLUSIONS = [
    {
        num: '1',
        title: 'GMM Berhasil Mengidentifikasi 5 Segmen Penumpang Berbeda',
        detail: 'Gaussian Mixture Model dengan K=5 dan covariance type VVV menghasilkan 5 klaster yang distingtif secara statistik (BIC optimal, silhouette score baik). Kelima klaster memiliki profil perilaku yang sangat berbeda: Commuter Pagi Dini, Commuter Sore, Commuter Pagi, Penumpang Kasual, dan Penumpang Intensif.',
        verdict: 'Segmentasi berbasis GMM lebih nuanced daripada K-Means karena memungkinkan soft clustering dan cluster shapes non-spherical.',
    },
    {
        num: '2',
        title: 'ARM per Klaster Menghasilkan Pola Asosiasi Spesifik',
        detail: 'Association Rule Mining dengan FP-Growth yang dijalankan per klaster menghasilkan 530 aturan dari 5 klaster (klaster 2: 2 rules, klaster 3: 16 rules, klaster 5: 512 rules). ARM per klaster jauh lebih bermakna dibanding ARM global karena menangkap pola perjalanan yang spesifik untuk setiap tipe penumpang.',
        verdict: 'Penumpang Intensif (klaster 5) menghasilkan rules terbanyak (512) karena pola multi-trip harian mereka (rata-rata 4.02 trip/hari) menghasilkan kombinasi koridor yang sangat banyak.',
    },
    {
        num: '3',
        title: 'Rekomendasi Rute Baru Dapat Memangkas Waktu Tempuh',
        detail: 'Dari 530 rules (132 top rules by lift), dihasilkan rekomendasi rute langsung baru. Rute-rute ini menghubungkan koridor yang sering digunakan bersamaan tanpa perlu transit. Estimasi penghematan waktu rata-rata 25–35%.',
        verdict: 'Rute langsung eliminating transit point dapat secara signifikan meningkatkan efisiensi perjalanan.',
    },
    {
        num: '4',
        title: 'Kombinasi GMM + ARM Memberikan Insights Holistik',
        detail: 'Pendekatan kombinasi clustering + association rule mining terbukti powerful. GMM menjelaskan "siapa penumpangnya" (segmentasi), sementara ARM menjelaskan "bagaimana mereka bepergian" (pola koridor). Keduanya saling melengkapi.',
        verdict: 'Framework ini dapat diterapkan ke sistem BRT di kota lain atau moda transportasi publik lainnya.',
    },
]

const NAV_LINKS = [
    { to: '/recommend', label: 'Rekomendasi Rute', desc: 'Lihat rute baru yang direkomendasikan berdasarkan ARM', icon: '🗺️' },
    { to: '/rules', label: 'Aturan Asosiasi', desc: 'Eksplorasi semua rules per klaster', icon: '⛏️' },
    { to: '/clusters', label: 'Peta Klaster', desc: 'Visualisasi halte berdasarkan klaster', icon: '📍' },
    { to: '/', label: 'Dashboard', desc: 'Statistik keseluruhan TransJakarta', icon: '📊' },
]

export default function Step11Interpretation() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={BookOpen} iconColor="#3b82f6"
                    subtitle="LANGKAH 11 DARI 11"
                    title="Interpretasi Hasil & Kesimpulan Penelitian" />
                <P>
                    Halaman terakhir ini merangkum seluruh temuan penelitian, dari proses analisis data
                    hingga rekomendasi rute baru TransJakarta. Juga disertakan panduan navigasi
                    ke halaman-halaman interaktif lainnya.
                </P>
            </Panel>

            {/* ── Full pipeline recap ── */}
            <Panel>
                <H3>Rekap Alur Penelitian Lengkap</H3>
                <AnimatedFlowChart steps={[
                    { label: '1. Data Mentah', detail: 'Data tap-in/tap-out TransJakarta April 2023' },
                    { label: '2. Preprocessing', detail: 'Cleaning, aggregasi per penumpang, hapus anomali' },
                    { label: '3. Feature Engineering', detail: '6 fitur perilaku: jam, durasi, frekuensi, hari aktif, weekend ratio, commuter' },
                    { label: '4. Z-Score Normalisasi', detail: 'Standardisasi agar semua fitur setara skalanya' },
                    { label: '5. GMM Clustering (K=5)', detail: 'Gaussian Mixture Model, EM algorithm, BIC selection' },
                    { label: '6. Profil 5 Klaster', detail: 'C. Pagi Dini, C. Sore, C. Pagi, Kasual, Intensif' },
                    { label: '7. ARM per Klaster', detail: 'FP-Growth → 530 aturan asosiasi koridor (132 top rules)' },
                    { label: '8. Rekomendasi Rute', detail: 'Rute langsung baru via centroid + OSRM routing' },
                    { label: '9. Visualisasi Interaktif', detail: 'Dashboard, peta, eksplorasi → aplikasi ini' },
                ]} />
            </Panel>

            {/* ── Conclusions ── */}
            <Panel>
                <H3>Kesimpulan Utama Penelitian</H3>
                <div className="space-y-4 mt-3">
                    {CONCLUSIONS.map((c, i) => (
                        <motion.div key={i}
                            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.12 }}
                            className="rounded-xl overflow-hidden"
                            style={{ border: '1px solid var(--border)' }}>
                            <div className="px-4 py-3 flex items-start gap-3" style={{ borderBottom: '1px solid var(--border)' }}>
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold shrink-0"
                                    style={{ background: 'var(--accent)', color: '#fff' }}>
                                    {c.num}
                                </div>
                                <div>
                                    <div className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>{c.title}</div>
                                    <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>{c.detail}</div>
                                </div>
                            </div>
                            <div className="px-4 py-2 flex items-start gap-2" style={{ background: '#10b98108' }}>
                                <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: '#10b981' }} />
                                <span className="text-[11px]" style={{ color: '#10b981' }}>{c.verdict}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </Panel>

            {/* ── Key numbers ── */}
            <Panel>
                <H3>Angka-Angka Kunci</H3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                    <MetricCard label="Data Bersih" value="168.132" sub="records" color="#3b82f6" />
                    <MetricCard label="Penumpang Unik" value="8.592" sub="setelah aggregasi" color="#8b5cf6" />
                    <MetricCard label="Klaster GMM" value="5" sub="K optimal" color="#10b981" />
                    <MetricCard label="Rules ARM" value="530" sub="dari 5 klaster" color="#f59e0b" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                    <MetricCard label="Top Rules" value="132" sub="by lift tertinggi" color="#ef4444" />
                    <MetricCard label="Avg Durasi" value="71 mnt" sub="mean perjalanan" color="#10b981" />
                    <MetricCard label="Koridor" value="216" sub="unik" color="#3b82f6" />
                    <MetricCard label="Fitur" value="6" sub="perilaku penumpang" color="#8b5cf6" />
                </div>
            </Panel>

            {/* ── Implications ── */}
            <Panel>
                <H3>Implikasi untuk TransJakarta</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <HighlightBox color="#3b82f6">
                        <H4>Perencanaan Rute</H4>
                        <ul className="text-[11px] space-y-1 list-disc list-inside mt-1" style={{ color: 'var(--text-muted)' }}>
                            <li>Rute langsung baru berdasarkan 530 rules untuk mengurangi transit</li>
                            <li>Prioritas pada koridor Penumpang Intensif (512 rules, demand kompleks)</li>
                            <li>Rute weekend khusus untuk Penumpang Kasual</li>
                        </ul>
                    </HighlightBox>
                    <HighlightBox color="#10b981">
                        <H4>Penjadwalan</H4>
                        <ul className="text-[11px] space-y-1 list-disc list-inside mt-1" style={{ color: 'var(--text-muted)' }}>
                            <li>Layanan pagi dini mulai 05:00 untuk C. Pagi Dini</li>
                            <li>Kapasitas maksimal 07:30-08:30 untuk C. Pagi</li>
                            <li>Frekuensi tinggi 17:00-19:00 untuk C. Sore</li>
                        </ul>
                    </HighlightBox>
                    <HighlightBox color="#f59e0b">
                        <H4>Tarif & Loyalitas</H4>
                        <ul className="text-[11px] space-y-1 list-disc list-inside mt-1" style={{ color: 'var(--text-muted)' }}>
                            <li>Diskon multi-trip untuk Penumpang Intensif</li>
                            <li>Tiket harian/weekend untuk Penumpang Kasual</li>
                            <li>Paket commuter bulanan berdasarkan klaster</li>
                        </ul>
                    </HighlightBox>
                    <HighlightBox color="#8b5cf6">
                        <H4>Infrastruktur</H4>
                        <ul className="text-[11px] space-y-1 list-disc list-inside mt-1" style={{ color: 'var(--text-muted)' }}>
                            <li>Halte transit terbesar (Blok M, Harmoni) perlu kapasitas lebih</li>
                            <li>Signage dan wayfinding untuk first-time users (kasual)</li>
                            <li>Shelter di halte dengan demand pagi dini</li>
                        </ul>
                    </HighlightBox>
                </div>
            </Panel>

            {/* ── Limitations ── */}
            <Panel>
                <H3>Keterbatasan Penelitian</H3>
                <DataTable headers={['No', 'Keterbatasan', 'Dampak', 'Saran Pengembangan']}
                    rows={[
                        ['1', 'Data hanya bulan April 2023', 'Tidak menangkap variasi musiman', 'Gunakan data 12 bulan penuh'],
                        ['2', 'OSRM tanpa data kemacetan', 'Estimasi waktu bisa optimistis', 'Gunakan real-time traffic API'],
                        ['3', 'Covariance type fixed', 'Mungkin ada model lebih baik', 'Coba Bayesian GMM atau DPGMM'],
                        ['4', 'Tidak ada validasi lapangan', 'Rute belum diuji di dunia nyata', 'Pilot test rute rekomendasi'],
                    ]} />
            </Panel>

            {/* ── Thesis info ── */}
            <Panel>
                <H3>Informasi Skripsi</H3>
                <div className="rounded-xl p-4 mt-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                    <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[12px]">
                        <span style={{ color: 'var(--text-muted)' }}>Judul</span>
                        <span style={{ color: 'var(--text-primary)' }} className="font-bold">
                            Analisis Pola Perjalanan dan Rekomendasi Rute TransJakarta Menggunakan Gaussian Mixture Model dan Association Rule Mining
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>Program Studi</span>
                        <span style={{ color: 'var(--text-primary)' }}>Informatika</span>
                        <span style={{ color: 'var(--text-muted)' }}>Metode</span>
                        <span style={{ color: 'var(--text-primary)' }}>GMM (Clustering) + FP-Growth ARM (Association Rule Mining)</span>
                        <span style={{ color: 'var(--text-muted)' }}>Dataset</span>
                        <span style={{ color: 'var(--text-primary)' }}>Data tap-in/tap-out TransJakarta April 2023 (168.132 record bersih)</span>
                        <span style={{ color: 'var(--text-muted)' }}>Teknologi</span>
                        <span style={{ color: 'var(--text-primary)' }}>Python (scikit-learn, mlxtend), React, deck.gl, MapLibre</span>
                    </div>
                </div>
            </Panel>

            {/* ── Navigation to other pages ── */}
            <Panel>
                <H3>Eksplorasi Lebih Lanjut</H3>
                <P>Gunakan halaman-halaman interaktif berikut untuk mendalami hasil penelitian:</P>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                    {NAV_LINKS.map((link, i) => (
                        <motion.div key={link.to}
                            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.08 }}>
                            <Link to={link.to}
                                className="flex items-center gap-3 rounded-xl p-3 transition-all hover:brightness-110"
                                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', textDecoration: 'none' }}>
                                <span className="text-lg">{link.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <div className="text-[12px] font-bold" style={{ color: 'var(--accent)' }}>{link.label}</div>
                                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{link.desc}</div>
                                </div>
                                <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </Panel>

            {/* ── Thank you ── */}
            <Panel>
                <div className="text-center py-6">
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="text-[32px] mb-2">🎓</motion.div>
                    <div className="text-[16px] font-bold" style={{ color: 'var(--text-primary)' }}>
                        Terima Kasih
                    </div>
                    <div className="text-[12px] mt-1" style={{ color: 'var(--text-muted)' }}>
                        Anda telah menyelesaikan 11 langkah penjelasan tentang metodologi penelitian ini.
                    </div>
                    <div className="flex justify-center gap-2 mt-3">
                        <Tag color="#3b82f6">GMM</Tag>
                        <Tag color="#f59e0b">ARM</Tag>
                        <Tag color="#10b981">FP-Growth</Tag>
                        <Tag color="#8b5cf6">TransJakarta</Tag>
                        <Tag color="#ef4444">BRT</Tag>
                    </div>
                </div>
            </Panel>
        </PageWrapper>
    )
}
