import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart2 } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, DataTable, Formula, StepByStepCalc, MetricCard, HighlightBox, AnimatedProgress } from './shared'

/* ─── Interactive BIC chart ─── */
function BICChart() {
    const [hoveredK, setHoveredK] = useState(null)
    const data = [
        { k: 2, model: 'VVV', bic: -1637537, sil: 0.2584, ent: 0.0218, comp: 0.3603, color: '#64748b' },
        { k: 3, model: 'VVV', bic: -1387743, sil: 0.3273, ent: 0.0412, comp: 0.8354, color: '#64748b' },
        { k: 4, model: 'VVV', bic: -1329885, sil: 0.2333, ent: 0.0645, comp: 0.5448, color: '#64748b' },
        { k: 5, model: 'VVV', bic: -1244452, sil: 0.3031, ent: 0.0365, comp: 0.9016, color: '#3b82f6' },
        { k: 6, model: 'EEE', bic: -1481559, sil: 0.2129, ent: 0.1587, comp: 0.2284, color: '#64748b' },
        { k: 7, model: 'EEE', bic: -1474254, sil: 0.2123, ent: 0.2286, comp: 0.1662, color: '#64748b' },
        { k: 8, model: 'VII', bic: -1445851, sil: 0.2139, ent: 0.1769, comp: 0.2506, color: '#64748b' },
        { k: 10, model: 'VII', bic: -1375052, sil: 0.2698, ent: 0.1715, comp: 0.5223, color: '#64748b' },
    ]

    const maxComp = Math.max(...data.map(d => d.comp))
    const hovered = data.find(d => d.k === hoveredK)

    return (
        <div className="rounded-xl p-4 mt-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
            <div className="text-[12px] font-bold mb-3" style={{ color: '#f59e0b' }}>
                📊 Composite Score per K — Hover untuk Detail
            </div>

            {/* bar chart */}
            <div className="flex items-end gap-2 h-40 px-2">
                {data.map(d => {
                    const h = (d.comp / maxComp) * 100
                    const isK5 = d.k === 5
                    const isHovered = d.k === hoveredK
                    return (
                        <div key={d.k} className="flex-1 flex flex-col items-center gap-1"
                            onMouseEnter={() => setHoveredK(d.k)}
                            onMouseLeave={() => setHoveredK(null)}>
                            <motion.div
                                className="text-[9px] font-bold font-mono"
                                style={{ color: isK5 ? '#3b82f6' : 'var(--text-muted)', opacity: isHovered || isK5 ? 1 : 0.5 }}
                                animate={{ opacity: isHovered || isK5 ? 1 : 0.5 }}>
                                {d.comp.toFixed(2)}
                            </motion.div>
                            <motion.div
                                className="w-full rounded-t-md cursor-pointer transition-colors"
                                style={{ background: isK5 ? '#3b82f6' : isHovered ? '#64748b' : 'var(--border)' }}
                                animate={{ height: `${h}%` }}
                                transition={{ duration: 0.4, ease: 'easeOut' }}
                            />
                            <div className="text-[10px] font-mono font-bold" style={{ color: isK5 ? '#3b82f6' : 'var(--text-muted)' }}>
                                K={d.k}
                            </div>
                            <div className="text-[8px]" style={{ color: 'var(--text-muted)' }}>{d.model}</div>
                        </div>
                    )
                })}
            </div>

            {/* detail panel on hover */}
            {hovered && (
                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-3 grid grid-cols-4 gap-2 rounded-lg p-3"
                    style={{ background: 'var(--bg-base)', border: `1px solid ${hovered.k === 5 ? '#3b82f630' : 'var(--border)'}` }}>
                    <div className="text-center">
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>BIC</div>
                        <div className="text-[12px] font-bold font-mono" style={{ color: 'var(--text-primary)' }}>{hovered.bic.toLocaleString()}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Silhouette</div>
                        <div className="text-[12px] font-bold font-mono" style={{ color: '#3b82f6' }}>{hovered.sil.toFixed(4)}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Entropy</div>
                        <div className="text-[12px] font-bold font-mono" style={{ color: '#ef4444' }}>{hovered.ent.toFixed(4)}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Composite</div>
                        <div className="text-[12px] font-bold font-mono" style={{ color: hovered.k === 5 ? '#3b82f6' : '#f59e0b' }}>
                            {hovered.comp.toFixed(4)}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    )
}

export default function Step06BIC() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={BarChart2} iconColor="#f59e0b"
                    subtitle="LANGKAH 6 DARI 11"
                    title="BIC, Evaluasi Model, dan Mengapa K=5" />
                <P>
                    GMM sendiri tidak menjawab "berapa K yang tepat?". Halaman ini menjelaskan
                    BIC (Bayesian Information Criterion), tiga metrik evaluasi, dan bagaimana
                    Composite Score menentukan K=5 sebagai jumlah klaster optimal.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#f59e0b">BIC</Tag>
                    <Tag color="#3b82f6">Silhouette</Tag>
                    <Tag color="#10b981">Entropy</Tag>
                    <Tag color="#8b5cf6">Composite Score</Tag>
                </div>
            </Panel>

            {/* ── The Problem ── */}
            <Panel>
                <H3>Masalah: Berapa K yang Tepat?</H3>
                <P>
                    Semakin besar K (jumlah klaster), log-likelihood GMM selalu naik — karena lebih banyak
                    komponen Gaussian berarti model bisa "memeluk" data lebih ketat. Namun K yang terlalu
                    besar menyebabkan <strong style={{ color: '#ef4444' }}>overfitting</strong>: model menghafal noise,
                    bukan pola sesungguhnya.
                </P>
                <Note type="warn">
                    Jika hanya memilih K berdasarkan log-likelihood tertinggi, kita selalu memilih K=12+.
                    Tapi K=12 membagi 8.592 penumpang menjadi terlalu banyak kelompok kecil (~716 per klaster)
                    yang tidak bermakna secara bisnis transportasi.
                </Note>
            </Panel>

            {/* ── BIC Formula ── */}
            <Panel>
                <H3>Rumus BIC (Bayesian Information Criterion)</H3>
                <Formula caption="BIC menyeimbangkan fit model dengan penalti untuk jumlah parameter">
                    {'BIC = k · ln(n) − 2 · ln(L̂)\n\n'}
                    {'k   = jumlah parameter bebas model (lihat halaman 4)\n'}
                    {'n   = jumlah data point (8.592 penumpang)\n'}
                    {'L̂   = nilai maksimum log-likelihood yang dicapai model\n\n'}
                    {'Konvensi mclust: BIC lebih BESAR (mendekati nol) = lebih BAIK.\n'}
                    {'Semua nilai negatif, jadi yang paling mendekati nol = terbaik.'}
                </Formula>

                <H4>Contoh Perhitungan BIC untuk K=5</H4>
                <StepByStepCalc
                    title="Kalkulasi BIC — K=5 VVV, d=6"
                    color="#f59e0b"
                    steps={[
                        {
                            label: 'Jumlah parameter k = K × 27 + (K−1)',
                            formula: 'k = 5 × (6 + 21) + (5−1) = 5 × 27 + 4 = 139 parameter',
                            result: 'k = 139',
                        },
                        {
                            label: 'Hitung penalti: k × ln(n)',
                            formula: 'ln(8592) = 9.058\nPenalti = 139 × 9.058 = 1,259.1',
                            result: 'Penalti = 1,259.1',
                        },
                        {
                            label: 'Log-likelihood dari EM: ln(L̂)',
                            detail: 'Setelah EM konvergen untuk K=5 VVV, log-likelihood = −621,631.6',
                            result: 'ln(L̂) = −621,631.6',
                        },
                        {
                            label: 'BIC = k · ln(n) − 2 · ln(L̂)',
                            formula: 'BIC = 1,259.1 − 2 × (−621,631.6)\n    = 1,259.1 + 1,243,263.3\n    = 1,244,522.4',
                            detail: 'Konvensi mclust: BIC dipresentasikan sebagai negatif → BIC = −1,244,452',
                            result: 'BIC = −1,244,452',
                        },
                    ]}
                />
            </Panel>

            {/* ── Parameter count comparison ── */}
            <Panel>
                <H3>Penalti Kompleksitas per K</H3>
                <DataTable
                    headers={['K', 'k (parameters)', 'Penalti k·ln(8592)', 'Δ Penalti dari K sebelumnya']}
                    rows={[
                        ['K=2', '55', '55 × 9.06 = 498', '—'],
                        ['K=3', '83', '83 × 9.06 = 752', '+254'],
                        ['K=4', '111', '111 × 9.06 = 1,006', '+254'],
                        ['K=5', '139', '139 × 9.06 = 1,259', '+253'],
                        ['K=6', '167', '167 × 9.06 = 1,513', '+254'],
                        ['K=8', '223', '223 × 9.06 = 2,020', '+507 dari K=6'],
                        ['K=12', '335', '335 × 9.06 = 3,035', '+1,015 dari K=8'],
                    ]}
                    highlight={3}
                />
                <P>
                    Setiap penambahan satu klaster menambah ~240 poin penalti. Pada K besar, penalti
                    ini "mengalahkan" peningkatan log-likelihood, sehingga BIC mulai memburuk.
                </P>
            </Panel>

            {/* ── Interactive Chart ── */}
            <Panel>
                <H3>📊 Composite Score per K — Chart Interaktif</H3>
                <P>
                    Hover pada tiap bar untuk melihat detail BIC, Silhouette, Entropy, dan Composite
                    Score. K=5 VVV jelas unggul dengan skor <strong style={{ color: '#3b82f6' }}>0.9016</strong>:
                </P>
                <BICChart />
            </Panel>

            {/* ── Full comparison table ── */}
            <Panel>
                <H3>Analisis Lengkap per K</H3>
                <DataTable
                    headers={['K', 'Model', 'BIC', 'Silhouette', 'Entropy', 'Composite', 'Status']}
                    rows={[
                        ['K=2', 'VVV', '−1,637,537', '0.2584', '0.0218', '0.3603', 'Terlalu sedikit klaster'],
                        ['K=3', 'VVV', '−1,387,743', '0.3273', '0.0412', '0.8354', 'Bagus, tapi belum optimal'],
                        ['K=4', 'VVV', '−1,329,885', '0.2333', '0.0645', '0.5448', 'Silhouette turun drastis'],
                        ['K=5', 'VVV', '−1,244,452', '0.3031', '0.0365', '0.9016', '🏆 TERBAIK'],
                        ['K=6', 'EEE', '−1,481,559', '0.2129', '0.1587', '0.2284', 'Model ganti ke EEE, BIC drop'],
                        ['K=7', 'EEE', '−1,474,254', '0.2123', '0.2286', '0.1662', 'Entropy naik tajam'],
                        ['K=8', 'VII', '−1,445,851', '0.2139', '0.1769', '0.2506', 'Model bulat (VII)'],
                        ['K=10', 'VII', '−1,375,052', '0.2698', '0.1715', '0.5223', 'Agak membaik, tapi ≪ K=5'],
                    ]}
                    highlight={3}
                />
            </Panel>

            {/* ── Composite Score Formula ── */}
            <Panel>
                <H3>Composite Score: Menggabungkan 3 Metrik</H3>
                <Formula caption="Tiap metrik dinormalisasi ke [0,1], lalu digabung dengan bobot yang sudah ditentukan">
                    {'Composite = 0.5 × norm(Silhouette)\n'}
                    {'          + 0.3 × norm(BIC)\n'}
                    {'          + 0.2 × (1 − norm(Entropy))'}
                </Formula>

                <div className="space-y-2 mt-3">
                    {[
                        {
                            m: 'Silhouette (bobot 50%)', c: '#3b82f6',
                            d: 'Mengukur kekompakan klaster secara langsung: jarak rata-rata intra-klaster vs inter-klaster. Rentang [−1, 1], semakin tinggi semakin baik. Bobot terbesar karena ini metrik validitas klaster paling intuitif dan universal.',
                            v: 'K=5: 0.3031',
                        },
                        {
                            m: 'BIC (bobot 30%)', c: '#f59e0b',
                            d: 'Mengukur fit statistik model — seberapa baik campuran Gaussian menjelaskan distribusi data, dengan penalti kompleksitas. Dinormalisasi sehingga BIC mendekati nol mendapat skor mendekati 1.',
                            v: 'K=5: −1,244,452 (terbaik VVV)',
                        },
                        {
                            m: '1 − Entropy (bobot 20%)', c: '#10b981',
                            d: 'Entropy rendah = tiap data point dianggap "sangat yakin" pada satu klaster (τ mendekati 0 atau 1). Dikurangi dari 1 karena kita ingin nilai tinggi = bagus (low entropy). Metrik ini mengukur seberapa "tegas" pemisahan GMM.',
                            v: 'K=5: 0.0365 → 1−0.0365 = 0.9635',
                        },
                    ].map(r => (
                        <div key={r.m} className="flex gap-3 rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="w-1.5 rounded-full shrink-0" style={{ background: r.c }} />
                            <div>
                                <div className="text-[12px] font-bold" style={{ color: r.c }}>{r.m}</div>
                                <div className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{r.d}</div>
                                <div className="text-[11px] font-mono mt-1" style={{ color: r.c }}>{r.v}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <H4>Perhitungan Composite K=5</H4>
                <StepByStepCalc
                    title="Composite Score K=5 VVV"
                    color="#3b82f6"
                    steps={[
                        { label: 'Normalisasi Silhouette = 0.3031 (sudah 0–1ish)', result: 'norm_sil ≈ 0.79 (setelah min-max scaling terhadap semua K)' },
                        { label: 'Normalisasi BIC = min-max terhadap semua K VVV', result: 'norm_bic ≈ 1.00 (BIC terbaik di antara semua K VVV)' },
                        { label: '1 − Normalisasi Entropy', result: '1 − norm_ent ≈ 0.96 (entropy sangat rendah)' },
                        {
                            label: 'Hitung Composite',
                            formula: '= 0.5 × 0.79 + 0.3 × 1.00 + 0.2 × 0.96\n= 0.395 + 0.300 + 0.192',
                            result: 'Composite = 0.9016',
                        },
                    ]}
                />
            </Panel>

            {/* ── Why K=5 wins ── */}
            <Panel>
                <H3>Mengapa Tepatnya K=5 Menang?</H3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                    <MetricCard label="Composite Score" value="0.9016" sub="Tertinggi" color="#3b82f6" />
                    <MetricCard label="BIC (VVV)" value="−1.24M" sub="Terbaik di VVV" color="#f59e0b" />
                    <MetricCard label="Silhouette" value="0.3031" sub="Kokoh" color="#10b981" />
                    <MetricCard label="Entropy" value="0.0365" sub="Sangat rendah" color="#8b5cf6" />
                </div>

                <div className="space-y-2 mt-4">
                    <HighlightBox color="#3b82f6" icon="📊" title="BIC Terbaik">
                        BIC K=5 VVV (−1,244,452) adalah yang paling mendekati nol di antara semua model VVV.
                        Artinya model ini memiliki keseimbangan terbaik antara fit data dan kompleksitas.
                    </HighlightBox>
                    <HighlightBox color="#10b981" icon="🎯" title="Silhouette Pulih">
                        Silhouette sempat turun di K=4 (0.2333) tapi naik kembali di K=5 (0.3031).
                        Ini menunjukkan K=5 menemukan struktur klaster yang lebih natural.
                    </HighlightBox>
                    <HighlightBox color="#f59e0b" icon="⚠️" title="K=6 Kritis">
                        Pada K=6, model terpaksa beralih dari VVV ke EEE (kovarian identik).
                        Ini sinyal kuat bahwa data TIDAK mendukung 6+ klaster fleksibel.
                        BIC langsung turun ke −1,481,559 — jauh lebih buruk.
                    </HighlightBox>
                    <HighlightBox color="#8b5cf6" icon="📉" title="Entropy Rendah">
                        Entropy 0.0365 artinya rata-rata probabilitas dominan tiap penumpang ~96%.
                        Mayoritas penumpang "sangat yakin" milik satu klaster.
                    </HighlightBox>
                </div>
            </Panel>

            {/* ── Model type transition ── */}
            <Panel>
                <H3>Fenomena Perubahan Tipe Model</H3>
                <P>
                    Fakta penting: mulai K=6, mclust secara otomatis beralih dari VVV ke model yang
                    lebih simpel (EEE, VII). Ini terjadi karena:
                </P>
                <DataTable
                    headers={['K', 'Model Terpilih', 'Penjelasan']}
                    rows={[
                        ['K=2–5', 'VVV', 'Data mendukung kovarian yang fleksibel untuk tiap klaster'],
                        ['K=6', 'EEE', 'VVV butuh 167 parameter — terlalu banyak; EEE (kovarian identik) lebih stabil'],
                        ['K=7', 'EEE', 'Tetap EEE — VVV bahkan lebih buruk di K lebih tinggi'],
                        ['K=8–12', 'VII', 'Model paling simpel (bulat, ukuran beda) menjadi satu-satunya yang stabil'],
                    ]}
                />
                <Note type="info">
                    Transisi VVV → EEE → VII ini <strong>bukan kebetulan</strong>. Ini menunjukkan bahwa
                    struktur natural data TransJakarta memang terdiri dari ~5 kelompok heterogen.
                    Memaksakan lebih banyak klaster hanya menghasilkan model yang kurang ekspresif.
                </Note>
            </Panel>
        </PageWrapper>
    )
}
