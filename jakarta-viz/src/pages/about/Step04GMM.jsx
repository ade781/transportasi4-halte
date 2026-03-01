import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitBranch } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, DataTable, Formula, CompareColumns, HighlightBox, MetricCard } from './shared'

/* ─── Interactive K-means vs GMM visualization ─── */
function ClusterShapeDemo() {
    const [mode, setMode] = useState('kmeans') // 'kmeans' | 'gmm'

    const kmeansCircles = [
        { cx: 80, cy: 80, r: 35, color: '#ef4444' },
        { cx: 200, cy: 110, r: 35, color: '#3b82f6' },
        { cx: 140, cy: 180, r: 35, color: '#10b981' },
    ]

    const gmmEllipses = [
        { cx: 80, cy: 80, rx: 50, ry: 25, rotate: -30, color: '#ef4444' },
        { cx: 200, cy: 110, rx: 30, ry: 55, rotate: 15, color: '#3b82f6' },
        { cx: 140, cy: 180, rx: 60, ry: 20, rotate: 10, color: '#10b981' },
    ]

    const points = [
        { x: 60, y: 65 }, { x: 90, y: 90 }, { x: 70, y: 100 }, { x: 100, y: 70 },
        { x: 190, y: 80 }, { x: 210, y: 130 }, { x: 200, y: 150 }, { x: 220, y: 100 },
        { x: 120, y: 170 }, { x: 150, y: 190 }, { x: 160, y: 175 }, { x: 130, y: 195 },
        { x: 140, y: 120 }, // borderline point
    ]

    return (
        <div className="rounded-xl p-4 mt-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
                <div className="text-[12px] font-bold" style={{ color: '#3b82f6' }}>
                    🎯 Perbandingan Bentuk Klaster
                </div>
                <div className="flex gap-1">
                    <button onClick={() => setMode('kmeans')}
                        className="text-[11px] px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={{
                            background: mode === 'kmeans' ? 'rgba(239,68,68,0.15)' : 'transparent',
                            color: mode === 'kmeans' ? '#ef4444' : 'var(--text-muted)',
                            border: `1px solid ${mode === 'kmeans' ? '#ef444440' : 'var(--border)'}`,
                        }}>K-Means</button>
                    <button onClick={() => setMode('gmm')}
                        className="text-[11px] px-3 py-1.5 rounded-lg font-medium transition-all"
                        style={{
                            background: mode === 'gmm' ? 'rgba(16,185,129,0.15)' : 'transparent',
                            color: mode === 'gmm' ? '#10b981' : 'var(--text-muted)',
                            border: `1px solid ${mode === 'gmm' ? '#10b98140' : 'var(--border)'}`,
                        }}>GMM ✓</button>
                </div>
            </div>

            <svg viewBox="0 0 280 240" className="w-full max-w-md mx-auto" style={{ background: 'var(--bg-base)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <AnimatePresence mode="wait">
                    {mode === 'kmeans' ? (
                        kmeansCircles.map((c, i) => (
                            <motion.circle key={`km-${i}`} cx={c.cx} cy={c.cy}
                                initial={{ r: 0, opacity: 0 }}
                                animate={{ r: c.r, opacity: 0.15 }}
                                exit={{ r: 0, opacity: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                fill={c.color} stroke={c.color} strokeWidth={1.5} strokeDasharray="4 3" />
                        ))
                    ) : (
                        gmmEllipses.map((e, i) => (
                            <motion.ellipse key={`gm-${i}`} cx={e.cx} cy={e.cy}
                                initial={{ rx: 0, ry: 0, opacity: 0 }}
                                animate={{ rx: e.rx, ry: e.ry, opacity: 0.15 }}
                                exit={{ rx: 0, ry: 0, opacity: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.1 }}
                                fill={e.color} stroke={e.color} strokeWidth={1.5} strokeDasharray="4 3"
                                transform={`rotate(${e.rotate} ${e.cx} ${e.cy})`} />
                        ))
                    )}
                </AnimatePresence>
                {points.map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r={3} fill="#e6edf3" opacity={0.8} />
                ))}
                {/* centroids */}
                {(mode === 'kmeans' ? kmeansCircles : gmmEllipses).map((c, i) => (
                    <motion.circle key={`ctr-${i}`} cx={c.cx} cy={c.cy} r={5}
                        fill={c.color} stroke="#e6edf3" strokeWidth={1}
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }} />
                ))}
            </svg>

            <div className="mt-3 text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                {mode === 'kmeans'
                    ? 'K-Means: semua klaster BULAT sempurna, ukuran sama. Titik borderline dipaksa masuk satu klaster.'
                    : 'GMM: klaster bisa berbentuk ELIPS dengan orientasi & ukuran bebas. Titik borderline memiliki probability membership di tiap klaster.'}
            </div>
        </div>
    )
}

export default function Step04GMM() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={GitBranch} iconColor="#3b82f6"
                    subtitle="LANGKAH 4 DARI 11"
                    title="Cara Kerja Gaussian Mixture Model (GMM)" />
                <P>
                    GMM adalah model probabilistik yang mengasumsikan data berasal dari campuran
                    beberapa distribusi Gaussian. Halaman ini menjelaskan konsep GMM secara mendalam,
                    perbandingannya dengan K-Means, dan model matematika yang mendasarinya.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#3b82f6">Probabilistik</Tag>
                    <Tag color="#10b981">Soft Assignment</Tag>
                    <Tag color="#f59e0b">Gaussian Multivariat</Tag>
                    <Tag color="#8b5cf6">Kovarian VVV</Tag>
                </div>
            </Panel>

            {/* ── What is GMM ── */}
            <Panel>
                <H3>Apa Itu GMM?</H3>
                <P>
                    Gaussian Mixture Model (GMM) adalah model probabilistik yang mengasumsikan bahwa
                    data berasal dari <strong style={{ color: 'var(--text-primary)' }}>campuran (mixture)
                        beberapa distribusi Gaussian (Normal)</strong>. Dalam konteks penelitian ini,
                    ini berarti populasi 8.592 penumpang TransJakarta terdiri dari beberapa "sub-populasi"
                    yang masing-masing mengikuti distribusi Gaussian 6-dimensi dengan parameter berbeda.
                </P>
                <P>
                    Setiap sub-populasi mewakili satu "tipe" penumpang — misalnya commuter pagi,
                    commuter sore, penumpang kasual, dll. GMM mencari parameter distribusi optimal
                    untuk setiap tipe menggunakan algoritma Expectation-Maximization (EM).
                </P>

                <HighlightBox color="#3b82f6" icon="🎯" title="Mengapa GMM, bukan algoritma lain?">
                    GMM dipilih karena: (1) memberikan probabilitas keanggotaan, bukan binary assignment,
                    (2) bisa menangkap klaster berbentuk non-spherical (elips miring), dan
                    (3) merupakan proper probabilistic model sehingga bisa dievaluasi dengan BIC.
                    K-Means, DBSCAN, atau hierarkis tidak memiliki semua keunggulan ini.
                </HighlightBox>
            </Panel>

            {/* ── K-Means vs GMM ── */}
            <Panel>
                <H3>Perbandingan K-Means vs. GMM</H3>
                <P>
                    Klik toggle di bawah untuk melihat perbedaan visual bentuk klaster.
                    K-Means selalu menghasilkan klaster bulat, sementara GMM bisa membentuk elips:
                </P>

                <ClusterShapeDemo />

                <CompareColumns
                    left={{
                        title: 'K-Means',
                        color: '#ef4444',
                        content: (
                            <ul className="space-y-1.5 text-[12px] list-disc list-inside">
                                <li><strong>Hard assignment</strong>: penumpang hanya bisa masuk satu klaster, tanpa informasi seberapa "yakin" assignment tersebut</li>
                                <li>Klaster <strong>bulat sempurna</strong>, ukuran sama — karena hanya menggunakan jarak Euclidean ke centroid</li>
                                <li>Penumpang borderline dipaksa masuk satu klaster tanpa nuansa</li>
                                <li>Tidak ada framework evaluasi model (BIC/AIC) — sulit menentukan K optimal secara objektif</li>
                                <li>Cepat secara komputasi, cocok untuk eksplorasi awal</li>
                            </ul>
                        )
                    }}
                    right={{
                        title: 'GMM ✓ (dipilih)',
                        color: '#10b981',
                        content: (
                            <ul className="space-y-1.5 text-[12px] list-disc list-inside">
                                <li><strong>Soft assignment</strong>: tiap penumpang punya probabilitas [0–1] untuk <em>setiap</em> klaster</li>
                                <li>Klaster bisa berbentuk <strong>elips, lonjong, miring</strong> — merepresentasi data non-spherical</li>
                                <li>Penumpang borderline mendapat probability split (mis. 40%:35%:25%) — lebih informatif</li>
                                <li>Model probabilistik penuh → bisa dievaluasi BIC/AIC untuk memilih K optimal</li>
                                <li>Lebih heavy secara komputasi, tetapi lebih akurat dan kaya informasi</li>
                            </ul>
                        )
                    }}
                />
            </Panel>

            {/* ── Mathematical model ── */}
            <Panel>
                <H3>Model Matematika GMM</H3>
                <P>
                    Fungsi kepadatan probabilitas sebuah data point <Code>x</Code> (vektor 6 dimensi
                    fitur penumpang) dalam GMM dengan K komponen:
                </P>
                <Formula caption="p(x) = peluang data point x muncul dari campuran K distribusi Gaussian">
                    {'p(x) = Σ (i=1 sampai K)  πᵢ · N(x | μᵢ, Σᵢ)\n\n'}
                    {'Setiap komponen campuran adalah distribusi Gaussian Multivariat:\n\n'}
                    {'N(x | μ, Σ) = (2π)^(-d/2) · |Σ|^(-1/2) · exp(-½ (x−μ)ᵀ Σ⁻¹ (x−μ))'}
                </Formula>

                <H4>Parameter yang Harus Diestimasi</H4>
                <div className="space-y-2 mt-2">
                    {[
                        {
                            sym: 'πᵢ', name: 'Mixing Weight (Bobot Campuran)',
                            desc: 'Proporsi penumpang di klaster i. Nilainya 0–1 dan jumlah semua πᵢ = 1. Contoh dalam data ini: π₃ = 0.3626 artinya klaster Commuter Sore mencakup 36.26% dari seluruh penumpang — klaster terbesar.',
                            color: '#f59e0b',
                        },
                        {
                            sym: 'μᵢ', name: 'Mean Vector (Centroid)',
                            desc: 'Vektor rata-rata fitur penumpang di klaster i. Berukuran 6 dimensi (satu elemen per fitur). Merepresentasikan "penumpang tipikal" klaster tersebut. Contoh: μ_sore = [+2.3, +0.94, +0.87, +0.98, 0.02, 1] — jam sangat sore, commuter, durasi panjang.',
                            color: '#3b82f6',
                        },
                        {
                            sym: 'Σᵢ', name: 'Covariance Matrix (Matriks Kovarian)',
                            desc: 'Matriks 6×6 yang mendeskripsikan sebaran dan orientasi klaster i. Diagonal = variansi per fitur (seberapa "lebar" klaster pada dimensi tersebut); off-diagonal = korelasi antar fitur (apakah jam tinggi berkorelasi dengan durasi panjang, dll).',
                            color: '#8b5cf6',
                        },
                        {
                            sym: 'N(x|μ,Σ)', name: 'Gaussian Multivariat (Multivariate Normal)',
                            desc: 'Fungsi distribusi Normal d-dimensi. Memberikan "skor kecocokan" seberapa cocok data point x dengan karakteristik klaster tersebut. Skor tinggi = penumpang ini sangat mirip profil klaster; skor rendah = penumpang ini "alien" untuk klaster ini.',
                            color: '#10b981',
                        },
                    ].map(r => (
                        <div key={r.sym} className="flex gap-3 rounded-lg p-4" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <code className="text-lg font-bold shrink-0 w-12 text-center pt-0.5" style={{ color: r.color }}>{r.sym}</code>
                            <div>
                                <div className="text-[12px] font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{r.name}</div>
                                <div className="text-[12px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{r.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── Covariance types ── */}
            <Panel>
                <H3>Tipe Model Kovarian: Arti Kode VVV</H3>
                <P>
                    Dalam library mclust (R), bentuk matriks kovarian dikodekan 3 huruf:
                    <strong style={{ color: 'var(--text-primary)' }}> Volume · Shape · Orientation</strong>.
                    Setiap huruf bisa "Equal" (sama antar klaster) atau "Varying" (berbeda-beda).
                </P>
                <DataTable
                    headers={['Kode', 'Volume', 'Shape', 'Orientation', 'Bentuk Klaster', 'Kapan Cocok']}
                    rows={[
                        ['EII', 'Equal', 'Identical', 'Identical', 'Bulat, ukuran sama', 'Data sangat homogen (≈ K-Means)'],
                        ['VII', 'Varying', 'Identical', 'Identical', 'Bulat, ukuran bervariasi', 'K-Means plus sedikit fleksibilitas'],
                        ['EEE', 'Equal', 'Equal', 'Equal', 'Ellips identik untuk semua klaster', 'Data heterogen moderat'],
                        ['EEV', 'Equal', 'Equal', 'Varying', 'Ellips bentuk sama, orientasi beda', 'Variasi orientasi sedang'],
                        ['VVV', 'Varying', 'Varying', 'Varying', 'Tiap klaster bebas sepenuhnya ✓', 'Data sangat heterogen — paling fleksibel'],
                    ]}
                    highlight={4}
                />

                <Note type="info">
                    Penelitian ini menggunakan <strong>VVV untuk K=2–5</strong>. Artinya setiap klaster penumpang
                    boleh memiliki ukuran, bentuk, dan orientasi yang sepenuhnya berbeda — sangat sesuai karena tipe
                    penumpang TransJakarta memang heterogen (commuter pendek, commuter jarak jauh, kasual weekend, dll).
                    Pada K≥6, model otomatis beralih ke EEE karena VVV membutuhkan terlalu banyak parameter.
                </Note>
            </Panel>

            {/* ── Parameter count ── */}
            <Panel>
                <H3>Menghitung Jumlah Parameter GMM</H3>
                <P>
                    Jumlah parameter menentukan kompleksitas model. Model dengan terlalu banyak parameter
                    bisa overfitting. Untuk GMM-VVV dengan K klaster dan d=6 fitur:
                </P>
                <Formula caption="Tiap klaster membutuhkan: d mean + d(d+1)/2 kovarian unik. Plus K-1 mixing weight.">
                    {'Parameter per klaster:\n'}
                    {'  mean:   d = 6 parameter\n'}
                    {'  cov:    d(d+1)/2 = 6×7/2 = 21 parameter (triangular atas Σ)\n'}
                    {'  total:  6 + 21 = 27 parameter per klaster\n\n'}
                    {'Parameter global:\n'}
                    {'  mixing weights: K − 1 (karena Σπ = 1, jadi satu otomatis)\n\n'}
                    {'TOTAL k = K × 27 + (K − 1)'}
                </Formula>

                <DataTable
                    headers={['K', 'Mean params', 'Cov params', 'Mix params', 'Total k', 'Implication']}
                    rows={[
                        ['K=2', '2×6 = 12', '2×21 = 42', '1', '55', 'Model sederhana'],
                        ['K=3', '3×6 = 18', '3×21 = 63', '2', '83', 'Cukup parameterik'],
                        ['K=5', '5×6 = 30', '5×21 = 105', '4', '139', 'Optimal — dipilih ✓'],
                        ['K=8', '8×6 = 48', '8×21 = 168', '7', '223', 'Sangat banyak parameter'],
                        ['K=12', '12×6 = 72', '12×21 = 252', '11', '335', 'Risiko overfitting tinggi'],
                    ]}
                    highlight={2}
                />

                <Note type="warn">
                    K=5 membutuhkan 139 parameter yang harus diestimasi dari 8.592 data point.
                    Rasio data/parameter = 62:1 — cukup untuk estimasi yang stabil. Pada K=12, rasio turun
                    menjadi 26:1 — mulai berisiko untuk overfitting.
                </Note>
            </Panel>

            {/* ── Soft vs hard assignment ── */}
            <Panel>
                <H3>Soft Assignment: Probabilitas Keanggotaan</H3>
                <P>
                    Keunggulan utama GMM: setiap penumpang mendapat vektor probabilitas, bukan sekadar label.
                    Berikut contoh output GMM untuk beberapa penumpang:
                </P>
                <DataTable
                    headers={['Penumpang', 'τ₁ (PagiDini)', 'τ₂ (Sore)', 'τ₃ (Pagi)', 'τ₄ (Kasual)', 'τ₅ (Intensif)', 'Klaster Dominan']}
                    rows={[
                        ['P001', '0.97', '0.00', '0.02', '0.01', '0.00', '✓ Commuter Pagi Dini'],
                        ['P002', '0.00', '0.99', '0.00', '0.00', '0.01', '✓ Commuter Sore'],
                        ['P003', '0.00', '0.00', '0.00', '0.98', '0.02', '✓ Penumpang Kasual'],
                        ['X042', '0.15', '0.05', '0.45', '0.10', '0.25', '? Commuter Pagi (tapi tidak yakin)'],
                        ['X099', '0.33', '0.00', '0.34', '0.33', '0.00', '?? Sangat ambiguitas — borderline'],
                    ]}
                    highlight={3}
                />

                <P>
                    P001, P002, P003 memiliki probabilitas dominan yang sangat tinggi (&gt;97%) — assignment-nya
                    sangat yakin. Namun X042 hanya 45% yakin di Commuter Pagi, dan X099 hampir merata di 3
                    klaster — penumpang borderline yang informasinya berharga untuk analisis lebih lanjut.
                </P>

                <Note type="tip">
                    Entropy rendah (0.0365 untuk K=5) artinya mayoritas penumpang memiliki assignment yang yakin
                    (&gt;90% di satu klaster). Hanya sedikit penumpang borderline — GMM berhasil memisahkan
                    populasi dengan baik.
                </Note>
            </Panel>
        </PageWrapper>
    )
}
