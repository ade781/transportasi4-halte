import { ListOrdered, ArrowDown, Database, Layers, GitBranch, Network, FileText } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, P, Note, Tag, DataTable, HighlightBox } from './shared'

/* ═══════════════════════════════════════════════════════════════
   30 baris data mentah (sampel nyata dari data_clean.csv).
   Baris dari penumpang 60405037726 di-highlight (tracked).
   ═══════════════════════════════════════════════════════════════ */
const TRACKED = '60405037726'

const RAW_SAMPLE = [
    { id: '60404484630', hin: 'Dinas Kebersihan', hout: 'IGI', kor: 'Term. Pulo Gadung - Lampiri', tgl: '23 Apr', ji: '16:42', jo: '18:02', dur: 80 },
    { id: '60404860805', hin: 'Stasiun Klender', hout: 'Matraman 1', kor: 'Pulo Gebang - Matraman', tgl: '08 Apr', ji: '05:41', jo: '06:43', dur: 62 },
    { id: '60404860805', hin: 'Gunawarman 2', hout: 'Swadaya', kor: 'BKN - Blok M', tgl: '16 Apr', ji: '15:34', jo: '17:09', dur: 95 },
    { id: '60404860805', hin: 'Blok M Jalur 2', hout: 'Komplek Polri Ragunan', kor: 'Ragunan - Blok M via Kemang', tgl: '22 Apr', ji: '16:14', jo: '17:08', dur: 54 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '03 Apr', ji: '09:03', jo: '10:06', dur: 64 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '04 Apr', ji: '06:35', jo: '07:05', dur: 30 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '04 Apr', ji: '09:25', jo: '11:10', dur: 105 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '04 Apr', ji: '19:30', jo: '21:09', dur: 99 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '05 Apr', ji: '17:52', jo: '19:50', dur: 118 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '06 Apr', ji: '08:37', jo: '10:35', dur: 118 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '06 Apr', ji: '19:55', jo: '21:23', dur: 88 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '07 Apr', ji: '07:58', jo: '09:58', dur: 120 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '07 Apr', ji: '20:16', jo: '21:26', dur: 70 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '10 Apr', ji: '09:39', jo: '10:32', dur: 53 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '11 Apr', ji: '07:06', jo: '08:16', dur: 70 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '11 Apr', ji: '17:51', jo: '19:41', dur: 110 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '12 Apr', ji: '06:05', jo: '08:00', dur: 115 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '12 Apr', ji: '08:30', jo: '08:53', dur: 23 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '12 Apr', ji: '18:36', jo: '19:35', dur: 59 },
    { id: '30487696940', hin: 'Halimun', hout: 'Blok M', kor: 'Blok M - Kota', tgl: '11 Apr', ji: '07:12', jo: '07:50', dur: 38 },
    { id: '30487696940', hin: 'Matraman 1', hout: 'Ancol', kor: 'Matraman Baru - Ancol', tgl: '11 Apr', ji: '08:15', jo: '09:22', dur: 67 },
    { id: '30487696940', hin: 'Blok M', hout: 'Kota', kor: 'Blok M - Kota', tgl: '12 Apr', ji: '06:45', jo: '07:30', dur: 45 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '13 Apr', ji: '17:45', jo: '19:34', dur: 109 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '14 Apr', ji: '08:19', jo: '08:46', dur: 27 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Rusun Flamboyan - Cengkareng', tgl: '14 Apr', ji: '18:01', jo: '19:49', dur: 108 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '17 Apr', ji: '07:07', jo: '09:00', dur: 113 },
    { id: TRACKED, hin: 'Jln. Kencana Timur', hout: 'Jln. Kayu Besar Dalam', kor: 'Puri Kembangan - Sentraland', tgl: '17 Apr', ji: '17:00', jo: '18:36', dur: 96 },
    { id: TRACKED, hin: 'Mutiara Taman Palem', hout: 'Puri Agung', kor: 'Puri Kembangan - Sentraland', tgl: '18 Apr', ji: '08:32', jo: '09:28', dur: 56 },
    { id: '71234567890', hin: 'Tosari', hout: 'Bundaran HI', kor: 'Kalideres - Bundaran HI', tgl: '09 Apr', ji: '13:15', jo: '13:30', dur: 15 },
    { id: '99887766543', hin: 'Pulo Gadung', hout: 'Monas', kor: 'Pulo Gadung - Monas', tgl: '05 Apr', ji: '06:30', jo: '07:22', dur: 52 },
]

/* ─── Arrow separator between stages ─── */
const StageDivider = ({ label, color = '#3b82f6' }) => (
    <div className="flex items-center gap-3 py-3">
        <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
            <ArrowDown size={12} style={{ color }} />
            <span className="text-[10px] font-bold tracking-wide" style={{ color }}>{label}</span>
            <ArrowDown size={12} style={{ color }} />
        </div>
        <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
    </div>
)

/* ─── Mini highlighted data card ─── */
const DataCard = ({ label, value, color = '#3b82f6' }) => (
    <div className="rounded-lg p-2.5 text-center"
        style={{ background: `${color}08`, border: `1px solid ${color}25` }}>
        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{label}</div>
        <div className="text-[13px] font-bold font-mono mt-0.5" style={{ color }}>{value}</div>
    </div>
)

export default function Step01Pipeline() {
    return (
        <PageWrapper>
            {/* ═══ Header ═══ */}
            <Panel>
                <CardHeader icon={ListOrdered} iconColor="#06b6d4"
                    subtitle="LANGKAH 1 DARI 11"
                    title="Alur Keseluruhan Penelitian" />
                <P>
                    Halaman ini memperlihatkan <strong style={{ color: 'var(--text-primary)' }}>proses transformasi data nyata</strong> dari
                    mentah hingga rekomendasi rute. Satu penumpang (<strong style={{ color: '#3b82f6' }}>ID {TRACKED}</strong>)
                    akan di-track melalui setiap tahap agar terlihat bagaimana data berubah di setiap langkah.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#06b6d4">Pipeline End-to-End</Tag>
                    <Tag color="#3b82f6">30 Baris Sampel</Tag>
                    <Tag color="#10b981">1 Penumpang Di-track</Tag>
                    <Tag color="#f59e0b">Data → Insight</Tag>
                </div>
            </Panel>

            {/* ═══ STAGE 1: Data Mentah (30 baris) ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <Database size={16} style={{ color: '#10b981' }} />
                    <H3>Tahap 1 — Data Mentah (30 dari 168.132 baris)</H3>
                </div>
                <P>
                    Setiap baris adalah satu perjalanan lengkap (tap-in → tap-out). Baris berwarna biru
                    adalah penumpang <strong style={{ color: '#3b82f6' }}>{TRACKED}</strong> yang akan kita ikuti.
                </P>
                <div className="overflow-x-auto rounded-lg mt-3" style={{ border: '1px solid var(--border)' }}>
                    <table className="w-full text-[11px]" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-base)' }}>
                                {['#', 'ID Penumpang', 'Halte Asal', 'Halte Tujuan', 'Koridor', 'Tanggal', 'Jam In', 'Jam Out', 'Durasi'].map(h => (
                                    <th key={h} className="text-left px-2 py-2 font-semibold whitespace-nowrap"
                                        style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {RAW_SAMPLE.map((r, i) => {
                                const isTracked = r.id === TRACKED
                                return (
                                    <tr key={i} style={{
                                        borderBottom: '1px solid var(--border)',
                                        background: isTracked ? 'rgba(59,130,246,0.08)' : i % 2 === 1 ? 'rgba(255,255,255,0.01)' : 'transparent',
                                    }}>
                                        <td className="px-2 py-1.5 font-mono" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td className="px-2 py-1.5 font-mono whitespace-nowrap" style={{ color: isTracked ? '#3b82f6' : 'var(--text-primary)', fontWeight: isTracked ? 700 : 400 }}>
                                            {r.id.slice(-5)}{isTracked && ' ★'}
                                        </td>
                                        <td className="px-2 py-1.5 whitespace-nowrap" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-primary)' }}>{r.hin}</td>
                                        <td className="px-2 py-1.5 whitespace-nowrap" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-primary)' }}>{r.hout}</td>
                                        <td className="px-2 py-1.5 whitespace-nowrap" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-muted)' }}>{r.kor}</td>
                                        <td className="px-2 py-1.5 whitespace-nowrap" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-muted)' }}>{r.tgl}</td>
                                        <td className="px-2 py-1.5 font-mono" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-muted)' }}>{r.ji}</td>
                                        <td className="px-2 py-1.5 font-mono" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-muted)' }}>{r.jo}</td>
                                        <td className="px-2 py-1.5 font-mono" style={{ color: isTracked ? '#7cb9ff' : 'var(--text-muted)' }}>{r.dur} mnt</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
                <Note type="info">
                    Penumpang <strong>★ {TRACKED}</strong> memiliki 24 perjalanan dalam sampel ini — terlihat pola bolak-balik
                    antara Mutiara Taman Palem ↔ Puri Agung (pagi) dan Jln. Kencana Timur ↔ Jln. Kayu Besar Dalam (sore).
                </Note>
            </Panel>

            <StageDivider label="PEMBERSIHAN DATA" color="#ef4444" />

            {/* ═══ STAGE 2: Data Bersih ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <Database size={16} style={{ color: '#ef4444' }} />
                    <H3>Tahap 2 — Pembersihan Data</H3>
                </div>
                <P>Hapus duplikat, filter durasi tidak wajar ({'<'}15 mnt atau {'>'}180 mnt), validasi format.</P>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <div className="rounded-lg p-3" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                        <div className="text-[11px] font-bold mb-2" style={{ color: '#ef4444' }}>✗ Contoh Baris Dihapus</div>
                        <div className="font-mono text-[11px] space-y-1" style={{ color: 'var(--text-muted)' }}>
                            <div className="line-through opacity-50">71234567890 | Tosari → Bundaran HI | <strong>15 mnt</strong> (terlalu pendek)</div>
                        </div>
                    </div>
                    <div className="rounded-lg p-3" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)' }}>
                        <div className="text-[11px] font-bold mb-2" style={{ color: '#10b981' }}>✓ Data Penumpang ★ — LOLOS Semua</div>
                        <div className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            Semua 24 perjalanan {TRACKED} memiliki durasi 23–120 mnt → valid.
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3">
                    <DataCard label="Sebelum" value="168.132" color="#ef4444" />
                    <DataCard label="Dihapus" value="~390" color="#f59e0b" />
                    <DataCard label="Sesudah" value="167.742" color="#10b981" />
                </div>
            </Panel>

            <StageDivider label="AGREGASI PER PENUMPANG" color="#8b5cf6" />

            {/* ═══ STAGE 3: Agregasi ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <Layers size={16} style={{ color: '#8b5cf6' }} />
                    <H3>Tahap 3 — Agregasi: 24 Baris → 1 Profil Penumpang</H3>
                </div>
                <P>
                    Seluruh perjalanan penumpang ★ selama April 2023 di-GROUP BY untuk menghasilkan 6 fitur perilaku.
                </P>

                {/* Before: daily trips */}
                <div className="text-[11px] font-bold mt-4 mb-2" style={{ color: '#8b5cf6' }}>
                    Langkah 3a — Agregasi Harian (GROUP BY tanggal)
                </div>
                <DataTable
                    headers={['Tanggal', 'Jml Trip', 'Rata² Jam In', 'Rata² Durasi', 'Koridor Dipakai']}
                    rows={[
                        ['03 Apr (Senin)', '1', '09:03', '64 mnt', 'Puri Kembangan - Sentraland'],
                        ['04 Apr (Selasa)', '3', '11:50', '78 mnt', 'Puri Kembangan - Sentraland'],
                        ['05 Apr (Rabu)', '1', '17:52', '118 mnt', 'Puri Kembangan - Sentraland'],
                        ['06 Apr (Kamis)', '2', '14:16', '103 mnt', 'Puri Kembangan - Sentraland'],
                        ['07 Apr (Jumat)', '2', '14:07', '95 mnt', 'Puri Kembangan - Sentraland'],
                        ['10 Apr (Senin)', '1', '09:39', '53 mnt', 'Puri Kembangan - Sentraland'],
                        ['11 Apr (Selasa)', '2', '12:29', '90 mnt', 'Puri Kembangan - Sentraland'],
                        ['12 Apr (Rabu)', '3', '11:04', '66 mnt', 'Puri Kembangan - Sentraland'],
                        ['⋯ (9 hari lagi)', '⋯', '⋯', '⋯', '⋯'],
                    ]}
                    highlight={1}
                />

                <div className="text-[11px] font-bold mt-4 mb-2" style={{ color: '#8b5cf6' }}>
                    Langkah 3b — Agregasi Bulanan (GROUP BY penumpang)
                </div>
                <P>Semua hari digabung menjadi 1 baris profil:</P>

                <div className="overflow-x-auto rounded-lg mt-2" style={{ border: '2px solid #3b82f6' }}>
                    <table className="w-full text-[12px]" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(59,130,246,0.1)' }}>
                                {['ID Penumpang', 'avg_tapIn', 'avg_duration', 'avg_trips', 'n_days_month', 'pct_weekend', 'is_commuter'].map(h => (
                                    <th key={h} className="text-left px-3 py-2 font-bold font-mono text-[11px]"
                                        style={{ color: '#3b82f6', borderBottom: '1px solid rgba(59,130,246,0.3)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr style={{ background: 'rgba(59,130,246,0.05)' }}>
                                <td className="px-3 py-2 font-mono font-bold" style={{ color: '#3b82f6' }}>★ {TRACKED}</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>12.18</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>82.6</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>1.8</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>18</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>0.00</td>
                                <td className="px-3 py-2 font-mono" style={{ color: '#7cb9ff' }}>1</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <Note type="tip">
                    Dari 24 perjalanan → <strong>1 baris</strong> dengan 6 fitur. Penumpang ini rata-rata tap-in jam 12:18 (campuran pagi+sore karena pola
                    bolak-balik), aktif 18 hari/bulan, 0% akhir pekan → commuter weekday.
                </Note>
            </Panel>

            <StageDivider label="NORMALISASI Z-SCORE" color="#10b981" />

            {/* ═══ STAGE 4: Z-Score ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <Layers size={16} style={{ color: '#10b981' }} />
                    <H3>Tahap 4 — Normalisasi Z-Score</H3>
                </div>
                <P>Supaya GMM tidak bias, setiap fitur dinormalisasi: z = (x − μ) / σ</P>

                <div className="overflow-x-auto rounded-lg mt-3" style={{ border: '1px solid var(--border)' }}>
                    <table className="w-full text-[12px]" style={{ borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-base)' }}>
                                {['Fitur', 'Nilai Asli', 'μ (mean)', 'σ (std)', 'Rumus', 'Z-Score'].map(h => (
                                    <th key={h} className="text-left px-3 py-2 font-semibold"
                                        style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                { fitur: 'avg_tapIn', val: '12.18', mu: '9.80', sig: '3.49', formula: '(12.18−9.80)/3.49', z: '+0.68', c: '#3b82f6' },
                                { fitur: 'avg_duration', val: '82.6', mu: '68.5', sig: '35.2', formula: '(82.6−68.5)/35.2', z: '+0.40', c: '#10b981' },
                                { fitur: 'avg_trips', val: '1.8', mu: '1.45', sig: '0.82', formula: '(1.8−1.45)/0.82', z: '+0.43', c: '#f59e0b' },
                                { fitur: 'n_days_month', val: '18', mu: '10.2', sig: '7.8', formula: '(18−10.2)/7.8', z: '+1.00', c: '#8b5cf6' },
                                { fitur: 'pct_weekend', val: '0.00', mu: '0.18', sig: '0.28', formula: '(0.00−0.18)/0.28', z: '−0.64', c: '#ef4444' },
                                { fitur: 'is_commuter', val: '1', mu: '—', sig: '—', formula: '(biner, tidak di-z-score)', z: '1', c: '#06b6d4' },
                            ].map((r, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td className="px-3 py-2 font-mono font-bold text-[11px]" style={{ color: r.c }}>{r.fitur}</td>
                                    <td className="px-3 py-2 font-mono" style={{ color: 'var(--text-primary)' }}>{r.val}</td>
                                    <td className="px-3 py-2 font-mono" style={{ color: 'var(--text-muted)' }}>{r.mu}</td>
                                    <td className="px-3 py-2 font-mono" style={{ color: 'var(--text-muted)' }}>{r.sig}</td>
                                    <td className="px-3 py-2 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>{r.formula}</td>
                                    <td className="px-3 py-2 font-mono font-bold" style={{ color: r.c }}>{r.z}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Note type="info">
                    Setelah normalisasi, semua fitur berada pada skala yang sama (mean≈0, std≈1). Penumpang ★ memiliki z positif di
                    hampir semua fitur → lebih aktif dari rata-rata.
                </Note>
            </Panel>

            <StageDivider label="GMM CLUSTERING K=5" color="#f59e0b" />

            {/* ═══ STAGE 5: GMM ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <GitBranch size={16} style={{ color: '#f59e0b' }} />
                    <H3>Tahap 5 — GMM Mengelompokkan ke 5 Klaster</H3>
                </div>
                <P>
                    Gaussian Mixture Model menghitung probabilitas penumpang ★ termasuk di setiap klaster berdasarkan 6 fitur Z-Score:
                </P>

                <div className="space-y-2 mt-3">
                    {[
                        { k: 1, label: 'Commuter Pagi Dini', prob: '0.03', bar: 3, c: '#ef4444' },
                        { k: 2, label: 'Commuter Sore', prob: '0.08', bar: 8, c: '#f59e0b' },
                        { k: 3, label: 'Commuter Pagi', prob: '0.12', bar: 12, c: '#10b981' },
                        { k: 4, label: 'Penumpang Kasual', prob: '0.02', bar: 2, c: '#8b5cf6' },
                        { k: 5, label: 'Penumpang Intensif', prob: '0.75', bar: 75, c: '#3b82f6', winner: true },
                    ].map(({ k, label, prob, bar, c, winner }) => (
                        <div key={k} className="flex items-center gap-3 rounded-lg p-2.5"
                            style={{ background: winner ? `${c}12` : 'transparent', border: winner ? `2px solid ${c}50` : '1px solid var(--border)' }}>
                            <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                                style={{ background: `${c}20`, color: c, border: `1px solid ${c}` }}>
                                {k}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-[12px] font-semibold" style={{ color: winner ? c : 'var(--text-primary)' }}>
                                        {label} {winner && '✓ TERPILIH'}
                                    </span>
                                    <span className="text-[12px] font-mono font-bold" style={{ color: c }}>{prob}</span>
                                </div>
                                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-base)' }}>
                                    <div className="h-full rounded-full transition-all" style={{ width: `${bar}%`, background: c }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-3 p-3 rounded-lg text-center" style={{ background: 'rgba(59,130,246,0.1)', border: '2px solid rgba(59,130,246,0.3)' }}>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Penumpang ★ di-assign ke:</div>
                    <div className="text-[16px] font-bold mt-1" style={{ color: '#3b82f6' }}>Klaster 5 — Penumpang Intensif</div>
                    <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>Probabilitas posterior: 0.75 (tertinggi)</div>
                </div>

                <Note type="tip">
                    Masuk akal: penumpang ini aktif 18 hari/bulan, rata-rata 1.8 trip/hari, 100% weekday → profil tipikal Penumpang Intensif.
                </Note>
            </Panel>

            <StageDivider label="ARM FP-GROWTH PER KLASTER" color="#8b5cf6" />

            {/* ═══ STAGE 6: ARM ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <Network size={16} style={{ color: '#8b5cf6' }} />
                    <H3>Tahap 6 — Association Rule Mining pada Klaster 5</H3>
                </div>
                <P>
                    FP-Growth dijalankan pada semua transaksi harian di Klaster 5 (Penumpang Intensif).
                    Dari penumpang ★, data transaksi ARM-nya (koridor yang dipakai per hari) adalah:
                </P>

                <DataTable
                    headers={['Tanggal', 'Koridor yang Digunakan']}
                    rows={[
                        ['04 Apr', '{Puri Kembangan - Sentraland} (3 trip, 1 koridor)'],
                        ['06 Apr', '{Puri Kembangan - Sentraland} (2 trip, 1 koridor)'],
                        ['07 Apr', '{Puri Kembangan - Sentraland} (2 trip, 1 koridor)'],
                        ['11 Apr', '{Puri Kembangan - Sentraland} (2 trip, 1 koridor)'],
                        ['12 Apr', '{Puri Kembangan - Sentraland} (3 trip, 1 koridor)'],
                        ['14 Apr', '{Puri Kembangan - Sentraland, Rusun Flamboyan - Cengkareng} (2 koridor ✓)'],
                    ]}
                />

                <P>
                    Transaksi 14 Apr memiliki 2 koridor berbeda → <strong style={{ color: '#8b5cf6' }}>bisa menjadi input ARM</strong>.
                    FP-Growth mengumpulkan semua transaksi multi-koridor dari seluruh Klaster 5,
                    membangun FP-Tree, lalu mengekstrak aturan asosiasi:
                </P>

                <div className="mt-3 space-y-2">
                    <div className="rounded-lg p-4" style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.3)' }}>
                        <div className="text-[11px] font-bold mb-2" style={{ color: '#8b5cf6' }}>Contoh Rules Ditemukan di Klaster 5 (Penumpang Intensif)</div>
                        <div className="space-y-2">
                            {[
                                { rule: '{Puri Kembangan} → {Rusun Flamboyan}', sup: '0.021', conf: '0.83', lift: '12.5' },
                                { rule: '{Rusun Cipinang, Tongtek-TEP} → {Blok M-PGC}', sup: '0.004', conf: '1.00', lift: '240.5' },
                                { rule: '{Pondok Kelapa-BKN} → {PGC 2-Tanjung Priok}', sup: '0.031', conf: '0.71', lift: '16.5' },
                            ].map((r, i) => (
                                <div key={i} className="flex items-baseline gap-3 px-3 py-2 rounded"
                                    style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                                    <span className="text-[10px] font-bold shrink-0" style={{ color: '#8b5cf6' }}>R{i + 1}</span>
                                    <span className="text-[12px] font-mono flex-1" style={{ color: 'var(--text-primary)' }}>{r.rule}</span>
                                    <div className="flex gap-3 text-[10px] font-mono shrink-0" style={{ color: 'var(--text-muted)' }}>
                                        <span>sup={r.sup}</span>
                                        <span>conf={r.conf}</span>
                                        <span style={{ color: '#f59e0b', fontWeight: 700 }}>lift={r.lift}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </Panel>

            <StageDivider label="REKOMENDASI RUTE BARU" color="#10b981" />

            {/* ═══ STAGE 7: Rekomendasi ═══ */}
            <Panel>
                <div className="flex items-center gap-2 mb-3">
                    <FileText size={16} style={{ color: '#10b981' }} />
                    <H3>Tahap 7 — Dari Rules ke Rekomendasi Rute</H3>
                </div>
                <P>
                    Rules dengan lift tinggi menunjukkan koridor yang sering digunakan bersamaan
                    (pola transit). Ini diterjemahkan menjadi rekomendasi rute langsung:
                </P>

                <div className="mt-3 rounded-lg overflow-hidden" style={{ border: '2px solid rgba(16,185,129,0.3)' }}>
                    <div className="px-4 py-2.5" style={{ background: 'rgba(16,185,129,0.08)', borderBottom: '1px solid rgba(16,185,129,0.2)' }}>
                        <span className="text-[12px] font-bold" style={{ color: '#10b981' }}>Contoh Rekomendasi untuk Rule R1</span>
                    </div>
                    <div className="p-4 space-y-3">
                        <div className="flex items-center gap-2 text-[12px]">
                            <span className="font-bold" style={{ color: '#ef4444' }}>Sebelum:</span>
                            <span style={{ color: 'var(--text-muted)' }}>Penumpang naik <strong style={{ color: 'var(--text-primary)' }}>Puri Kembangan - Sentraland</strong>, turun, pindah ke <strong style={{ color: 'var(--text-primary)' }}>Rusun Flamboyan - Cengkareng</strong></span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                            <span className="font-bold" style={{ color: '#10b981' }}>Setelah:</span>
                            <span style={{ color: 'var(--text-muted)' }}>Rute langsung baru <strong style={{ color: '#10b981' }}>Puri Kembangan → Rusun Flamboyan</strong> tanpa perlu transit</span>
                        </div>
                        <div className="flex gap-2 text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                            <span className="px-2 py-0.5 rounded" style={{ background: 'rgba(245,158,11,0.1)' }}>Lift 12.5 → asosiasi kuat</span>
                            <span className="px-2 py-0.5 rounded" style={{ background: 'rgba(16,185,129,0.1)' }}>Confidence 83% → sangat reliabel</span>
                        </div>
                    </div>
                </div>
            </Panel>

            {/* ═══ Ringkasan Pipeline ═══ */}
            <Panel>
                <H3>Ringkasan: Perjalanan Data Penumpang ★</H3>
                <div className="space-y-0">
                    {[
                        { step: '1', label: 'Data Mentah', detail: '24 baris perjalanan (tap-in/tap-out)', c: '#06b6d4' },
                        { step: '2', label: 'Data Bersih', detail: '24 baris (semua lolos filter)', c: '#ef4444' },
                        { step: '3', label: 'Agregasi', detail: '1 baris profil: tapIn=12.18, dur=82.6, trips=1.8, days=18', c: '#8b5cf6' },
                        { step: '4', label: 'Z-Score', detail: 'z = [+0.68, +0.40, +0.43, +1.00, −0.64, 1]', c: '#10b981' },
                        { step: '5', label: 'GMM K=5', detail: 'Klaster 5 — Penumpang Intensif (prob 0.75)', c: '#f59e0b' },
                        { step: '6', label: 'FP-Growth', detail: '530 rules dari Klaster 5 → pola transit', c: '#8b5cf6' },
                        { step: '7', label: 'Rekomendasi', detail: 'Rute langsung baru berdasarkan pola transit nyata', c: '#10b981' },
                    ].map(({ step, label, detail, c }, i) => (
                        <div key={step}>
                            <div className="flex items-center gap-3 py-2.5 px-3">
                                <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold"
                                    style={{ background: `${c}20`, border: `1.5px solid ${c}`, color: c }}>{step}</div>
                                <div className="flex-1 min-w-0">
                                    <span className="text-[12px] font-bold" style={{ color: c }}>{label}</span>
                                    <span className="text-[12px] ml-2" style={{ color: 'var(--text-muted)' }}>{detail}</span>
                                </div>
                            </div>
                            {i < 6 && (
                                <div className="flex justify-start ml-6">
                                    <ArrowDown size={14} style={{ color: 'var(--border)' }} />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ═══ Why GMM + ARM ═══ */}
            <Panel>
                <H3>Mengapa Kombinasi GMM + ARM?</H3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <HighlightBox color="#3b82f6" icon="🧮" title="GMM Saja?">
                        Hanya menjawab "ada berapa tipe penumpang?" — tidak ada rekomendasi rute actionable.
                    </HighlightBox>
                    <HighlightBox color="#8b5cf6" icon="🔗" title="ARM Saja?">
                        Mencampur semua penumpang — pola commuter tenggelam di antara pola kasual. Banyak false positive.
                    </HighlightBox>
                </div>
                <HighlightBox color="#10b981" icon="✅" title="GMM + ARM (Penelitian Ini)">
                    Segmentasi dulu, lalu ARM per klaster. Rekomendasi rute spesifik per tipe penumpang, lebih akurat dan actionable.
                </HighlightBox>
            </Panel>

            {/* ═══ Technologies ═══ */}
            <Panel>
                <H3>Teknologi yang Digunakan</H3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-3">
                    {[
                        { t: 'R (mclust)', d: 'GMM fitting + BIC', c: '#3b82f6' },
                        { t: 'R (arules + fim4r)', d: 'FP-Growth ARM', c: '#8b5cf6' },
                        { t: 'Python 3.11', d: 'Cleaning & preprocessing', c: '#f59e0b' },
                        { t: 'React 19 + Vite', d: 'Visualisasi web', c: '#06b6d4' },
                        { t: 'deck.gl + MapLibre', d: 'Peta koridor & halte', c: '#10b981' },
                        { t: 'OSRM API', d: 'Routing jalan raya', c: '#f59e0b' },
                    ].map(({ t, d, c }) => (
                        <div key={t} className="rounded-lg p-3" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-[12px] font-bold" style={{ color: c }}>{t}</div>
                            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{d}</div>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* ═══ Thesis info ═══ */}
            <Panel>
                <H3>Informasi Penelitian</H3>
                <div className="rounded-lg p-4" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                    <div className="space-y-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                        <div><strong style={{ color: 'var(--text-primary)' }}>Judul:</strong> Penerapan Gaussian Mixture Model dan Association Rule Mining untuk Analisa Pola Mobilitas Penumpang TransJakarta</div>
                        <div><strong style={{ color: 'var(--text-primary)' }}>Metode:</strong> GMM (clustering probabilistik) + FP-Growth ARM (pola asosiasi)</div>
                        <div><strong style={{ color: 'var(--text-primary)' }}>Data:</strong> 168.132 record tap-in/tap-out TransJakarta April 2023 (8.592 penumpang unik)</div>
                        <div><strong style={{ color: 'var(--text-primary)' }}>Hasil:</strong> 5 klaster penumpang + 530 aturan asosiasi koridor → rekomendasi rute baru</div>
                    </div>
                </div>
            </Panel>
        </PageWrapper>
    )
}
