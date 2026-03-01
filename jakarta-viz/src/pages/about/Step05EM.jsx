import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cpu, Play, Pause, SkipForward, SkipBack, RotateCcw } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, DataTable, Formula, StepByStepCalc, AnimatedProgress, HighlightBox } from './shared'

/* ═════ MAIN INTERACTIVE EM ANIMATION ═════ */
const PASSENGERS = [
    { id: 'A', hour: 6.5, label: 'Penumpang A (jam 06:30)' },
    { id: 'B', hour: 7.0, label: 'Penumpang B (jam 07:00)' },
    { id: 'C', hour: 8.0, label: 'Penumpang C (jam 08:00)' },
    { id: 'D', hour: 17.5, label: 'Penumpang D (jam 17:30)' },
    { id: 'E', hour: 18.0, label: 'Penumpang E (jam 18:00)' },
]

const EM_ITERATIONS = [
    {
        label: 'Inisialisasi',
        params: { mu1: 7.0, sigma1: 1.0, pi1: 0.5, mu2: 18.0, sigma2: 1.0, pi2: 0.5 },
        responsibilities: [
            [0.999, 0.001], [0.998, 0.002], [0.982, 0.018], [0.001, 0.999], [0.000, 1.000]
        ],
        ll: -25.40,
    },
    {
        label: 'Iterasi 1',
        params: { mu1: 7.17, sigma1: 0.62, pi1: 0.596, mu2: 17.75, sigma2: 0.25, pi2: 0.404 },
        responsibilities: [
            [0.999, 0.001], [0.999, 0.001], [0.989, 0.011], [0.000, 1.000], [0.000, 1.000]
        ],
        ll: -24.12,
    },
    {
        label: 'Iterasi 2',
        params: { mu1: 7.23, sigma1: 0.58, pi1: 0.597, mu2: 17.75, sigma2: 0.18, pi2: 0.403 },
        responsibilities: [
            [1.000, 0.000], [1.000, 0.000], [0.994, 0.006], [0.000, 1.000], [0.000, 1.000]
        ],
        ll: -23.87,
    },
    {
        label: 'Iterasi 3',
        params: { mu1: 7.25, sigma1: 0.57, pi1: 0.599, mu2: 17.75, sigma2: 0.18, pi2: 0.401 },
        responsibilities: [
            [1.000, 0.000], [1.000, 0.000], [0.996, 0.004], [0.000, 1.000], [0.000, 1.000]
        ],
        ll: -23.80,
    },
    {
        label: 'Iterasi 4 ✓ KONVERGEN',
        params: { mu1: 7.25, sigma1: 0.57, pi1: 0.599, mu2: 17.75, sigma2: 0.18, pi2: 0.401 },
        responsibilities: [
            [1.000, 0.000], [1.000, 0.000], [0.997, 0.003], [0.000, 1.000], [0.000, 1.000]
        ],
        ll: -23.78,
    },
]

function EMAnimator() {
    const [iterIdx, setIterIdx] = useState(0)
    const [playing, setPlaying] = useState(false)
    const [showEStep, setShowEStep] = useState(true)
    const timerRef = useRef(null)

    const advance = useCallback(() => {
        setIterIdx(prev => {
            if (prev >= EM_ITERATIONS.length - 1) { setPlaying(false); return prev }
            return prev + 1
        })
    }, [])

    useEffect(() => {
        if (playing) {
            timerRef.current = setInterval(advance, 2500)
        }
        return () => clearInterval(timerRef.current)
    }, [playing, advance])

    const iter = EM_ITERATIONS[iterIdx]
    const prevLL = iterIdx > 0 ? EM_ITERATIONS[iterIdx - 1].ll : null
    const deltaLL = prevLL !== null ? (iter.ll - prevLL).toFixed(3) : '—'

    return (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)', background: 'var(--bg-panel)' }}>
            {/* header with controls */}
            <div className="px-4 py-3 flex items-center justify-between flex-wrap gap-2"
                style={{ background: 'rgba(6,182,212,0.06)', borderBottom: '1px solid var(--border)' }}>
                <div className="text-[12px] font-bold" style={{ color: '#06b6d4' }}>
                    🔄 Animasi EM — {iter.label}
                </div>
                <div className="flex items-center gap-1.5">
                    <button onClick={() => { setPlaying(false); setIterIdx(i => Math.max(0, i - 1)) }}
                        className="p-1.5 rounded hover:bg-white/5" style={{ color: 'var(--text-muted)' }}><SkipBack size={13} /></button>
                    <button onClick={() => playing ? setPlaying(false) : (() => { if (iterIdx >= EM_ITERATIONS.length - 1) setIterIdx(0); setPlaying(true) })()}
                        className="p-2 rounded-lg" style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4', border: '1px solid rgba(6,182,212,0.3)' }}>
                        {playing ? <Pause size={13} /> : <Play size={13} />}
                    </button>
                    <button onClick={() => { setPlaying(false); setIterIdx(i => Math.min(EM_ITERATIONS.length - 1, i + 1)) }}
                        className="p-1.5 rounded hover:bg-white/5" style={{ color: 'var(--text-muted)' }}><SkipForward size={13} /></button>
                    <button onClick={() => { setPlaying(false); setIterIdx(0) }}
                        className="p-1.5 rounded hover:bg-white/5" style={{ color: 'var(--text-muted)' }}><RotateCcw size={13} /></button>
                    <span className="text-[10px] font-mono ml-1" style={{ color: 'var(--text-muted)' }}>
                        {iterIdx + 1}/{EM_ITERATIONS.length}
                    </span>
                </div>
            </div>

            {/* parameter display */}
            <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="text-[10px] font-bold mb-2" style={{ color: 'var(--text-muted)' }}>PARAMETER SAAT INI (M-STEP OUTPUT)</div>
                <div className="grid grid-cols-2 gap-3">
                    {/* Cluster Pagi */}
                    <div className="rounded-lg p-3" style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)' }}>
                        <div className="text-[11px] font-bold mb-2" style={{ color: '#3b82f6' }}>Klaster 1: Pagi</div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>μ₁</div>
                                <motion.div key={`mu1-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#3b82f6' }}>{iter.params.mu1.toFixed(2)}</motion.div>
                            </div>
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>σ₁</div>
                                <motion.div key={`s1-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#3b82f6' }}>{iter.params.sigma1.toFixed(2)}</motion.div>
                            </div>
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>π₁</div>
                                <motion.div key={`p1-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#3b82f6' }}>{iter.params.pi1.toFixed(3)}</motion.div>
                            </div>
                        </div>
                    </div>
                    {/* Cluster Sore */}
                    <div className="rounded-lg p-3" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <div className="text-[11px] font-bold mb-2" style={{ color: '#f59e0b' }}>Klaster 2: Sore</div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>μ₂</div>
                                <motion.div key={`mu2-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#f59e0b' }}>{iter.params.mu2.toFixed(2)}</motion.div>
                            </div>
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>σ₂</div>
                                <motion.div key={`s2-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#f59e0b' }}>{iter.params.sigma2.toFixed(2)}</motion.div>
                            </div>
                            <div>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>π₂</div>
                                <motion.div key={`p2-${iterIdx}`} initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                                    className="text-sm font-bold font-mono" style={{ color: '#f59e0b' }}>{iter.params.pi2.toFixed(3)}</motion.div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* E-step: responsibilities */}
            <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-2">
                    <div className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>E-STEP: RESPONSIBILITY (τ)</div>
                    <button onClick={() => setShowEStep(s => !s)}
                        className="text-[10px] px-2 py-0.5 rounded" style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                        {showEStep ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                </div>
                <AnimatePresence>
                    {showEStep && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }} className="overflow-hidden space-y-1.5">
                            {PASSENGERS.map((p, pi) => {
                                const [t1, t2] = iter.responsibilities[pi]
                                return (
                                    <div key={p.id} className="flex items-center gap-3 rounded p-2"
                                        style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                        <span className="text-[11px] font-mono w-32 shrink-0" style={{ color: 'var(--text-primary)' }}>{p.label}</span>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <span className="text-[9px] w-8" style={{ color: '#3b82f6' }}>τ₁</span>
                                                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                                    <motion.div className="h-full rounded-full" style={{ background: '#3b82f6' }}
                                                        animate={{ width: `${t1 * 100}%` }} transition={{ duration: 0.5 }} />
                                                </div>
                                                <motion.span key={`t1-${iterIdx}-${pi}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                                    className="text-[10px] font-mono w-12 text-right" style={{ color: '#3b82f6' }}>{t1.toFixed(3)}</motion.span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[9px] w-8" style={{ color: '#f59e0b' }}>τ₂</span>
                                                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                                                    <motion.div className="h-full rounded-full" style={{ background: '#f59e0b' }}
                                                        animate={{ width: `${t2 * 100}%` }} transition={{ duration: 0.5 }} />
                                                </div>
                                                <motion.span key={`t2-${iterIdx}-${pi}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                                    className="text-[10px] font-mono w-12 text-right" style={{ color: '#f59e0b' }}>{t2.toFixed(3)}</motion.span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Log-likelihood */}
            <div className="px-4 py-3">
                <div className="flex items-center gap-4 justify-between">
                    <div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Log-Likelihood</div>
                        <motion.div key={`ll-${iterIdx}`} initial={{ scale: 1.2 }} animate={{ scale: 1 }}
                            className="text-lg font-bold font-mono" style={{ color: '#06b6d4' }}>{iter.ll.toFixed(2)}</motion.div>
                    </div>
                    <div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>ΔLL</div>
                        <div className="text-sm font-bold font-mono" style={{ color: deltaLL === '—' ? 'var(--text-muted)' : '#10b981' }}>{deltaLL}</div>
                    </div>
                    <div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Status</div>
                        <div className="text-[11px] font-bold" style={{ color: iterIdx === EM_ITERATIONS.length - 1 ? '#10b981' : '#f59e0b' }}>
                            {iterIdx === EM_ITERATIONS.length - 1 ? '✓ KONVERGEN' : '⟳ Iterating...'}
                        </div>
                    </div>
                </div>
                {/* LL progress bar */}
                <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                    <motion.div className="h-full rounded-full" style={{ background: '#06b6d4' }}
                        animate={{ width: `${((iter.ll - (-26)) / ((-23.5) - (-26))) * 100}%` }}
                        transition={{ duration: 0.5 }} />
                </div>
                <div className="flex justify-between text-[9px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    <span>−26.0</span><span>−23.5 (optimal)</span>
                </div>
            </div>
        </div>
    )
}

export default function Step05EM() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={Cpu} iconColor="#06b6d4"
                    subtitle="LANGKAH 5 DARI 11"
                    title="Algoritma Expectation-Maximization (EM)" />
                <P>
                    GMM tidak bisa langsung menghitung parameter optimal karena kita tidak tahu klaster mana yang
                    menghasilkan tiap data point (variabel tersembunyi). Solusinya: algoritma EM yang bergantian
                    antara E-Step dan M-Step sampai konvergen. Halaman ini menyajikan
                    <strong style={{ color: 'var(--text-primary)' }}> animasi interaktif penuh</strong> dari proses EM.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#06b6d4">E-Step</Tag>
                    <Tag color="#f59e0b">M-Step</Tag>
                    <Tag color="#10b981">Konvergensi</Tag>
                    <Tag color="#3b82f6">Interaktif</Tag>
                </div>
            </Panel>

            {/* ── Overview ── */}
            <Panel>
                <H3>Gambaran Besar Algoritma EM</H3>
                <P>
                    EM memiliki dua langkah yang diulang bergantian hingga konvergen:
                </P>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div className="rounded-lg p-4" style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)' }}>
                        <div className="text-xs font-bold mb-2" style={{ color: '#3b82f6' }}>E-Step (Expectation)</div>
                        <P>
                            Dengan parameter saat ini (μ, Σ, π), hitung <strong style={{ color: '#3b82f6' }}>responsibility τᵢₙ</strong>:
                            seberapa "bertanggung jawab" klaster i untuk menjelaskan data point n. Ini adalah
                            probabilitas posterior P(klaster=i | data=xₙ).
                        </P>
                    </div>
                    <div className="rounded-lg p-4" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <div className="text-xs font-bold mb-2" style={{ color: '#f59e0b' }}>M-Step (Maximization)</div>
                        <P>
                            Dengan responsibility terbaru, <strong style={{ color: '#f59e0b' }}>perbarui semua parameter</strong> (μ, Σ, π)
                            untuk memaksimalkan log-likelihood. Pembaruan menggunakan versi "weighted" dari estimasi standar.
                        </P>
                    </div>
                </div>
                <Note type="info">
                    Setiap iterasi dijamin meningkatkan (atau mempertahankan) log-likelihood. Proses berhenti ketika
                    perubahan ΔLL sangat kecil (threshold ~10⁻⁶). Ini menjamin konvergensi ke local optimum.
                </Note>
            </Panel>

            {/* ── Initialization ── */}
            <Panel>
                <H3>Inisialisasi Awal</H3>
                <P>
                    Sebelum EM dimulai, parameter diberi nilai awal. Kualitas inisialisasi
                    mempengaruhi kecepatan konvergensi dan kualitas hasil:
                </P>
                <div className="space-y-2 mt-2">
                    {[
                        { p: 'μᵢ (centroid)', m: 'Biasanya dari hasil K-Means. K-Means dijalankan dulu sebagai "pemanasan", lalu centroid-nya dijadikan starting point untuk mean GMM.', c: '#3b82f6' },
                        { p: 'πᵢ (mixing weight)', m: 'Diinisialisasi sama rata: πᵢ = 1/K. Untuk K=5, semua πᵢ = 0.2. EM akan memperbarui seiring iterasi.', c: '#f59e0b' },
                        { p: 'Σᵢ (kovarian)', m: 'Diinisialisasi dengan matriks identitas (I₆) atau kovarian empiris data di klaster K-Means. Bentuk awal = bulat, EM akan membentuk ulang jadi elips.', c: '#8b5cf6' },
                    ].map(r => (
                        <div key={r.p} className="flex gap-3 rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <code className="text-[12px] font-bold shrink-0 w-20" style={{ color: r.c }}>{r.p}</code>
                            <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>{r.m}</div>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ── E-Step formula ── */}
            <Panel>
                <H3>E-Step: Rumus Responsibility τᵢₙ</H3>
                <Formula caption="τᵢₙ = probabilitas posterior bahwa penumpang n berasal dari klaster i, berdasarkan parameter saat ini">
                    {'τᵢₙ = P(klaster=i | xₙ, θ)\n\n'}
                    {'     πᵢ · N(xₙ | μᵢ, Σᵢ)\n'}
                    {'   = ──────────────────────\n'}
                    {'     Σⱼ πⱼ · N(xₙ | μⱼ, Σⱼ)'}
                </Formula>
                <P>
                    N(xₙ | μᵢ, Σᵢ) adalah skor Gaussian—seberapa "dekat" data point xₙ
                    ke centroid μᵢ menurut distribusi Gaussian dengan kovarian Σᵢ. Pembilang = bobot klaster × skor Gaussian.
                    Penyebut = normalisasi agar semua τ berjumlah 1.
                </P>

                <H4>Contoh E-Step Sederhana (K=2, 1 dimensi)</H4>
                <StepByStepCalc
                    title="E-Step untuk Penumpang A (jam = 6.5)"
                    color="#3b82f6"
                    steps={[
                        {
                            label: 'Parameter saat ini: π₁=0.5, μ₁=7.0, σ₁=1.0 (Pagi); π₂=0.5, μ₂=18.0, σ₂=1.0 (Sore)',
                            detail: 'Inisialisasi awal dari K-Means.',
                        },
                        {
                            label: 'Hitung N(6.5 | μ₁=7.0, σ₁=1.0) — skor Gaussian klaster Pagi',
                            formula: 'N = (1/√(2π·1)) · exp(-½·((6.5−7.0)/1.0)²) = 0.3521 · exp(-0.125) = 0.352',
                            result: 'N₁ = 0.352',
                        },
                        {
                            label: 'Hitung N(6.5 | μ₂=18.0, σ₂=1.0) — skor Gaussian klaster Sore',
                            formula: 'N = (1/√(2π)) · exp(-½·((6.5−18.0)/1.0)²) = 0.3521 · exp(-66.125) ≈ 0.000',
                            detail: 'Jarak ke centroid sore sangat jauh, skor Gaussian mendekati nol.',
                            result: 'N₂ ≈ 0.000',
                        },
                        {
                            label: 'Hitung τ₁ₐ (responsibility klaster Pagi untuk Penumpang A)',
                            formula: 'τ₁ₐ = (0.5 × 0.352) / (0.5×0.352 + 0.5×0.000) = 0.176 / 0.176 = 0.999',
                            result: 'τ₁ₐ = 0.999 → Penumpang A 99.9% milik klaster Pagi',
                        },
                        {
                            label: 'Hitung τ₂ₐ (responsibility klaster Sore)',
                            formula: 'τ₂ₐ = 1 − τ₁ₐ = 1 − 0.999 = 0.001',
                            result: 'τ₂ₐ = 0.001 → Hanya 0.1% probabilitas masuk klaster Sore',
                        },
                    ]}
                />
            </Panel>

            {/* ── M-Step formula ── */}
            <Panel>
                <H3>M-Step: Rumus Pembaruan Parameter</H3>
                <P>
                    Dengan responsibility terbaru dari E-Step, semua parameter diperbarui menggunakan
                    versi "weighted" dari estimasi statistik standar:
                </P>
                <Formula caption="Rumus pembaruan M-Step — tiap parameter diperbarui berdasarkan kontribusi tertimbang data ke tiap klaster">
                    {'Nᵢ  = Σₙ τᵢₙ                              ← jumlah efektif member di klaster i\n\n'}
                    {'πᵢ  = Nᵢ / N                               ← perbarui mixing weight\n\n'}
                    {'μᵢ  = (1/Nᵢ) · Σₙ τᵢₙ · xₙ                ← perbarui centroid (weighted mean)\n\n'}
                    {'Σᵢ  = (1/Nᵢ) · Σₙ τᵢₙ · (xₙ−μᵢ)(xₙ−μᵢ)ᵀ  ← perbarui kovarian'}
                </Formula>

                <H4>Contoh M-Step: Update Centroid Klaster Pagi</H4>
                <StepByStepCalc
                    title="M-Step — Perbarui μ₁ (centroid Pagi)"
                    color="#f59e0b"
                    steps={[
                        {
                            label: 'Responsibility dari E-Step: τ₁ = [0.999, 0.998, 0.982, 0.001, 0.000]',
                            detail: 'Penumpang A, B, C memiliki τ₁ tinggi; D, E memiliki τ₁ ≈ 0.',
                        },
                        {
                            label: 'Hitung N₁ (jumlah efektif klaster Pagi)',
                            formula: 'N₁ = 0.999 + 0.998 + 0.982 + 0.001 + 0.000 = 2.980',
                            result: 'N₁ = 2.980 (≈ 3 penumpang efektif)',
                        },
                        {
                            label: 'Hitung weighted sum of data',
                            formula: 'Σ τ₁ₙ · xₙ = 0.999×6.5 + 0.998×7.0 + 0.982×8.0 + 0.001×17.5 + 0.000×18.0\n          = 6.494 + 6.986 + 7.856 + 0.018 + 0.000 = 21.354',
                            result: 'Numerator = 21.354',
                        },
                        {
                            label: 'Centroid baru klaster Pagi',
                            formula: 'μ₁_baru = 21.354 / 2.980 = 7.166 ≈ 7.17',
                            result: 'μ₁ = 7.17 (naik sedikit dari 7.00)',
                            detail: 'Lebih akurat karena sudah memperhitungkan kontribusi data real!',
                        },
                        {
                            label: 'Update π₁ (mixing weight)',
                            formula: 'π₁ = N₁ / N_total = 2.980 / 5 = 0.596',
                            result: 'π₁ = 0.596 (naik dari 0.5 — klaster pagi lebih besar)',
                        },
                    ]}
                />
            </Panel>

            {/* ═════ MAIN INTERACTIVE EM ═════ */}
            <Panel>
                <H3>🔄 Animasi EM Lengkap — Interaktif</H3>
                <P>
                    Tekan <strong style={{ color: '#06b6d4' }}>Play ▶</strong> untuk melihat EM berjalan
                    dari inisialisasi hingga konvergensi. Perhatikan bagaimana:
                </P>
                <ul className="list-disc list-inside text-[12px] space-y-1 mt-1 ml-2" style={{ color: 'var(--text-muted)' }}>
                    <li>Parameter (μ, σ, π) berubah setiap iterasi</li>
                    <li>Responsibility τ semakin "tajam" (mendekati 0 atau 1)</li>
                    <li>Log-likelihood selalu naik, lalu konvergen (ΔLL → 0)</li>
                </ul>
                <div className="mt-3">
                    <EMAnimator />
                </div>
            </Panel>

            {/* ── Convergence table ── */}
            <Panel>
                <H3>Tabel Konvergensi Lengkap</H3>
                <DataTable
                    headers={['Iterasi', 'μ₁ (Pagi)', 'σ₁', 'π₁', 'μ₂ (Sore)', 'σ₂', 'π₂', 'Log-Lik', 'ΔLL']}
                    rows={[
                        ['Init', '7.00', '1.00', '0.500', '18.00', '1.00', '0.500', '−25.40', '—'],
                        ['Iter 1', '7.17', '0.62', '0.596', '17.75', '0.25', '0.404', '−24.12', '1.28'],
                        ['Iter 2', '7.23', '0.58', '0.597', '17.75', '0.18', '0.403', '−23.87', '0.25'],
                        ['Iter 3', '7.25', '0.57', '0.599', '17.75', '0.18', '0.401', '−23.80', '0.07'],
                        ['Iter 4 ✓', '7.25', '0.57', '0.599', '17.75', '0.18', '0.401', '−23.78', '0.02'],
                    ]}
                    highlight={4}
                />
                <Note type="tip">
                    Dalam data TransJakarta sesungguhnya (8.592 penumpang, 6 fitur, K=5), EM konvergen
                    setelah puluhan hingga ratusan iterasi. Setiap iterasi memperbarui 5 × (6 + 21 + 1) = <strong>140 parameter</strong> sekaligus.
                </Note>
            </Panel>

            {/* ── Why EM works ── */}
            <Panel>
                <H3>Mengapa EM Pasti Konvergen?</H3>
                <P>
                    Secara matematis, setiap iterasi EM dijamin:
                </P>
                <Formula>
                    {'log L(θ^(t+1)) ≥ log L(θ^(t))\n\n'}
                    {'Bukti: M-step memaksimalkan Expected Complete-Data Log-Likelihood (ECLL)\n'}
                    {'yang merupakan lower bound dari log L(θ). Karena lower bound selalu naik,\n'}
                    {'log L(θ) juga selalu naik. Karena log L terbatas di atas, barisan\n'}
                    {'pasti konvergen.'}
                </Formula>
                <P>
                    Catatan: EM konvergen ke <em>local optimum</em>, tidak dijamin global optimum.
                    Oleh karena itu, dalam prakteknya EM dijalankan beberapa kali dengan inisialisasi
                    berbeda (random restarts), dan hasil terbaik yang dipilih.
                </P>

                <HighlightBox color="#10b981" icon="✓" title="Dalam Penelitian Ini">
                    Library mclust (R) secara otomatis melakukan multiple random restarts dan
                    memilih hasil dengan log-likelihood tertinggi. Jadi kita mendapat estimasi
                    parameter yang robust meskipun EM hanya konvergen ke local optimum.
                </HighlightBox>
            </Panel>
        </PageWrapper>
    )
}
