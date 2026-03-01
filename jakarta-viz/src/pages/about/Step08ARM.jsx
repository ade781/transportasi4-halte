import { useState } from 'react'
import { motion } from 'framer-motion'
import { Network } from 'lucide-react'
import {
    PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag,
    Code, Formula, DataTable, MetricCard, HighlightBox, CompareColumns,
} from './shared'

/* ──────────────── Simple Tree Node Visual ──────────────── */
function FPTreeNode({ label, count, children = [], color = '#4a9eff', depth = 0 }) {
    return (
        <div style={{ paddingLeft: depth * 20 }}>
            <div className="flex items-center gap-2 py-1">
                {depth > 0 && <span className="text-[10px] font-mono" style={{ color: 'var(--border)' }}>{'└─'}</span>}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                    style={{ background: `${color}20`, border: `1px solid ${color}60`, color }}>
                    {label} : {count}
                </span>
            </div>
            {children.map((c, i) => <FPTreeNode key={i} {...c} depth={depth + 1} color={c.color || color} />)}
        </div>
    )
}

/* ──────────────── ARM Step Explainer ──────────────── */
function ARMSteps() {
    const steps = [
        {
            no: 1, color: '#06b6d4', title: 'Susun Market Basket',
            desc: 'Untuk setiap pengguna (payCardID), kumpulkan semua koridor unik yang pernah digunakan (tapIn ∪ tapOut). Ini membentuk "keranjang belanja" digital.',
            example: 'User A → {Blok M - Kota, Kalideres - Bundaran HI, Jelambar - Juanda}',
        },
        {
            no: 2, color: '#8b5cf6', title: 'Hitung Frekuensi Item',
            desc: 'Hitung berapa banyak basket yang mengandung tiap item (koridor). Hanya item yang melewati min_support yang akan diproses selanjutnya.',
            example: '"Kalideres - Bundaran HI" muncul di 4.2% basket → melewati min_sup=0.01',
        },
        {
            no: 3, color: '#10b981', title: 'Bangun FP-Tree',
            desc: 'Susun item dengan frekuensi descending lalu bangun pohon prefix FP-Tree. Setiap path mewakili transaksi; item sharing prefix dikompresi dalam node yang sama.',
            example: 'Root → Koridor-A:50 → Koridor-B:30 → Koridor-C:10',
        },
        {
            no: 4, color: '#f59e0b', title: 'Mine Frequent Patterns',
            desc: 'Untuk setiap item, bangun Conditional Pattern Base dan Conditional FP-Tree secara rekursif. Hasilkan semua frequent itemsets yang memenuhi min_support.',
            example: '{Ciputat-CSW, Ciputat-Kampung Rambutan}: support=0.0109',
        },
        {
            no: 5, color: '#ef4444', title: 'Generate Association Rules',
            desc: 'Dari frequent itemsets, buat semua kemungkinan aturan A→B. Filter dengan min_confidence=0.5 dan lift>1.',
            example: '{Ciputat-CSW} → {Ciputat-Kampung Rambutan}: conf=56.96%, lift=23.68',
        },
    ]

    return (
        <div className="space-y-2">
            {steps.map(s => (
                <motion.div key={s.no}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: s.no * 0.07 }}
                    className="rounded-xl p-3 flex gap-3"
                    style={{ background: 'var(--bg-base)', border: `1px solid ${s.color}40` }}>
                    <span className="text-xl font-bold font-mono shrink-0 w-8 text-center mt-0.5"
                        style={{ color: s.color }}>
                        {s.no}
                    </span>
                    <div className="flex-1">
                        <div className="text-[12px] font-semibold mb-1" style={{ color: s.color }}>{s.title}</div>
                        <p className="text-[10px] leading-relaxed mb-1.5" style={{ color: 'var(--text-muted)' }}>{s.desc}</p>
                        <div className="text-[10px] font-mono px-2 py-1 rounded"
                            style={{ background: `${s.color}10`, color: 'var(--text-primary)', border: `1px solid ${s.color}20` }}>
                            📍 {s.example}
                        </div>
                    </div>
                </motion.div>
            ))}
        </div>
    )
}

/* ──────────────── Results by Cluster ──────────────── */
const CLUSTER_RESULTS = [
    {
        cluster: 1, label: 'Commuter Pagi Dini', icon: '🌅', color: '#6366f1',
        rules: 4, top_lift: 37.75,
        top_rule: '{Bintaro - Fatmawati} → {BSD Serpong - Fatmawati}',
        conf: 60.0, interp: 'Pola transfer pagi dini dari BSD/Bintaro via Fatmawati. Koridor ini merupakan rute feeder trunk dari Tangerang Selatan yang beroperasi sejak pukul 04.00. Lift 37.75× mengonfirmasi pola transit yang sangat terstruktur — bukan kebetulan.',
    },
    {
        cluster: 2, label: 'Commuter Sore', icon: '🌆', color: '#f59e0b',
        rules: 2, top_lift: 25.51,
        top_rule: '{PGC 1 - Ancol} → {Matraman Baru - Ancol}',
        conf: 80.6, interp: 'Cluster terbesar (36.26% populasi). Confidence 80.6% artinya 8 dari 10 pengguna yang naik PGC1-Ancol dalam perjalanan their day juga menggunakan Matraman Baru-Ancol — jelas pola commute dua arah yang sangat konsisten.',
    },
    {
        cluster: 3, label: 'Commuter Pagi', icon: '☀️', color: '#10b981',
        rules: 1, top_lift: 25.57,
        top_rule: '{Tanjung Priok - PGC 2} ↔ {PGC 2 - Tanjung Priok}',
        conf: 60.9, interp: 'Aturan bolak-balik (bidirectional rule) — koridor yang sama digunakan dalam dua arah. Mengonfirmasi rute commuter pagi dari Jakarta Utara (Tanjung Priok) ke pusat kota menggunakan koridor PGC2.',
    },
    {
        cluster: 4, label: 'Penumpang Kasual', icon: '🎯', color: '#ef4444',
        rules: 2, top_lift: 23.68,
        top_rule: '{Ciputat - CSW} → {Ciputat - Kampung Rambutan}',
        conf: 57.0, interp: 'Pola perjalanan kasual di area Ciputat. CSW (Ciputat Sport dan Wisata) dan Kampung Rambutan adalah dua hub transit di selatan Jakarta — keduanya sering digunakan bersamaan oleh penumpang sporadis area Tangerang Selatan.',
    },
    {
        cluster: 5, label: 'Penumpang Intensif', icon: '⚡', color: '#8b5cf6',
        rules: 20, top_lift: 27.93,
        top_rule: '{Cilincing - Rorotan, Matraman Baru - Ancol} → {Blok M - Universitas Indonesia}',
        conf: 78.0, interp: '20 rule terkuat (top-20 by lift dari 148 kandidat, min lift 16.84×) — cluster paling kaya pola karena pengguna intensif menavigasi banyak koridor per hari. Multi-antecedent rules (A & B → C) muncul karena rutinitas multi-koridor harian yang sangat konsisten, rata-rata confidence 78%.',
    },
]

export default function Step08ARM() {
    const [activeCluster, setActiveCluster] = useState(0)
    const sel = CLUSTER_RESULTS[activeCluster]

    return (
        <PageWrapper>
            <CardHeader icon={Network} color="#8b5cf6" title="8. FP-Growth Association Rule Mining" />

            <Panel>
                <H3>Apa itu Association Rule Mining?</H3>
                <P>
                    Association Rule Mining (ARM) mengekstraksi pola keterkaitan antar item dari kumpulan transaksi.
                    Dalam konteks penelitian ini, ARM digunakan untuk menemukan pasangan atau kelompok koridor TransJakarta
                    yang sering digunakan bersamaan oleh penumpang dalam cluster yang sama.
                </P>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                    <HighlightBox color="#3b82f6" title="Mengapa FP-Growth?">
                        FP-Growth lebih efisien dari Apriori — membangun FP-Tree sekali,
                        lalu mine patterns tanpa generasi kandidat berulang. Ideal untuk
                        216 koridor unik dengan banyak transaksi sparse.
                    </HighlightBox>
                    <HighlightBox color="#10b981" title="Market Basket">
                        Satu "basket" = semua koridor yang digunakan satu pengguna
                        (payCardID) dalam clusternya. Item = corridorName ∪ tapOut_corridorName.
                    </HighlightBox>
                    <HighlightBox color="#f59e0b" title="Parameter">
                        min_support = 0.01 (1%), min_confidence = 0.5 (50%), lift &gt; 1.
                        Setiap cluster dianalisis secara independen.
                    </HighlightBox>
                </div>
            </Panel>

            <Panel>
                <H3>Alur Algoritma FP-Growth</H3>
                <ARMSteps />
            </Panel>

            <Panel>
                <H3>Rumus Metrik Utama</H3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <H4>Support</H4>
                        <Formula caption="Prevalensi sepasang item dalam seluruh basket">
                            {`Support(A → B) =
  |basket(A ∪ B)|
  ──────────────
   |total basket|`}
                        </Formula>
                        <P>Mengukur seberapa sering kedua koridor muncul bersamaan. Support rendah berarti pola langka.</P>
                    </div>
                    <div>
                        <H4>Confidence</H4>
                        <Formula caption="Probabilitas bersyarat P(B|A)">
                            {`Confidence(A → B) =
  Support(A ∪ B)
  ─────────────
    Support(A)`}
                        </Formula>
                        <P>Seberapa sering B muncul saat A ada. Confidence = 0.8 artinya 80% pengguna A juga pakai B.</P>
                    </div>
                    <div>
                        <H4>Lift</H4>
                        <Formula caption="Kekuatan asosiasi relatif terhadap random">
                            {`Lift(A → B) =
  Confidence(A→B)
  ───────────────
    Support(B)`}
                        </Formula>
                        <P>Lift &gt; 1: asosiasi positif. Lift = 10 artinya 10× lebih kuat dari kebetulan.</P>
                    </div>
                </div>
            </Panel>

            <Panel>
                <H3>Hasil ARM per Cluster GMM</H3>
                <P>Klik cluster untuk melihat detail aturan dan interpretasinya:</P>

                {/* Cluster selector */}
                <div className="grid grid-cols-5 gap-2 mt-3 mb-4">
                    {CLUSTER_RESULTS.map((c, i) => (
                        <button key={i} onClick={() => setActiveCluster(i)}
                            className="rounded-lg p-2 text-left transition-all"
                            style={{
                                background: activeCluster === i ? `${c.color}18` : 'var(--bg-base)',
                                border: `1px solid ${activeCluster === i ? c.color : 'var(--border)'}`,
                                transform: activeCluster === i ? 'translateY(-1px)' : 'none',
                            }}>
                            <div className="text-base">{c.icon}</div>
                            <div className="text-[9px] font-semibold mt-1 leading-tight"
                                style={{ color: activeCluster === i ? c.color : 'var(--text-muted)' }}>
                                {c.label}
                            </div>
                            <div className="flex justify-between mt-1 text-[9px]">
                                <span style={{ color: 'var(--text-muted)' }}>Rules</span>
                                <span className="font-mono font-bold" style={{ color: c.color }}>{c.rules}</span>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Selected cluster detail */}
                <motion.div key={activeCluster}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl p-4 space-y-3"
                    style={{ background: 'var(--bg-base)', border: `1px solid ${sel.color}40` }}>
                    <div className="flex items-center gap-2">
                        <span className="text-xl">{sel.icon}</span>
                        <span className="text-sm font-bold" style={{ color: sel.color }}>
                            Cluster {sel.cluster}: {sel.label}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: `${sel.color}20`, color: sel.color }}>
                            {sel.rules} aturan valid
                        </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            ['Rules Valid', sel.rules, sel.color],
                            ['Top Lift', sel.top_lift.toFixed(2) + '×', sel.color],
                            ['Confidence', sel.conf + '%', sel.color],
                        ].map(([k, v, c]) => (
                            <div key={k} className="rounded-lg p-2 text-center"
                                style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
                                <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{k}</div>
                                <div className="text-base font-bold font-mono" style={{ color: c }}>{v}</div>
                            </div>
                        ))}
                    </div>

                    <div>
                        <div className="text-[10px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            ATURAN TERKUAT:
                        </div>
                        <div className="text-[12px] font-mono font-bold px-3 py-2 rounded-lg"
                            style={{ background: `${sel.color}12`, color: sel.color, border: `1px solid ${sel.color}30` }}>
                            {sel.top_rule}
                        </div>
                    </div>

                    <div>
                        <div className="text-[10px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                            INTERPRETASI:
                        </div>
                        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                            {sel.interp}
                        </p>
                    </div>
                </motion.div>
            </Panel>

            <Panel>
                <H3>Perbandingan Antar Cluster</H3>
                <DataTable
                    headers={['Cluster', 'Label', 'Transaksi', 'Pengguna Unik', 'Rules Valid', 'Top Lift', 'Avg Conf', 'Top Rule']}
                    rows={[
                        ['1 🌅', 'Commuter Pagi Dini', '24,308', '1,391', '4', '37.75×', '61%', '{Bintaro-Fatmawati} → {BSD Serpong-Fatmawati}'],
                        ['2 🌆', 'Commuter Sore', '60,963', '3,665', '2', '25.51×', '67%', '{PGC 1-Ancol} → {Matraman Baru-Ancol}'],
                        ['3 ☀️', 'Commuter Pagi', '42,460', '2,259', '1', '25.57×', '61%', '{Tanjung Priok-PGC 2} ↔ {PGC 2-Tanjung Priok}'],
                        ['4 🎯', 'Penumpang Kasual', '24,119', '4,909', '2', '23.68×', '59%', '{Ciputat-CSW} → {Ciputat-Kampung Rambutan}'],
                        ['5 ⚡', 'Penumpang Intensif', '16,282', '402', '20', '27.93×', '78%', '{Cilincing-Rorotan, Matraman-Ancol} → {Blok M-UI}'],
                    ]}
                />
                <Note>
                    Cluster 5 (Penumpang Intensif) berpotensi menghasilkan 148 kandidat aturan karena pengguna intensif
                    memiliki rata-rata 8.14 koridor per basket — sehingga banyak kombinasi yang melewati threshold.
                    Untuk menjaga kualitas, hanya <strong>top-20 rule berdasarkan lift tertinggi</strong> yang dilaporkan
                    (min lift 16.84×, avg confidence 78%). Cluster 1–4 cenderung single-item basket (avg ~1–4 koridor/user),
                    sehingga aturan lebih sedikit namun lift sangat tinggi (pola spesifik dan terpercaya).
                </Note>
            </Panel>

            <Panel>
                <H3>Implikasi untuk Manajemen TransJakarta</H3>
                <div className="space-y-2">
                    {[
                        {
                            color: '#6366f1', title: 'Cluster 1 — Commuter Pagi Dini',
                            items: [
                                'Pastikan armada koridor BSD Serpong - Fatmawati dan Bintaro - Fatmawati sinkron pada jam 04.00–06.00',
                                'Kedua koridor adalah feeder trunk — keterlambatan satu akan mengimbas yang lain',
                            ],
                        },
                        {
                            color: '#f59e0b', title: 'Cluster 2 — Commuter Sore',
                            items: [
                                'Perkuat armada PGC 1 - Ancol dan Matraman Baru - Ancol pada jam 15.00–19.00',
                                '80.6% confidence = pola sangat terprediksi; keterlambatan berantai sangat merugikan penumpang',
                            ],
                        },
                        {
                            color: '#10b981', title: 'Cluster 3 — Commuter Pagi',
                            items: [
                                'Rute PGC 2 - Tanjung Priok adalah koridor dua-arah yang digunakan pagi dan sore',
                                'Kapasitas armada harus memadai di kedua arah secara bersamaan',
                            ],
                        },
                        {
                            color: '#ef4444', title: 'Cluster 4 — Penumpang Kasual',
                            items: [
                                'Konektivitas Ciputat - CSW dan Ciputat - Kampung Rambutan perlu dijaga agar penumpang kasual tidak berpindah ke moda lain',
                                'Potensi bundling tiket atau promosi rute terintegrasi di area Tangerang Selatan',
                            ],
                        },
                        {
                            color: '#8b5cf6', title: 'Cluster 5 — Penumpang Intensif',
                            items: [
                                'Pengguna loyal dengan 20 pola rutinitas terkuat (lift ≥ 16.84×) — gangguan satu koridor berdampak domino ke koridor lain',
                                'Gunakan aturan multi-koridor sebagai dasar optimasi jadwal real-time untuk power users',
                            ],
                        },
                    ].map(c => (
                        <div key={c.title} className="rounded-lg p-3 flex gap-3"
                            style={{ background: 'var(--bg-base)', border: `1px solid ${c.color}30` }}>
                            <span className="mt-0.5 shrink-0 w-2 h-2 rounded-full" style={{ background: c.color, marginTop: 6 }} />
                            <div>
                                <div className="text-[11px] font-semibold mb-1" style={{ color: c.color }}>{c.title}</div>
                                <ul className="space-y-0.5">
                                    {c.items.map((item, i) => (
                                        <li key={i} className="text-[10px] leading-relaxed flex gap-1.5"
                                            style={{ color: 'var(--text-muted)' }}>
                                            <span style={{ color: c.color }}>·</span> {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </Panel>
        </PageWrapper>
    )
}
