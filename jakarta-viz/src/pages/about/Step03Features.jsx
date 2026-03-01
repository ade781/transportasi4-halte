import { useState } from 'react'
import { motion } from 'framer-motion'
import { Layers, ArrowRight } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, DataTable, Formula, StepByStepCalc, AnimatedTable, AnimatedProgress, HighlightBox, CompareColumns } from './shared'

/* ─── interactive z-score calculator ─── */
function ZScoreInteractive() {
    const [value, setValue] = useState(7.5)
    const mean = 9.80
    const std = 3.49
    const z = ((value - mean) / std).toFixed(4)

    return (
        <div className="rounded-xl p-4 mt-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
            <div className="text-[12px] font-bold mb-3" style={{ color: '#8b5cf6' }}>
                🧮 Kalkulator Z-Score Interaktif — tapIn_hour
            </div>
            <div className="flex items-center gap-4">
                <div className="flex-1">
                    <label className="text-[11px] block mb-1" style={{ color: 'var(--text-muted)' }}>
                        Masukkan nilai tapIn_hour (jam tap-in):
                    </label>
                    <input
                        type="range" min="4" max="23" step="0.1" value={value}
                        onChange={e => setValue(parseFloat(e.target.value))}
                        className="w-full accent-[#8b5cf6]"
                    />
                    <div className="flex justify-between text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        <span>04:00</span><span>13:30</span><span>23:00</span>
                    </div>
                </div>
                <div className="text-center shrink-0 w-24">
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Jam Masuk</div>
                    <div className="text-xl font-bold font-mono" style={{ color: '#f59e0b' }}>{value.toFixed(1)}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        ({Math.floor(value)}:{String(Math.round((value % 1) * 60)).padStart(2, '0')})
                    </div>
                </div>
            </div>

            <div className="mt-3 p-3 rounded-lg font-mono text-[13px]"
                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', color: '#e6edf3' }}>
                z = ({value.toFixed(2)} − {mean}) / {std} = <strong style={{ color: parseFloat(z) >= 0 ? '#10b981' : '#ef4444' }}>{z}</strong>
            </div>

            <div className="mt-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {parseFloat(z) < -1.5 && '→ Jauh di BAWAH rata-rata (berangkat sangat pagi / dini hari). Kemungkinan klaster: Commuter Pagi Dini.'}
                {parseFloat(z) >= -1.5 && parseFloat(z) < -0.3 && '→ Di bawah rata-rata (berangkat pagi). Kemungkinan klaster: Commuter Pagi.'}
                {parseFloat(z) >= -0.3 && parseFloat(z) <= 0.3 && '→ Mendekati rata-rata (berangkat sekitar jam 10). Bisa berbagai klaster.'}
                {parseFloat(z) > 0.3 && parseFloat(z) <= 1.5 && '→ Di atas rata-rata (berangkat siang-sore). Kemungkinan klaster: Penumpang Kasual.'}
                {parseFloat(z) > 1.5 && '→ Jauh di ATAS rata-rata (berangkat sore/malam). Kemungkinan klaster: Commuter Sore.'}
            </div>
        </div>
    )
}

/* ─── animated normalization visualization ─── */
function NormalizationViz() {
    const [normalized, setNormalized] = useState(false)
    const rawFeatures = [
        { name: 'tapIn_hour', raw: 7.5, z: -0.66, unit: 'jam', rangeRaw: [4, 22], color: '#3b82f6' },
        { name: 'duration_min', raw: 71.0, z: 0.12, unit: 'mnt', rangeRaw: [15, 180], color: '#10b981' },
        { name: 'n_trips', raw: 2.5, z: 0.87, unit: 'trip', rangeRaw: [1, 8], color: '#f59e0b' },
        { name: 'n_days_month', raw: 22, z: 1.12, unit: 'hari', rangeRaw: [1, 30], color: '#8b5cf6' },
        { name: 'is_weekend', raw: 0.05, z: 0.05, unit: '', rangeRaw: [0, 1], color: '#ef4444' },
        { name: 'is_commuter', raw: 1, z: 1, unit: '', rangeRaw: [0, 1], color: '#06b6d4' },
    ]

    return (
        <div className="rounded-xl p-4 mt-3" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
                <div className="text-[12px] font-bold" style={{ color: '#8b5cf6' }}>
                    📊 Visualisasi Normalisasi — Sebelum vs Sesudah
                </div>
                <button onClick={() => setNormalized(n => !n)}
                    className="text-[11px] px-3 py-1.5 rounded-lg font-medium transition-all"
                    style={{
                        background: normalized ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                        color: normalized ? '#10b981' : '#ef4444',
                        border: `1px solid ${normalized ? '#10b98130' : '#ef444430'}`,
                    }}>
                    {normalized ? '✓ Setelah Z-Score' : '✗ Sebelum Z-Score'}
                </button>
            </div>

            <div className="space-y-3">
                {rawFeatures.map(f => {
                    const val = normalized ? f.z : f.raw
                    const range = normalized ? [-3, 3] : f.rangeRaw
                    const pct = Math.max(0, Math.min(100, ((val - range[0]) / (range[1] - range[0])) * 100))

                    return (
                        <div key={f.name}>
                            <div className="flex justify-between text-[11px] mb-0.5">
                                <Code>{f.name}</Code>
                                <span className="font-mono font-bold" style={{ color: f.color }}>
                                    {normalized ? `z = ${f.z >= 0 ? '+' : ''}${f.z.toFixed(2)}` : `${f.raw} ${f.unit}`}
                                </span>
                            </div>
                            <div className="h-3 rounded-full overflow-hidden relative"
                                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                <motion.div
                                    className="h-full rounded-full"
                                    style={{ background: f.color }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.6, ease: 'easeOut' }}
                                />
                                {normalized && (
                                    <div className="absolute top-0 left-1/2 h-full w-px" style={{ background: 'var(--text-muted)' }} />
                                )}
                            </div>
                            <div className="flex justify-between text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                <span>{range[0]}</span>
                                {normalized && <span style={{ color: 'var(--text-muted)' }}>mean=0</span>}
                                <span>{range[1]}</span>
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="mt-3 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {normalized
                    ? '✓ Setelah normalisasi, semua fitur berada dalam skala yang sebanding (sekitar -3 s/d +3). GMM bisa menimbang tiap fitur secara proporsional.'
                    : '✗ Tanpa normalisasi, n_days_month (0–30) akan mendominasi tapIn_hour (4–22) meskipun keduanya sama pentingnya. Skala tidak sebanding!'}
            </div>
        </div>
    )
}

export default function Step03Features() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={Layers} iconColor="#8b5cf6"
                    subtitle="LANGKAH 3 DARI 11"
                    title="Rekayasa Fitur & Normalisasi Z-Score" />
                <P>
                    Tahap ini menjelaskan bagaimana 6 fitur dipilih dari data agregat, mengapa normalisasi
                    Z-Score diperlukan, dan memberikan contoh perhitungan z-score lengkap. Dilengkapi
                    <strong style={{ color: 'var(--text-primary)' }}> kalkulator interaktif</strong> agar Anda bisa mencoba sendiri.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#8b5cf6">6 Fitur</Tag>
                    <Tag color="#3b82f6">Z-Score</Tag>
                    <Tag color="#10b981">Mean = 0</Tag>
                    <Tag color="#f59e0b">Std = 1</Tag>
                </div>
            </Panel>

            {/* ── 6 Features Explained ── */}
            <Panel>
                <H3>6 Fitur yang Digunakan GMM</H3>
                <P>
                    Dari profil agregat per penumpang, dipilih 6 fitur yang paling membedakan
                    tipe perilaku perjalanan. Pemilihan ini dilakukan secara sengaja (domain-driven
                    feature engineering), bukan dari seleksi otomatis:
                </P>

                <div className="space-y-2 mt-3">
                    {[
                        {
                            f: 'tapIn_hour', t: 'Kontinu', ex: '7.27', color: '#3b82f6',
                            why: 'KAPAN penumpang biasa berangkat. Nilai kecil = pagi dini, nilai besar = sore/malam. Fitur paling membedakan antara klaster Commuter Pagi Dini (avg 06:01) vs. Commuter Sore (avg 18:17). Menjadi fitur dominan dalam pemisahan klaster.',
                            range: '~4.0 s/d ~22.0',
                        },
                        {
                            f: 'duration_minutes', t: 'Kontinu', ex: '34.5', color: '#10b981',
                            why: 'Berapa lama rata-rata perjalanan. Durasi panjang (>60 mnt) = jarak jauh atau rute kompleks yang mungkin melibatkan transit berkali-kali. Contoh: Commuter Sore rata-rata 83.9 mnt (koridor panjang), Penumpang Kasual rata-rata 73.1 mnt. Duration sudah dihitung dari data tap-in dan tap-out.',
                            range: '15 s/d 180 menit',
                        },
                        {
                            f: 'n_trips', t: 'Kontinu', ex: '2.5', color: '#f59e0b',
                            why: 'Berapa kali per hari penumpang naik TransJakarta. Commuter biasanya ≥2 trip/hari (berangkat + pulang). Power user (Penumpang Intensif) bisa 4+ trip. Fitur ini membedakan Penumpang Intensif (4.02 trip/hari) dari klaster lain.',
                            range: '1.0 s/d ~8.0 trip/hari',
                        },
                        {
                            f: 'n_days_month', t: 'Kontinu', ex: '22', color: '#8b5cf6',
                            why: 'Berapa hari dalam sebulan penumpang aktif. Pengguna intensif > 20 hari/bulan; kasual hanya 5–6 hari/bulan. Fitur ini membedakan Penumpang Kasual (5.5 hari) dari Penumpang Intensif (25.7 hari) secara tegas.',
                            range: '1 s/d 30 hari',
                        },
                        {
                            f: 'is_weekend', t: 'Proporsi [0–1]', ex: '0.05', color: '#ef4444',
                            why: 'Proporsi perjalanan yang terjadi di akhir pekan. Mendekati 0 = murni commuter kerja. Mendekati 1 = pengguna rekreasi / kasual weekend. Penumpang Kasual memiliki is_weekend = 0.595 (59.5% di weekend), sementara Commuter Sore hanya 0.02.',
                            range: '0.00 s/d 1.00',
                        },
                        {
                            f: 'is_commuter', t: 'Biner [0/1]', ex: '1', color: '#06b6d4',
                            why: 'Apakah penumpang memiliki pola bolak-balik reguler? 1 = Ya (commuter), 0 = Tidak (pengguna non-rutin). Ditentukan dari analisis pola trip berulang (lihat halaman 2). 100% Penumpang Kasual memiliki is_commuter=0; 100% Commuter Pagi Dini memiliki is_commuter=1. Rata-rata is_commuter = 0.856 (85.6% penumpang adalah commuter).',
                            range: '0 atau 1',
                        },
                    ].map(r => (
                        <div key={r.f} className="rounded-lg p-4" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <Code>{r.f}</Code>
                                <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                                    style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                                    {r.t}
                                </span>
                                <span className="text-[10px] ml-auto font-mono" style={{ color: 'var(--text-muted)' }}>
                                    Rentang: {r.range}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Contoh nilai:</span>
                                <span className="font-mono font-bold text-[12px]" style={{ color: r.color }}>{r.ex}</span>
                            </div>
                            <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{r.why}</p>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── Why Z-Score ── */}
            <Panel>
                <H3>Mengapa Normalisasi Z-Score Diperlukan?</H3>
                <P>
                    GMM menggunakan Gaussian Multivariat yang menghitung jarak berdasarkan matriks
                    kovarian. Meskipun secara teori GMM bisa menangani skala berbeda melalui kovarian,
                    dalam prakteknya fitur dengan rentang besar akan mendominasi proses estimasi
                    awal, menyebabkan konvergensi yang buruk.
                </P>

                <CompareColumns
                    left={{
                        title: '✗ Tanpa Normalisasi',
                        color: '#ef4444',
                        content: (
                            <ul className="space-y-1.5 text-[12px] list-disc list-inside">
                                <li><Code>n_days_month</Code>: rentang 1–30 → magnitud besar</li>
                                <li><Code>is_weekend</Code>: rentang 0–1 → magnitud kecil</li>
                                <li>GMM "melihat" n_days sebagai fitur lebih penting karena variansnya jauh lebih besar</li>
                                <li>Inisialisasi EM tidak stabil, konvergensi lambat</li>
                                <li>Hasil klaster didominasi oleh 1–2 fitur saja</li>
                            </ul>
                        )
                    }}
                    right={{
                        title: '✓ Dengan Z-Score',
                        color: '#10b981',
                        content: (
                            <ul className="space-y-1.5 text-[12px] list-disc list-inside">
                                <li>Semua fitur: mean=0, std=1</li>
                                <li>Setiap fitur berkontribusi sama pada iterasi awal EM</li>
                                <li>Kovarian GMM bebas belajar bobot relatif sebenarnya</li>
                                <li>Konvergensi lebih cepat dan stabil</li>
                                <li>Hasil klaster memanfaatkan semua 6 fitur secara seimbang</li>
                            </ul>
                        )
                    }}
                />
            </Panel>

            {/* ── Z-Score formula ── */}
            <Panel>
                <H3>Rumus Z-Score</H3>
                <Formula caption="Setiap fitur kontinu distandarkan ke mean=0 dan standar deviasi=1">
                    {'z = (x − μ) / σ\n\n'}
                    {'x  = nilai asli fitur untuk penumpang tertentu\n'}
                    {'μ  = rata-rata (mean) fitur tersebut di seluruh 8.592 penumpang\n'}
                    {'σ  = standar deviasi fitur tersebut di seluruh 8.592 penumpang'}
                </Formula>

                <H4>Interpretasi Nilai Z</H4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                    {[
                        { z: 'z ≈ 0', m: 'Tepat di rata-rata', c: '#3b82f6' },
                        { z: 'z = +1', m: '1 std di atas rata-rata', c: '#10b981' },
                        { z: 'z = −1', m: '1 std di bawah rata-rata', c: '#f59e0b' },
                        { z: '|z| > 2', m: 'Outlier (sangat jauh)', c: '#ef4444' },
                    ].map(({ z, m, c }) => (
                        <div key={z} className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-sm font-bold font-mono" style={{ color: c }}>{z}</div>
                            <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{m}</div>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── Worked example ── */}
            <Panel>
                <H3>Contoh Perhitungan Z-Score untuk tapIn_hour</H3>
                <P>
                    Data 5 penumpang simulasi. Dihitung terlebih dahulu μ dan σ, lalu z tiap penumpang.
                    Tekan Play untuk melihat perhitungan langkah per langkah:
                </P>

                <StepByStepCalc
                    title="Kalkulasi Z-Score — tapIn_hour"
                    color="#8b5cf6"
                    steps={[
                        {
                            label: 'Data mentah tapIn_hour: [6.0, 7.5, 9.8, 13.0, 17.0]',
                            detail: '5 penumpang dengan jam berangkat berbeda-beda.',
                        },
                        {
                            label: 'Hitung mean (μ)',
                            formula: 'μ = (6.0 + 7.5 + 9.8 + 13.0 + 17.0) / 5 = 53.3 / 5 = 10.66',
                            result: 'μ = 10.66',
                        },
                        {
                            label: 'Hitung standar deviasi (σ)',
                            formula: 'σ² = [(6−10.66)² + (7.5−10.66)² + (9.8−10.66)² + (13−10.66)² + (17−10.66)²] / 5\n   = [21.72 + 9.99 + 0.74 + 5.48 + 40.20] / 5 = 78.13 / 5 = 15.63',
                            result: 'σ = √15.63 = 3.95',
                        },
                        {
                            label: 'Z-Score penumpang P001 (jam 06:00)',
                            formula: 'z = (6.0 − 10.66) / 3.95 = −4.66 / 3.95',
                            result: 'z = −1.18 (berangkat lebih awal dari rata-rata)',
                        },
                        {
                            label: 'Z-Score penumpang P002 (jam 07:30)',
                            formula: 'z = (7.5 − 10.66) / 3.95 = −3.16 / 3.95',
                            result: 'z = −0.80',
                        },
                        {
                            label: 'Z-Score penumpang P003 (jam 09:48)',
                            formula: 'z = (9.8 − 10.66) / 3.95 = −0.86 / 3.95',
                            result: 'z = −0.22 (mendekati rata-rata)',
                        },
                        {
                            label: 'Z-Score penumpang P004 (jam 13:00)',
                            formula: 'z = (13.0 − 10.66) / 3.95 = 2.34 / 3.95',
                            result: 'z = +0.59 (di atas rata-rata)',
                        },
                        {
                            label: 'Z-Score penumpang P005 (jam 17:00)',
                            formula: 'z = (17.0 − 10.66) / 3.95 = 6.34 / 3.95',
                            result: 'z = +1.61 (jauh di atas rata-rata — commuter sore)',
                        },
                    ]}
                />

                <Note type="tip">
                    Setelah normalisasi, semua 5 nilai z memiliki mean = 0 dan std ≈ 1.
                    Ini membuat GMM bisa membandingkan fitur-fitur secara setara.
                </Note>
            </Panel>

            {/* ── Interactive calculator ── */}
            <Panel>
                <H3>🧮 Kalkulator Z-Score Interaktif</H3>
                <P>
                    Geser slider untuk mengubah nilai tapIn_hour dan lihat perubahan z-score
                    secara real-time. Menggunakan μ=9.80 dan σ=3.49 (statistik aktual dataset):
                </P>
                <ZScoreInteractive />
            </Panel>

            {/* ── Normalization visualization ── */}
            <Panel>
                <H3>📊 Visualisasi Normalisasi — Toggle Sebelum / Sesudah</H3>
                <P>
                    Klik tombol untuk beralih antara tampilan data mentah dan data ternormalisasi.
                    Perhatikan bagaimana bar chart menjadi lebih seragam setelah Z-Score:
                </P>
                <NormalizationViz />
            </Panel>

            {/* ── Final matrix ── */}
            <Panel>
                <H3>Matriks Input Akhir GMM (Ilustrasi 5 Penumpang)</H3>
                <P>
                    Setelah normalisasi, setiap penumpang diwakili oleh vektor 6 dimensi.
                    Inilah input sesungguhnya untuk algoritma GMM:
                </P>
                <DataTable
                    headers={['ID & Tipe', 'z_jam', 'z_durasi', 'z_trips', 'z_hari', 'is_weekend', 'is_commuter']}
                    rows={[
                        ['P001 (Commuter Pagi Dini)', '−1.09', '−0.42', '+0.87', '+1.12', '0.00', '1'],
                        ['P002 (Commuter Sore)', '+2.06', '+0.94', '+0.87', '+0.98', '0.02', '1'],
                        ['P003 (Kasual Weekend)', '−0.10', '−1.20', '−0.89', '−1.54', '0.83', '0'],
                        ['P004 (Commuter Pagi)', '−0.55', '+0.31', '+1.23', '+1.30', '0.04', '1'],
                        ['P005 (Intensif)', '+0.52', '+0.68', '+2.85', '+1.75', '0.08', '1'],
                    ]}
                />
                <P>
                    Perhatikan vektor P001 dan P002 — keduanya commuter tetapi <Code>z_jam</Code>
                    sangat berbeda (−1.09 vs +2.06). GMM akan menempatkan mereka di klaster berbeda.
                    P003 jelas berbeda karena z_hari sangat rendah dan is_weekend sangat tinggi.
                    P005 memiliki z_trips tertinggi (+2.85) — sinyal kuat Penumpang Intensif.
                </P>

                <Note type="info">
                    Fitur biner <Code>is_weekend</Code> dan <Code>is_commuter</Code> tidak dinormalisasi
                    karena sudah dalam rentang 0–1. Mengaplikasikan Z-Score pada fitur biner bisa merusak
                    interpretasinya (misalnya z = +2.3 untuk is_commuter=1 tidak bermakna).
                </Note>
            </Panel>
        </PageWrapper>
    )
}
