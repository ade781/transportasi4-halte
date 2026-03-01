import { useState } from 'react'
import { motion } from 'framer-motion'
import { Ruler } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, Formula, DataTable, StepByStepCalc, MetricCard, HighlightBox, CompareColumns } from './shared'

/* ────────────── Interactive Metric Slider ────────────── */
function MetricExplorer() {
    const [nA, setNA] = useState(312)
    const [nB, setNB] = useState(287)
    const [nAB, setNAB] = useState(178)
    const total = 500

    const supportA = nA / total
    const supportB = nB / total
    const supportAB = nAB / total
    const confidence = nA > 0 ? nAB / nA : 0
    const lift = (supportA * supportB) > 0 ? supportAB / (supportA * supportB) : 0

    const liftColor = lift > 1.5 ? '#10b981' : lift > 1 ? '#3b82f6' : lift > 0.95 ? '#f59e0b' : '#ef4444'
    const liftLabel = lift > 1.5 ? 'Asosiasi Kuat ↑' : lift > 1 ? 'Asosiasi Lemah ↑' : lift > 0.95 ? 'Independen ≈' : 'Asosiasi Negatif ↓'

    return (
        <div className="rounded-xl p-4" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
            <div className="text-[13px] font-bold mb-3" style={{ color: 'var(--accent)' }}>
                🧪 Kalkulator Metrik ARM Interaktif
            </div>
            <div className="text-[11px] mb-4" style={{ color: 'var(--text-muted)' }}>
                Geser slider untuk melihat bagaimana support, confidence, dan lift berubah:
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Pengguna Koridor A', val: nA, set: setNA, max: total, color: '#3b82f6' },
                    { label: 'Pengguna Koridor B', val: nB, set: setNB, max: total, color: '#8b5cf6' },
                    { label: 'Pengguna A ∩ B', val: nAB, set: setNAB, max: Math.min(nA, nB), color: '#f59e0b' },
                ].map(s => (
                    <div key={s.label}>
                        <div className="flex justify-between text-[10px] mb-1">
                            <span style={{ color: s.color }}>{s.label}</span>
                            <span className="font-mono" style={{ color: 'var(--text-muted)' }}>{s.val} / {total}</span>
                        </div>
                        <input type="range" min={1} max={s.max} value={Math.min(s.val, s.max)}
                            onChange={e => s.set(Number(e.target.value))}
                            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                            style={{ accentColor: s.color }} />
                    </div>
                ))}
            </div>

            {/* Results */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Support(A∪B)</div>
                    <div className="text-[16px] font-bold font-mono" style={{ color: '#3b82f6' }}>{(supportAB * 100).toFixed(1)}%</div>
                    <div className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>{nAB}/{total}</div>
                </div>
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Confidence(A→B)</div>
                    <div className="text-[16px] font-bold font-mono" style={{ color: '#f59e0b' }}>{(confidence * 100).toFixed(1)}%</div>
                    <div className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>{nAB}/{nA}</div>
                </div>
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                    <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Confidence(B→A)</div>
                    <div className="text-[16px] font-bold font-mono" style={{ color: '#8b5cf6' }}>{nB > 0 ? ((nAB / nB) * 100).toFixed(1) : '0.0'}%</div>
                    <div className="text-[9px] font-mono" style={{ color: 'var(--text-muted)' }}>{nAB}/{nB}</div>
                </div>
                <div className="rounded-lg p-3 text-center" style={{ background: `${liftColor}10`, border: `1px solid ${liftColor}40` }}>
                    <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>Lift</div>
                    <motion.div key={lift.toFixed(2)} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                        className="text-[16px] font-bold font-mono" style={{ color: liftColor }}>
                        {lift.toFixed(3)}
                    </motion.div>
                    <div className="text-[9px] font-bold" style={{ color: liftColor }}>{liftLabel}</div>
                </div>
            </div>

            {/* Formulas */}
            <div className="mt-3 p-2 rounded-lg text-[10px] font-mono" style={{ background: 'var(--bg-panel)', color: 'var(--text-muted)' }}>
                Lift = Support(A∪B) / (Support(A) × Support(B)) = {supportAB.toFixed(3)} / ({supportA.toFixed(3)} × {supportB.toFixed(3)}) = {supportAB.toFixed(3)} / {(supportA * supportB).toFixed(4)} = <span style={{ color: liftColor, fontWeight: 700 }}>{lift.toFixed(3)}</span>
            </div>
        </div>
    )
}

/* ────────────── Main ────────────── */
export default function Step09Metrics() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={Ruler} iconColor="#8b5cf6"
                    subtitle="LANGKAH 9 DARI 11"
                    title="Metrik Evaluasi: Support, Confidence & Lift" />
                <P>
                    Tiga metrik utama digunakan untuk mengevaluasi kualitas setiap aturan asosiasi yang dihasilkan FP-Growth.
                    Memahami ketiganya sangat penting karena menentukan apakah sebuah rules layak dijadikan dasar rekomendasi rute.
                </P>
            </Panel>

            {/* ── Support ── */}
            <Panel>
                <H3>1. Support — Seberapa Sering?</H3>
                <Formula>{'Support(A ∪ B) = P(A ∩ B) = |transaksi mengandung A dan B| / |total transaksi|'}</Formula>
                <P>
                    Support mengukur <strong>popularitas</strong> sebuah itemset dalam seluruh dataset.
                    Semakin tinggi support, semakin sering pasangan koridor itu digunakan bersamaan.
                </P>
                <CompareColumns
                    left={{ title: 'Support Tinggi (>20%)', items: ['Pola sangat umum dan populer', 'Melibatkan koridor utama', 'Basis data besar — reliabel', 'Contoh: BlokM-Kota + Ciledug-BlokM'] }}
                    right={{ title: 'Support Rendah (<5%)', items: ['Pola niche atau jarang', 'Mungkin interesting tapi noise', 'Basis data kecil — kurang reliabel', 'Sering di-prune oleh min_support'] }}
                />
                <StepByStepCalc title="Contoh Perhitungan Support" steps={[
                    'Total penumpang di klaster Commuter Sore = 1.869',
                    'Penumpang yang KEDUA-duanya pakai Kor.BlokM-Kota AND Kor.Ciledug-BlokM = 667',
                    'Support = 667 / 1.869 = 0.3568',
                    'Support = 35.7% → support TINGGI, pola sangat umum di klaster ini.',
                    'Karena support ≥ 5% (threshold) → itemset ini LOLOS ke tahap berikutnya.',
                ]} />
                <Note type="info">
                    Threshold minimum support (5%) digunakan untuk membuang itemset yang terlalu jarang
                    dan tidak relevan secara statistik. Terlalu rendah → banyak noise; terlalu tinggi → kehilangan pola menarik.
                </Note>
            </Panel>

            {/* ── Confidence ── */}
            <Panel>
                <H3>2. Confidence — Seberapa Pasti?</H3>
                <Formula>{'Confidence(A → B) = P(B|A) = Support(A ∪ B) / Support(A)'}</Formula>
                <P>
                    Confidence mengukur <strong>probabilitas kondisional</strong>: "Jika penumpang sudah menggunakan koridor A,
                    berapa kemungkinan mereka juga menggunakan koridor B?"
                </P>
                <HighlightBox color="#f59e0b">
                    <div className="text-[12px]">
                        <strong>Penting:</strong> Confidence bersifat asimetris! Confidence(A→B) ≠ Confidence(B→A).
                        Artinya, arah aturan SANGAT penting. "Pengguna A cenderung pakai B" belum tentu sebaliknya.
                    </div>
                </HighlightBox>
                <StepByStepCalc title="Contoh Asimetri Confidence" steps={[
                    'Support(Ciledug-BlokM ∪ BlokM-Kota) = 0.356',
                    'Support(Ciledug-BlokM) = 0.624',
                    'Support(BlokM-Kota) = 0.574',
                    '',
                    'Confidence(Ciledug-BlokM → BlokM-Kota) = 0.356 / 0.624 = 57.1%',
                    'Confidence(BlokM-Kota → Ciledug-BlokM) = 0.356 / 0.574 = 62.0%',
                    '',
                    'Arah kedua (BlokM→Ciledug) lebih kuat!',
                    'Interpretasi: Pengguna BlokM-Kota LEBIH cenderung juga memakai Ciledug-BlokM',
                    'daripada sebaliknya.',
                ]} />
                <DataTable headers={['Confidence', 'Interpretasi', 'Kualitas Rule']}
                    rows={[
                        ['≥ 80%', '4 dari 5 pengguna A juga pakai B', '🟢 Sangat kuat'],
                        ['60% – 80%', '3 dari 5 pengguna A juga pakai B', '🟡 Kuat'],
                        ['50% – 60%', '1 dari 2 pengguna A juga pakai B', '🟠 Moderat'],
                        ['< 50%', 'Kurang dari separuh', '🔴 Lemah'],
                    ]} />
            </Panel>

            {/* ── Lift ── */}
            <Panel>
                <H3>3. Lift — Seberapa Bermakna?</H3>
                <Formula>{'Lift(A → B) = Confidence(A → B) / Support(B) = P(A ∩ B) / (P(A) × P(B))'}</Formula>
                <P>
                    Lift adalah metrik PALING PENTING karena mengukur <strong>apakah asosiasi lebih kuat dari kebetulan acak</strong>.
                    Confidence saja bisa menyesatkan jika B memiliki support yang sangat tinggi.
                </P>
                <H4>Mengapa Confidence Saja Tidak Cukup?</H4>
                <Code>{`Skenario: Support(B) = 90% (koridor B digunakan hampir semua orang)
  Confidence(A→B) = 85%
  
  Terlihat kuat? SALAH!
  
  Lift = 85% / 90% = 0.944 < 1.0
  → Sebenarnya pengguna A KURANG cenderung memakai B  
     dibanding rata-rata penumpang!
  → Asosiasi NEGATIF meskipun confidence tinggi.`}</Code>
                <DataTable headers={['Nilai Lift', 'Interpretasi', 'Makna Praktis', 'Aksi']}
                    rows={[
                        ['> 2.0', 'Asosiasi sangat kuat', 'Co-occurrence 2× lipat dari ekspektasi', 'Prioritas tinggi untuk rute baru'],
                        ['1.5 – 2.0', 'Asosiasi kuat', '50–100% di atas ekspektasi acak', 'Kandidat kuat rute baru'],
                        ['1.1 – 1.5', 'Asosiasi lemah', '10–50% di atas ekspektasi acak', 'Pertimbangkan faktor lain'],
                        ['0.9 – 1.1', 'Independen', 'Sama dengan ekspektasi acak', 'Tidak actionable'],
                        ['< 0.9', 'Asosiasi negatif', 'Pengguna A menghindari B', 'Jangan rekomendasikan'],
                    ]} />
                <StepByStepCalc title="Contoh Lift yang Bermakna" steps={[
                    'Rule: Kor.TnAbang-KebLama → Kor.Cililitan-TnAbang',
                    'Support(A∪B) = 0.123',
                    'Support(A) = 0.198 ; Support(B) = 0.287',
                    'Expected co-occurrence = 0.198 × 0.287 = 0.0568',
                    'Lift = 0.123 / 0.0568 = 2.165',
                    '',
                    'Interpretasi: penumpang yang memakai Kor.TnAbang-KebLama',
                    '2.17× LEBIH MUNGKIN juga memakai Kor.Cililitan-TnAbang',
                    'dibandingkan jika kedua koridor digunakan secara independen.',
                    'Ini adalah sinyal KUAT untuk rute langsung baru.',
                ]} />
            </Panel>

            {/* ── Interactive calculator ── */}
            <Panel>
                <H3>🧪 Kalkulator Interaktif Metrik ARM</H3>
                <P>
                    Geser slider untuk mengubah jumlah pengguna koridor A, B, dan A∩B.
                    Perhatikan bagaimana ketiga metrik berubah:
                </P>
                <MetricExplorer />
            </Panel>

            {/* ── Three metrics compared ── */}
            <Panel>
                <H3>Perbandingan Tiga Metrik</H3>
                <DataTable headers={['Aspek', 'Support', 'Confidence', 'Lift']}
                    rows={[
                        ['Mengukur', 'Frekuensi kemunculan', 'Probabilitas kondisional', 'Signifikansi vs acak'],
                        ['Formula', 'P(A∩B)', 'P(B|A)', 'P(A∩B) / P(A)P(B)'],
                        ['Range', '0 – 1', '0 – 1', '0 – ∞'],
                        ['Simetris?', '✓ Ya', '✗ Tidak', '✓ Ya'],
                        ['Masalah', 'Bias ke item populer', 'Misleading jika B populer', 'Tidak stabil jika data kecil'],
                        ['Threshold kami', '≥ 5%', '≥ 50%', '> 1.0'],
                        ['Peran', 'Filter awal', 'Filter kedua', 'Evaluasi final'],
                    ]} />
            </Panel>

            {/* ── Takeaway ── */}
            <Panel>
                <H3>Rangkuman</H3>
                <Note type="tip">
                    Dalam penelitian ini, kami menyaring rules dengan tiga tahap: <strong>support ≥ 5%</strong> (memastikan frekuensi),
                    <strong> confidence ≥ 50%</strong> (memastikan probabilitas), dan <strong>lift {'>'} 1.0</strong> (memastikan signifikansi).
                    Hanya rules yang melewati ketiga filter inilah yang digunakan untuk <strong>rekomendasi rute baru</strong>.
                </Note>
            </Panel>
        </PageWrapper>
    )
}
