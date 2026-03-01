import { Database, AlertTriangle, Check, ArrowRight } from 'lucide-react'
import { PageWrapper, Panel, CardHeader, H3, H4, P, Note, Tag, Code, DataTable, Formula, AnimatedTable, StepByStepCalc, HighlightBox, CollapsiblePanel } from './shared'

export default function Step02Data() {
    return (
        <PageWrapper>
            <Panel>
                <CardHeader icon={Database} iconColor="#10b981"
                    subtitle="LANGKAH 2 DARI 11"
                    title="Data Mentah & Proses Pembersihan" />
                <P>
                    Tahap ini menjelaskan bentuk data asli, langkah-langkah pembersihan (data cleaning),
                    dan proses agregasi dari log transaksi mentah menjadi profil per penumpang yang siap
                    diolah oleh GMM. Setiap sub-proses disertai contoh data nyata.
                </P>
                <div className="flex flex-wrap gap-1.5 mt-3">
                    <Tag color="#10b981">Data Cleaning</Tag>
                    <Tag color="#3b82f6">Agregasi</Tag>
                    <Tag color="#f59e0b">8.592 Penumpang</Tag>
                    <Tag color="#8b5cf6">6 Fitur Final</Tag>
                </div>
            </Panel>

            {/* ── Raw data format ── */}
            <Panel>
                <H3>Bentuk Data Mentah (Log Transaksi)</H3>
                <P>
                    Data asli berbentuk log transaksi tap kartu bulan April 2023. Setiap baris adalah <strong style={{ color: 'var(--text-primary)' }}>satu perjalanan lengkap</strong> dengan
                    data tap-in DAN tap-out. Ketika penumpang tap-in di halte asal dan tap-out di halte tujuan, sistem mencatat
                    seluruh informasi perjalanan tersebut termasuk koordinat, jam, dan durasi. Berikut contoh 5 baris dari data:
                </P>
                <AnimatedTable
                    headers={['ID Penumpang', 'Halte Asal', 'Halte Tujuan', 'Koridor', 'Tanggal', 'Jam In', 'Jam Out', 'Durasi']}
                    rows={[
                        ['60404484630', 'Dinas Kebersihan', 'IGI', 'Term. Pulo Gadung - Lampiri', '2023-04-23', '16:42', '18:02', '80 mnt'],
                        ['60404860805', 'Stasiun Klender', 'Matraman 1', 'Pulo Gebang - Matraman', '2023-04-08', '05:41', '06:43', '62 mnt'],
                        ['60404860805', 'Stasiun Klender', 'BKN', 'BKN - Blok M', '2023-04-16', '06:15', '07:22', '67 mnt'],
                        ['30487696940', 'Halimun', 'Blok M', 'Blok M - Kota', '2023-04-11', '07:12', '07:50', '38 mnt'],
                        ['71234567890', 'Tosari', 'Bundaran HI', 'Kalideres - Bundaran HI', '2023-04-09', '13:15', '13:30', '15 mnt'],
                    ]}
                    revealInterval={700}
                    color="#10b981"
                />

                <Note type="info">
                    Perhatikan baris 1 dan 2: P001 menggunakan <strong>dua koridor berbeda</strong> dalam hari yang sama
                    (Kor.BlokM–Kota lalu Kor.Harmoni–Grogol). Ini menandakan ia <strong>TRANSIT</strong> di Harmoni —
                    pola inilah yang nantinya akan ditangkap oleh Association Rule Mining dengan lift tinggi.
                </Note>
            </Panel>

            {/* ── Data quality issues ── */}
            <Panel>
                <H3>Masalah Kualitas Data & Penanganannya</H3>
                <P>
                    Data mentah dari sistem transportasi publik selalu mengandung noise. Berikut
                    kategori masalah yang ditemukan dan solusinya:
                </P>

                <div className="space-y-2 mt-3">
                    {[
                        {
                            icon: '🔁', title: 'Duplikat Transaksi', color: '#ef4444',
                            problem: 'Sistem tap kadang mencatat 2× untuk 1 tap karena lag jaringan.',
                            solution: 'Deduplikasi berdasarkan (ID, halte, tanggal, jam) — jika <2 menit berbeda, dianggap sama.',
                            count: '~340 baris dihapus',
                        },
                        {
                            icon: '❌', title: 'Durasi Terlalu Pendek/Panjang', color: '#f59e0b',
                            problem: 'Durasi <15 menit (mungkin tap error) atau >180 menit (3 jam — tidak realistis untuk BRT).',
                            solution: 'Filter: hanya simpan 15 ≤ durasi ≤ 180 menit.',
                            count: 'Filter diterapkan',
                        },
                        {
                            icon: '📅', title: 'Tanggal Tidak Valid', color: '#3b82f6',
                            problem: 'Format tanggal inconsistent atau di luar rentang analisis.',
                            solution: 'Parse ke datetime, filter rentang bulan analisis saja.',
                            count: '~50 baris dihapus',
                        },
                        {
                            icon: '🔤', title: 'Nama Halte / Koridor Inkonsisten', color: '#06b6d4',
                            problem: 'Typo atau variasi nama: "Blok M" vs "BLOKM" vs "Blk.M".',
                            solution: 'Mapping tabel standarisasi nama. Semua di-lowercase-kan lalu di-map ke nama resmi.',
                            count: '~2.000 baris diperbaiki',
                        },
                    ].map(({ icon, title, color, problem, solution, count }) => (
                        <div key={title} className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                            <div className="px-4 py-2.5 flex items-center gap-2" style={{ background: `${color}08`, borderBottom: '1px solid var(--border)' }}>
                                <span className="text-sm">{icon}</span>
                                <span className="text-[12px] font-bold" style={{ color }}>{title}</span>
                                <span className="ml-auto text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>{count}</span>
                            </div>
                            <div className="px-4 py-3 text-[12px] space-y-1.5" style={{ color: 'var(--text-muted)' }}>
                                <div><strong style={{ color: '#ef4444' }}>Masalah:</strong> {problem}</div>
                                <div><strong style={{ color: '#10b981' }}>Solusi:</strong> {solution}</div>
                            </div>
                        </div>
                    ))}
                </div>

                <Note type="warn">
                    Total baris yang dibersihkan/diperbaiki cukup signifikan. Tanpa pembersihan ini,
                    GMM akan "belajar" noise dan menghasilkan klaster yang tidak bermakna.
                </Note>
            </Panel>

            {/* ── Aggregation process (animated) ── */}
            <Panel>
                <H3>Proses Agregasi: Dari Log ke Profil Penumpang</H3>
                <P>
                    Setelah data bersih, dilakukan dua tahap agregasi. Alur ini mengubah ribuan
                    baris transaksi menjadi satu baris per penumpang.
                </P>

                <StepByStepCalc
                    title="Animasi Proses Agregasi Data"
                    color="#10b981"
                    steps={[
                        {
                            label: 'Data bersih: 168.132 baris transaksi tap-in & tap-out',
                            detail: 'Setiap baris = 1 perjalanan lengkap oleh 1 penumpang pada 1 tanggal, dengan data tap-in dan tap-out.',
                        },
                        {
                            label: 'GROUP BY penumpang + tanggal',
                            formula: 'SELECT ID, tanggal, AVG(jam), AVG(durasi), COUNT(*) AS n_trips, LIST(koridor)',
                            detail: 'Semua perjalanan P001 pada 2024-03-04 dijadikan 1 baris ringkasan.',
                        },
                        {
                            label: 'Hasil agregasi harian untuk P001 pada Senin:',
                            formula: 'jam_rata² = 07:12,  durasi_rata² = 30 mnt,  n_trips = 3,  koridor = [BlokM, HarmoniGrogol]',
                            result: '1 baris per penumpang per hari',
                        },
                        {
                            label: 'GROUP BY penumpang (seluruh bulan)',
                            formula: 'SELECT ID, AVG(jam), AVG(durasi), AVG(n_trips), COUNT(DISTINCT tanggal), pct_weekend, is_commuter',
                            detail: 'Dari semua hari aktif P001, buat profil bulanan.',
                        },
                        {
                            label: 'Hasil profil P001:',
                            formula: 'avg_jam=07:16, avg_durasi=70.0min, avg_trips=2.5, hari_aktif=22, pct_weekend=0%, commuter=1',
                            result: '1 baris per penumpang — ini input GMM',
                        },
                        {
                            label: 'Total: 8.592 penumpang unik × 6 fitur',
                            detail: 'Matriks 8.592 × 6 siap untuk normalisasi Z-Score dan kemudian GMM clustering.',
                            result: 'Dataset siap GMM: 8.592 × 6',
                        },
                    ]}
                />
            </Panel>

            {/* ── Daily aggregation example ── */}
            <Panel>
                <H3>Contoh Agregasi Harian (4 Penumpang)</H3>
                <P>
                    Berikut contoh hasil agregasi harian untuk beberapa penumpang di hari yang sama:
                </P>
                <DataTable
                    headers={['ID', 'Tanggal', 'Jam Rata²', 'Durasi Rata²', 'Jml Trip', 'Koridor Dipakai']}
                    rows={[
                        ['60404860805', '2023-04-08 (Sabtu)', '05:41', '62 mnt', '1 trip', '[Pulo Gebang - Matraman]'],
                        ['60404860805', '2023-04-16 (Minggu)', '06:15', '67 mnt', '1 trip', '[BKN - Blok M]'],
                        ['30487696940', '2023-04-11 (Selasa)', '07:12', '38 mnt', '2 trip', '[Blok M - Kota, Matraman Baru - Ancol]'],
                        ['71234567890', '2023-04-09 (Minggu)', '13:15', '15 mnt', '1 trip', '[Kalideres - Bundaran HI]'],
                    ]}
                />
                <P>
                    Perhatikan P001 memiliki 2 baris (2 hari berbeda) — artinya P001 aktif minimal 2 hari.
                    P003 hanya muncul di hari Sabtu — indikasi awal sebagai penumpang kasual weekend.
                </P>
            </Panel>

            {/* ── Monthly profile ── */}
            <Panel>
                <H3>Profil Agregat Bulanan per Penumpang</H3>
                <P>
                    Inilah output akhir tahap agregasi — <strong style={{ color: 'var(--text-primary)' }}>satu baris per penumpang</strong> yang
                    menjadi input untuk proses selanjutnya (normalisasi dan GMM):
                </P>
                <DataTable
                    headers={['ID', 'Avg Jam', 'Avg Durasi', 'Avg Trip/Hari', 'Hari Aktif/Bln', '% Akhir Pekan', 'Is Commuter']}
                    rows={[
                        ['60404860805', '05:58', '64.5 mnt', '1.0', '4 hari', '100%', '0 (Tidak)'],
                        ['30487696940', '07:16', '70.0 mnt', '2.5', '22 hari', '0%', '1 (Ya)'],
                        ['71234567890', '13:15', '15 mnt', '1.0', '3 hari', '67%', '0 (Tidak)'],
                        ['60404484630', '16:42', '80 mnt', '1.8', '19 hari', '1%', '1 (Ya)'],
                        ['99887766543', '06:30', '52 mnt', '4.2', '25 hari', '4%', '1 (Ya)'],
                    ]}
                />

                <Note type="tip">
                    Dataset akhir berisi <strong>8.592 baris</strong> (penumpang unik) × <strong>6 kolom</strong> (fitur).
                    Dari profil di atas sudah mulai terlihat pola: ID 30487696940 tampak commuter pagi dengan
                    frekuensi tinggi; ID 71234567890 jelas penumpang kasual akhir pekan; ID 60404484630 mungkin commuter sore
                    dengan durasi terlama.
                </Note>
            </Panel>

            {/* ── Commuter detection ── */}
            <Panel>
                <H3>Bagaimana Menentukan <Code>is_commuter</Code>?</H3>
                <P>
                    Fitur biner <Code>is_commuter</Code> bukan sekadar "apakah dia naik tiap hari?".
                    Definisi yang digunakan lebih ketat:
                </P>
                <div className="rounded-lg p-4 mt-2" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                    <div className="text-[13px] space-y-2" style={{ color: 'var(--text-muted)' }}>
                        <P>Penumpang dianggap <Code>is_commuter = 1</Code> jika memenuhi <strong style={{ color: 'var(--text-primary)' }}>semua</strong> syarat:</P>
                        <ul className="list-disc list-inside space-y-1 text-[12px] ml-2">
                            <li>Aktif minimal <strong style={{ color: '#3b82f6' }}>10 hari</strong> dalam sebulan</li>
                            <li>Memiliki setidaknya <strong style={{ color: '#3b82f6' }}>1 koridor</strong> yang digunakan berulang (≥60% dari total hari aktif)</li>
                            <li>Rata-rata trip per hari <strong style={{ color: '#3b82f6' }}>≥ 1.5</strong> (menunjukkan pola bolak-balik)</li>
                        </ul>
                    </div>
                </div>
                <Formula caption="Pseudo-code penentuan is_commuter">
                    {'is_commuter = (\n'}
                    {'    n_days_month >= 10\n'}
                    {'    AND max_corridor_frequency / n_days_month >= 0.6\n'}
                    {'    AND avg_trips_per_day >= 1.5\n'}
                    {')'}
                </Formula>
                <P>
                    Definisi ini menyaring penumpang yang "kebetulan naik sering" dari yang benar-benar memiliki
                    pola commuter reguler. Hasilnya: ~75% penumpang terkelasifikasi sebagai commuter — sesuai
                    dengan fakta bahwa mayoritas pengguna TransJakarta adalah pekerja.
                </P>
            </Panel>

            {/* ── Data volume stats ── */}
            <Panel>
                <H3>Statistik Volume Data</H3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                    {[
                        { label: 'Total Transaksi Bersih', value: '168.132', color: '#3b82f6' },
                        { label: 'Penumpang Unik', value: '8.592', color: '#10b981' },
                        { label: 'Fitur per Penumpang', value: '6', color: '#f59e0b' },
                        { label: 'Kolom Data Asli', value: '20', color: '#8b5cf6' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-lg p-3 text-center"
                            style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
                            <div className="text-lg font-bold font-mono" style={{ color }}>{value}</div>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                    {[
                        { label: 'Halte Unik', value: '260+', color: '#06b6d4' },
                        { label: 'Koridor Unik', value: '216', color: '#ef4444' },
                        { label: 'Rentang Data', value: 'April 2023', color: '#f59e0b' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-lg p-3 text-center"
                            style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                            <div className="text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
                            <div className="text-lg font-bold font-mono" style={{ color }}>{value}</div>
                        </div>
                    ))}
                </div>
            </Panel>
        </PageWrapper>
    )
}
