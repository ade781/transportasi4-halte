# Segmentasi Penumpang TransJakarta Menggunakan GMM & ARM

Penelitian ini menganalisis perilaku penumpang **TransJakarta** (Bus Rapid Transit Jakarta) menggunakan **Gaussian Mixture Model (GMM)** untuk segmentasi dan **Association Rule Mining (ARM)** untuk menemukan pola rute perjalanan.

**Data:** April 2023 | **168.132 transaksi** | **8.592 penumpang unik** | **222 koridor**

---

## 📊 Deskripsi Data

### Data Sumber: `data_clean.csv` dan `datacleancoba.csv`
Dataset awal memuat 168.132 transaksi penumpang TransJakarta dengan 20 variabel:

| Variabel | Tipe | Deskripsi |
|----------|------|-----------|
| **transID** | Text | ID unik setiap transaksi |
| **payCardID** | Numerik | ID kartu pembayaran penumpang (8.592 unik) |
| **corridorID / corridorName** | Text | Identitas koridor (222 koridor, 216 nama unik) |
| **tapInStopsName** | Text | Nama halte saat tap-in (naik) — 5.155 halte unik |
| **tapOutStopsName** | Text | Nama halte saat tap-out (turun) — 4.466 halte unik |
| **tapInStopsLat/Lon, tapOutStopsLat/Lon** | Numerik | Koordinat geografis halte |
| **date** | Tanggal | Tanggal perjalanan (1-30 April 2023) |
| **day_of_week** | Numerik | 1=Senin..7=Minggu |
| **tapIn_hour** | Numerik | Jam tap-in (desimal, 5.0-21.9) |
| **tapOut_hour** | Numerik | Jam tap-out (desimal, 5.3-22.5) |
| **duration_minutes** | Numerik | Durasi perjalanan (15-180 menit) |
| **is_weekend** | Biner | 0=Weekday, 1=Weekend |
| **n_trips** | Numerik | Jumlah trip per hari (1-6) |
| **n_days_month** | Numerik | Hari aktif dalam bulan (1-29) |
| **is_commuter** | Biner | 0=Bukan commuter, 1=Commuter |
| **trip_num** | Numerik | Urutan trip dalam sehari (1-6) |

### Statistik Data
- **Jumlah transaksi:** 168.132 (100%)
- **Penumpang unik:** 8.592 (rata-rata 19,6 transaksi per orang)
- **Rentang jam:** 05:00 - 22:00
- **Rata-rata durasi:** 71 menit (IQR: 50-95 menit)
- **Missing data:** 5.988 baris di corridorID (3,56%)
- **Distribusi:** 85,41% weekday | 14,59% weekend | 85,64% commuter | 14,36% non-commuter

---

## 🔄 Alur Penelitian (Research Pipeline)

```
Data Mentah → Pembersihan Data → Feature Engineering → Uji Normalitas
    ↓              ↓                    ↓                    ↓
Data Load    Handle Missing      Z-Score             Kolmogorov-
            & Outliers         Standardisasi        Smirnov Test
                                  (6 fitur)
                                    ↓
                        ┌───────────┴──────────────┐
                        ↓                          ↓
                   Seleksi K dengan BIC    Fitting GMM (K=5)
                   (K=2 hingga K=12)              ↓
                        ↓              Cluster Assignment
                   Elbow Method       & Soft Clustering
                   → K=5 optimal
                        ↓                          ↓
                        └───────────┬──────────────┘
                                    ↓
                        Profiling & Labeling
                        (5 segmen penumpang)
                                    ↓
                    ┌───────────────┴────────────────┐
                    ↓                                ↓
            Evaluasi Model                  Association Rule
            (Comparison K=4,5,6)           Mining (FP-Growth)
                                           per Cluster
                                           (56 Rules)
                                    ↓
                        Kesimpulan & Rekomendasi
```

---

## 📈 STEP 1: FEATURE ENGINEERING

### Input: 20 variabel
### Output: 6 fitur untuk clustering

Dari 20 variabel mentah, dilakukan transformasi menjadi 6 fitur yang relevan:

| No | Fitur | Tipe | Formula | Penjelasan |
|----|-------|------|---------|-----------|
| 1 | **z_tapIn_hour** | Kontinu | (tapIn_hour - 12,547) / 5,518 | Jam tap-in yang distandardisasi (z-score). Mean=0, SD=1. Mengukur waktu naik: sore (>+1), pagi (<-1), siang (≈0) |
| 2 | **z_duration_minutes** | Kontinu | (duration - 70,979) / 28,105 | Durasi perjalanan yang distandardisasi |
| 3 | **z_n_trips** | Kontinu | (n_trips - 2,070) / 0,968 | Jumlah trip per hari yang distandardisasi |
| 4 | **z_n_days_month** | Kontinu | (n_days_month - 19,735) / 6,297 | Hari aktif/bulan yang distandardisasi |
| 5 | **is_weekend** | Biner | 0 atau 1 | Biner: Sabtu/Minggu vs hari kerja |
| 6 | **is_commuter** | Biner | 0 atau 1 | Biner: Pengguna reguler vs insidental |

### Alasan Menggunakan Z-Score
- 4 fitur kontinu memiliki skala berbeda (jam: 5-22, durasi: 15-180 menit)
- Tanpa standardisasi, fitur dengan rentang besar akan mendominasi clustering
- Z-score membuat semua fitur berskala mean=0, SD=1 → kontribusi setara

### Karakteristik Fitur Setelah Transformasi

| Fitur | Mean | SD | Min | Max | Skewness | Interpretation |
|-------|------|----|----|-----|----------|--|
| z_tapIn_hour | 0,00 | 1,00 | -1,37 | +1,71 | +0,077 | Hampir simetris — bimodal (pagi+sore) |
| z_duration | 0,00 | 1,00 | -1,99 | +3,88 | +0,038 | Hampir simetris — ekor kanan sedikit panjang |
| z_n_trips | 0,00 | 1,00 | -1,11 | +4,06 | **+1,662** | **SANGAT RIGHT-SKEWED** — 75% punya trip sama |
| z_n_days_month | 0,00 | 1,00 | -2,98 | +1,47 | **-1,571** | **SANGAT LEFT-SKEWED** — mayoritas aktif >19 hari |
| is_weekend | 0,15 | 0,35 | 0 | 1 | +2,007 | Biner, sangat tidak seimbang (85% vs 15%) |
| is_commuter | 0,86 | 0,35 | 0 | 1 | -2,032 | Biner, dominasi commuter (86% vs 14%) |

---

## 🧪 STEP 2: UJI NORMALITAS (Kolmogorov-Smirnov)

### Objective
Menentukan apakah data berdistribusi normal → mempengaruhi pilihan metode clustering.

### Hipotesis
- **H0 (Null):** Data berdistribusi normal
- **H1 (Alternatif):** Data TIDAK berdistribusi normal
- **Threshold:** p-value < 0,05 → Tolak H0

### Hasil Uji KS pada 4 Fitur Kontinu

| Fitur | KS Statistic | p-value | Normal? | Alasan Deviasi |
|-------|------|---------|---------|---|
| z_tapIn_hour | 0,1875 | <2e-16 | ❌ | Distribusi BIMODAL (2 puncak: pagi 06:00 & sore 17:00) |
| z_duration_minutes | 0,0560 | <2e-16 | ❌ | Ekor distribusi lebih berat dari normal |
| z_n_trips | **0,3369** | <2e-16 | ❌ | **PALING TIDAK NORMAL** — fitur diskrit (75% nilai sama) |
| z_n_days_month | 0,2751 | <2e-16 | ❌ | Left-skewed — concentrasi pada hari aktif tinggi |

### 📌 Implikasi untuk Pemilihan Metode

```
Data TIDAK NORMAL (p < 0,05 untuk semua fitur)
        ↓
❌ K-Means TIDAK SESUAI
   Alasan: Mengasumsikan cluster spherical + 
           data berdistribusi normal

✅ GMM SESUAI
   Alasan: Memodelkan campuran distribusi Gaussian
           → dapat merepresentasikan distribusi kompleks
   Selain itu:
   • Memberikan soft clustering (probabilitas per cluster)
   • Lebih fleksibel terhadap bentuk & ukuran cluster
   • BIC built-in untuk seleksi K optimal
```

---

## 🔍 STEP 3: SELEKSI K OPTIMAL MENGGUNAKAN BIC

### Objective
Menentukan jumlah cluster yang optimal menggunakan Bayesian Information Criterion.

### Metodologi
- **Range K:** 2 sampai 12
- **Tipe model:** EII, VII, EEE, VVV (berbagai struktur kovarians)
- **Metrik:** BIC (semakin TINGGI/mendekati 0 semakin baik)
- **Formula:** BIC = -2×log-likelihood + k×ln(n)
  - Komponen likelihood: menghukum model yang fit buruk
  - Komponen penalty: menghukum kompleksitas model

### Hasil BIC per K (Model Terbaik)

| K | Model | BIC | nParam | Delta BIC | Interpretation |
|---|-------|-----|--------|-----------|---|
| 2 | EEE | -1.500.902 | 34 | — | Baseline |
| 3 | VII | -2.006.710 | 26 | **-505.807 ↓** | **Perbaikan besar** |
| 4 | VII | -1.893.450 | 35 | +113.260 ↑ | Perbaikan sedang |
| **5** | **VII** | **-1.734.938** | **44** | **+158.512 ↓** | **ELBOW POINT** ⭐ |
| 6 | VII | -1.659.992 | 53 | +74.946 ↑ | Perbaikan mulai melambat |
| 7 | VII | -1.596.508 | 62 | +63.485 ↑ | Masih positif |
| ... | ... | ... | ... | ... | Terus naik tapi melambat |

### Elbow Analysis

```
Delta BIC per penambahan K:
269.659 (2→3) ██████████  ← BESAR
113.260 (3→4) ████        ← SEDANG
158.512 (4→5) ██████      ← BESAR (masih signifikan)
 74.946 (5→6) ███         ← KECIL (mulai melambat) ← ELBOW!
 63.485 (6→7) ███
 75.303 (7→8) ███
```

### Keputusan: **K=5** Dipilih ✅

**Alasan:**
1. **Perbaikan signifikan dari K=4→5** (+158.512) vs K=5→6 (+74.946)
2. **Elbow point jelas** — perbaikan melambat setelah K=5
3. **Interpretasi bisnis jelas** — 5 segmen memiliki profil unik
4. **Balance cluster terbaik** (0,6007) — distribusi size merata
5. **Robustness** — tidak overfitting seperti K=6+

---

## 🎯 STEP 4: GAUSSIAN MIXTURE MODEL (GMM) FITTING

### Konfigurasi Model Final
- **Library:** mclust (R)
- **K:** 5 (dipilih dari BIC selection)
- **Model:** VII (Spherical, Unequal Volume)
- **Seed:** 12345 (reproducibility)

### Parameter Model (Mean & Proporsi per Cluster)

| Cluster | Proporsi | Mean z_tapIn | Mean z_duration | Mean z_n_trips | Mean z_n_days | is_weekend | is_commuter | **Label** |
|---------|----------|---|---|---|---|---|---|--|
| **C1** | 0,3669 (37%) | **+1,019** | +0,460 | -0,199 | +0,346 | 0,012 | 1,000 | **Commuter Sore** |
| **C2** | 0,0778 (8%) | +0,004 | +0,008 | **+2,589** | +0,835 | 0,063 | 0,988 | **Penumpang Intensif** |
| **C3** | 0,1348 (13%) | **-0,824** | +0,811 | +0,010 | +0,105 | 0,062 | 1,000 | **Commuter Pagi** |
| **C4** | 0,2776 (28%) | **-1,026** | -1,043 | -0,185 | +0,422 | 0,155 | 1,000 | **Commuter Pagi Dini** |
| **C5** | 0,1429 (14%) | +0,153 | +0,077 | -0,550 | **-2,261** | **0,596** | **0,002** | **Penumpang Kasual** |

### Interpretasi Parameter

**z-score POSITIF** → above average | **NEGATIF** → below average

#### Cluster 1 — **Commuter Sore** (37% — TERBESAR)
- **z_tapIn = +1,02** → Jam tap-in JAUH di atas rata-rata = **PULANG SORE/MALAM** (jam 18:10)
- **is_commuter = 1,0** → 100% adalah commuter reguler
- **is_weekend = 0,012** → Hanya 1,2% di weekend → dominasi hari kerja
- **z_duration = +0,46** → Durasi sedikit panjang (~84 menit)
- **Profile:** Pekerja yang pulang kantor pada sore/malam hari. Pola sangat konsisten (SD jam hanya 1,45).

#### Cluster 2 — **Penumpang Intensif** (8% — TERKECIL)
- **z_n_trips = +2,59** → Trip jml 2,59 SD ABOVE AVERAGE = **4,65 trip/hari** (2,5× lebih banyak!)
- **z_n_days = +0,83** → Hari aktif tinggi = **25,15 hari/bulan** (hampir setiap hari)
- **Profile:** Heavy users — berpindah lokasi sepanjang hari, kemungkinan kurir/shift worker. Pengguna PALING LOYAL.

#### Cluster 3 — **Commuter Pagi** (13%)
- **z_tapIn = -0,82** → Jam tap-in BELOW average = **PAGI BIASA** (jam 08:00)
- **z_duration = +0,81** → Durasi TERPANJANG (**93,8 menit** = 1,5+ jam)
- **is_commuter = 0,9999** → Hampir pasti pekerja kantoran
- **Profile:** Pekerja berangkat jam sibuk pagi dengan rute PALING JAUH. Pola sangat konsisten (SD jam minimal 1,18).

#### Cluster 4 — **Commuter Pagi Dini** (28%)
- **z_tapIn = -1,03** → Jam tap-in TERENDAH = **PAGI DINI** (jam 06:53)
- **z_duration = -1,04** → Durasi TERPENDEK (**41,6 menit**)
- **is_commuter = 1,0** → 100% commuter
- **is_weekend = 0,155** → 15,5% di weekend (lebih tinggi dari commuter afternoon)
- **Profile:** Pekerja shift pagi atau tinggal DEKAT tempat kerja. Berangkat sebelum jam sibuk.

#### Cluster 5 — **Penumpang Kasual** (14%)
- **is_commuter = 0,002** → **Hampir TIDAK ada commuter** (hanya 0,2%)
- **is_weekend = 0,596** → **60% perjalanan di weekend** → penumpang weekend/wisata
- **z_n_days = -2,26** → Hanya **5,49 hari/bulan** (PALING JARANG naik)
- **z_tapIn = +0,15** → Jam tersebar (SD tinggi 4,74 jam)
- **Profile:** Penumpang insidental, non-reguler. Mayoritas akhir pekan (wisatawan, rekreasi).

### Soft Clustering (Probabilitas Keanggotaan)

GMM memberikan probabilitas untuk SETIAP cluster, bukan hard assignment:

**Contoh:**
- Penumpang A: P(C1)=99%, P(C5)=1% → pasti Cluster 1
- Penumpang B: P(C4)=82%, P(C3)=15% → sebagian besar C4, sedikit ambigu
- Penumpang C: P(C5)=100% → completely certain Cluster 5

**Keuntungan:**
- Identifikasi observasi yang ambigu (di perbatasan cluster)
- Uncertainty quantification → membantu identifikasi data anomali
- Lebih informatif daripada hard clustering (K-Means)

---

## 📊 STEP 5: EXPLORATORY DATA ANALYSIS (EDA)

### 5.1 Distribusi Jam Tap-In (Overall)

**Pola BIMODAL yang sangat jelas:**

| Jam | Jumlah | % | Deskripsi |
|-----|--------|---|-----------|
| 05-06 | 29.813 | 17,7% | **PUNCAK PAGI DINI** |
| 07-08 | 33.252 | 19,8% | **PUNCAK PAGI** |
| 09-10 | 20.391 | 12,1% | Pagi lanjut |
| 11-15 | 7.483 | 4,5% | **LEMBAH SIANG** (aktivitas minimal) |
| 16-17 | 29.611 | 17,6% | Sore awal |
| 18-19 | 29.531 | 17,6% | **PUNCAK SORE** |
| 20-22 | 18.051 | 10,7% | Malam |

**Interpretasi:**
- Puncak pagi (06-08): 49,6% dari total → Berangkat kerja
- Lembah siang (11-15): 4,5% → Waktu kerja (di kantor)
- Puncak sore (16-19): 35,2% → Pulang kerja
- Rasio puncak/lembah: 88:1

### 5.2 Distribusi Hari dalam Seminggu

| Hari | Transaksi | % | Per Hari Rata-rata |
|------|-----------|---|---|
| Senin-Kamis | 120.046 | 71,4% | ~6.500/hari |
| Jumat | 23.562 | 14,0% | 23.562/hari (↓21%) |
| Sabtu | 8.596 | 5,1% | 8.596/hari (↓71%) |
| Minggu | 15.928 | 9,5% | 15.928/hari |

**Insight:** Penggunaan TransJakarta 2,4× lebih tinggi per hari di weekday dibanding weekend. Sabtu sangat sepi, Minggu lebih ramai (kemungkinan rekreasi/wisata).

### 5.3 Top 5 Koridor (Rute Terpopuler)

| Rank | Koridor | N | % | Avg Duration |
|------|---------|---|---|---|
| 1 | Matraman Baru - Ancol | 1.883 | 1,12% | 70,8 min |
| 2 | Blok M - Kota | 1.498 | 0,89% | 70,7 min |
| 3 | Pulo Gadung - Monas | 1.378 | 0,82% | 72,8 min |
| 4 | Kalideres - Bundaran HI | 1.249 | 0,74% | 72,4 min |
| 5 | Rusun Penjaringan - Penjaringan | 1.218 | 0,72% | 71,0 min |

**Insight:** Top 5 koridor = 5,5% dari total transaksi. Distribusi SANGAT merata → 222 koridor aktif dengan penumpang tersebar luas.

### 5.4 Top O-D Pair (Asal-Tujuan)

| Rank | Asal | Tujuan | N |
|------|------|--------|---|
| 1 | Rusun Kapuk Muara | Penjaringan | 460 |
| 2 | Garuda Taman Mini | BKN | 230 |
| 3 | Versailles | St. MRT Fatmawati | 138 |
| 4 | Gelora Bung Karno | Bundaran Senayan | 133 |
| 5 | S. Parman Podomoro | Jelambar | 131 |

**Insight:** O-D #1 = 460 (2× lebih besar dari #2). Menunjukkan penghuni Rusun Kapuk Muara sebagai heavy user dengan rute sangat konsisten menuju Penjaringan.

### 5.5 Commuter vs Non-Commuter

| Segmen | N Transaksi | % | Avg Trip/Hari | Avg Hari/Bulan |
|--------|---|---|---|---|
| Commuter | 143.952 | 85,6% | 2,10 | 20,1 |
| Non-Commuter | 24.180 | 14,4% | 1,17 | 4,5 |

**Insight:** 85,6% pengguna adalah commuter → TransJakarta eksklusif untuk perjalanan kerja. Non-commuter sangat jarang naik (4,5 hari/bulan = ~1 hari per minggu).

### 5.6 Durasi Perjalanan

| Statistik | Nilai |
|-----------|-------|
| Min | 15 menit |
| Q1 (25%) | 50 menit |
| Median | 70 menit |
| Q3 (75%) | 95 menit |
| Max | 180 menit (3 jam) |
| **IQR (50% tengah)** | **45 menit** |
| Mean | **71 menit** |
| SD | 28,1 menit |

**Insight:** Mayoritas perjalanan 50-95 menit. Rata-rata ≈ median → distribusi cukup simetris, tidak ada outlier ekstrem dominant.

---

## 🔗 STEP 6: ASSOCIATION RULE MINING (ARM)

### Objective
Menemukan pola asosiasi rute: "Jika penumpang naik di koridor A, kemungkinan tujuannya koridor B."

### Metodologi

| Parameter | Value | Penjelasan |
|-----------|-------|-----------|
| **Input** | Per-transaksi | Setiap transaksi = 1 "basket" dengan 2 item (koridor asal & tujuan) |
| **Algoritma** | FP-Growth | Efficient frequent pattern mining |
| **Min Support** | 0,2% | Pasangan harus muncul di ≥0,2% transaksi dalam cluster |
| **Min Confidence** | 15% | Jika A maka B harus ≥15% confidence |
| **Leverage Filter** | ≥ P85 (0,003459) | Hanya aturan bermakna, bukan kebetulan |
| **Analisis** | Per-cluster | Pola berbeda untuk setiap segmen penumpang |

### Metrik ARM

```
SUPPORT: Seberapa sering pola terjadi
  Support(A→B) = count(A,B) / total_transactions
  Contoh: 0,005 = 0,5% transaksi memiliki pola ini

CONFIDENCE: Kekuatan implikasi A→B
  Confidence(A→B) = count(A,B) / count(A)
  Contoh: 0,70 = dari yang naik di A, 70% pergi ke B

LIFT: Kekuatan asosiasi vs kebetulan
  Lift(A→B) = Confidence(A→B) / Support(B)
  Contoh: Lift=80 = pola ini 80× lebih sering dari acak!
  Lift=1 → tidak ada asosiasi (independent)
  Lift>1 → asosiasi positif kuat

LEVERAGE: Selisih kemungkinan A & B
  Mengukur sejauh mana A dan B bergantung
  Filter leverage ≥ P85 → hanya aturan "real" yang penting
```

### Hasil ARM: 56 Rules Total

| Cluster | Label | # Rules | Max Lift | Karakteristik |
|---------|-------|---------|----------|---|
| **C4** | Commuter Pagi Dini | 16 | 81,75 | Pagi → konsisten, banyak hub transit (Pulo Gebang, Kalimalang, Ciledug) |
| **C1** | Commuter Sore | 4 | 38,99 | **PALING SEDIKIT** — variasi rute pulang tinggi, sulit pattern |
| **C3** | Commuter Pagi | 8 | 69,33 | Pagi → berangkat pagi dini, rute BSD-Bintaro-Fatmawati dominan |
| **C5** | Penumpang Kasual | 8 | 51,60 | Weekend → hub Pulo Gadung, BSD-Bintaro rekreasi |
| **C2** | Penumpang Intensif | 20 | **95,88** ⭐ | **TERBANYAK** — heavy users sangat konsisten, lift tertinggi |

### Key Pattern: Rusun sebagai Sumber Heavy Users

**Dari 5 area rusun, ditemukan lift SANGAT TINGGI (63-96×):**

| Rusun | Rute | Lift | Confidence | Interpretasi |
|-------|------|------|-----------|---|
| Rusun Flamboyan (Cengkareng) | → Puri Kembangan | **95,88** | 71% | **LIFT TERTINGGI dari sem 56 rules!** |
| Rusun Penjaringan | ↔ Rusun Kapuk Muara | 63,39 | 56% | Koneksi antar rusun Penjaringan |
| Rusun Marunda | ↔ Pulo Gebang-Rorotan | 81,75 | 71% | Rute khusus penghuni rusun utara |
| Rusun Cipinang Muara | ↔ Jatinegara | - | - | (Data dalam cluster) |
| Rusun Kapuk Muara | → Penjaringan | 460 trip | 100% | **O-D pair TERKUAT** — penghuni sangat loyal |

**Insight:** Penghuni rusun adalah "anchor customers" — pengguna PALING reguler dengan rute PALING konsisten. Model mereka dapat diprediksi dengan accuracy sangat tinggi.

### Contoh Top Rules per Cluster (Simplified)

#### Cluster 4 (Commuter Pagi Dini) — Rule dengan Lift Tertinggi
```
Pulo Gebang - Rorotan → Rusun Marunda
  Support: 0,47%
  Confidence: 70,6%  ("Jika naik Pulo Gebang, 70% ke Rusun Marunda")
  Lift: 81,75×      (Pola ini 82× lebih sering dari acak!)
  Count: 113 transaksi
```

#### Cluster 2 (Penumpang Intensif) — Rule dengan Lift TERTINGGI (Semua)
```
Rusun Flamboyan ↔ Puri Kembangan
  Support: 0,35%
  Confidence: 71,3% (Dari Rusun Flamboyan, 71% ke Puri Kembangan)
  Lift: 95,88×      (TERTINGGI — rute ini near-deterministic!)
  Count: 57 transaksi

Interpretas: Penghuni Rusun Flamboyan bekerja/beraktivitas di Puri Kembangan
             dengan probabilitas 95% consistency.
```

#### Cluster 1 (Commuter Sore) — Hanya 4 Rules
```
Matraman Baru-Ancol ↔ PGC 1-Ancol
  Support: 0,54%
  Confidence: 84,9% (Dari PGC 1, 85% ke Matraman)
  Lift: 38,99×
  Count: 327 transaksi

Interpretasi: Meskipun cluster terbesar, pola rute pulang SANGAT beragam.
              Hanya beberapa rute tertentu yang sangat konsisten.
```

---

## 📋 STEP 7: EVALUASI MODEL

### Model Comparison: K=4 vs K=5 vs K=6

| Metrik | K=4 | K=5 | K=6 | Winner |
|--------|-----|-----|-----|--------|
| **Log-Likelihood** | -940.551 | -867.235 | -818.336 | K=6 ✓ (lebih baik fit) |
| **BIC (normalized)** | -11,190 | **-10,319** | -9,738 | **K=5 ✓** (balance optimal) |
| **Cluster Balance** | 0,4425 | **0,6007** | 0,3408 | **K=5 ✓✓** (TERBAIK) |
| **N Parameters** | 31 | 44 | 53 | K=4 ✓ (paling sederhana) |
| **Interpretability** | Good | **Excellent** ⭐ | Too complex | **K=5 ✓✓✓** |

### Cluster Balance Explained

**Balance Score** = (smallest cluster size) / (largest cluster size)

```
K=4 Balance: 0,4425
  → Ada cluster yang 2,3× lebih besar dari lainnya (imbalance)
  
K=5 Balance: 0,6007 ⭐ TERBAIK
  → Cluster terkecil (C2=8%) vs terbesar (C1=37%)
  → Rasio 37/8 = 4,65 (balanced untuk clustering)
  → Semua cluster cukup besar untuk interpretasi reliable
  
K=6 Balance: 0,3408
  → Ada cluster yang 2,9× lebih kecil
  → Cluster terlalu imbalanced (ada yang sangat kecil)
  → Cluster kecil tidak robust, mudah "noise"
```

### Final Decision: **K=5 OPTIMAL** ✅

**Reasoning:**
1. **BIC tidak optimal pada K=5**, tapi perbedaan with K=6 hanya 0,58 point
   sedangkan K=4→5 perbedaan 0,87 point (lebih signifikan)
2. **Cluster Balance JAUH LEBIH BAIK** pada K=5 (0,6007 vs 0,3408)
   → setiap cluster cukup substantive untuk actionable insights
3. **Elbow point jelas** — peningkatan BIC melambat setelah K=5
4. **Interpretasi bisnis sempurna** — 5 segmen memiliki profil unik & berbeda
5. **Tidak overfitting** — model tetap parsimony (44 parameters vs 53 untuk K=6)

---

## 💡 KEY INSIGHTS & FINDINGS

### 🎯 Insight 1: Dominasi Commuter (85,6%)
TransJakarta **BUKAN** transportasi rekreasi/wisata, tapi **COMMUTER TRANSPORTATION**.
- 3 cluster commuter terbesar (78,3%)
- Hanya 1 cluster kasual (14,3%)
- Implikasi: Optimasi berdasarkan kebutuhan pengguna kerja

### 🎯 Insight 2: Pola Bimodal Ekstrem (Pagi 49,6% + Sore 35,2%)
Distribusi perjalanan sangat terpusat pada dua jam sibuk.
- 06-08 (pagi): 49,6%
- 16-19 (sore): 35,2%
- 11-15 (siang): Hanya 4,5%
- **Implikasi:** Kebutuhan armada SANGAT BERBEDA per jam. Efisiensi armada bisa ditingkatkan dengan demand-responsive scheduling.

### 🎯 Insight 3: Segmentasi Berdasarkan DURASI & JAM (Bukan Demografi)
GMM mengidentifikasi 3 tipe commuter berdasarkan **when & how far**, bukan demografi:
- **Cluster 4** (28%): Jam PALING AWAL (06:53), durasi TERPENDEK (42 min) → near-home workers
- **Cluster 3** (14%): Jam biasa (08:00), durasi TERPANJANG (94 min) → far-commuters
- **Cluster 1** (37%): Jam pulang (18:10), durasi menengah (84 min) → return-home pattern

**Implikasi:** Service design harus accommodate kebutuhan spesifik jam/durasi, bukan asumsi "one-size-fits-all".

### 🎯 Insight 4: Heavy Users Sangat KONSISTEN (Lift 95,88×)
Penumpang Intensif (C2 — 8%) memiliki pola rute hampir deterministik (lift hingga 96×).
- Rule terbaik: Rusun Flamboyan → Puri Kembangan dengan lift 95,88× (==near 100% deterministic)
- Confidence 71,3% (if A, then B 71% of time)
- **Implikasi:** Model mereka dapat diprediksi, jadwal dapat dioptimalkan untuk mereka.

### 🎯 Insight 5: Weekend Penumpang Kasual BERBEDA TOTAL
Cluster 5 (Penumpang Kasual) adalah **ANOMALI** dari cluster lain:
- 59,6% di weekend (vs 1-16% cluster lain)
- Hanya 0,07% commuter (vs 98-100% cluster lain)
- 5,49 hari aktif/bulan (vs 20-25 cluster lain)
- Jam & rute TIDAK konsisten
- **Implikasi:** Mereka adalah segmen terpisah yang membutuhkan strategi marketing & pricing berbeda (promo weekend, paket wisata).

### 🎯 Insight 6: Commuter Pulang (C1) Lebih "Acak" daripada Commuter Berangkat
Commuter Sore (C1 — terbesar) hanya menghasilkan 4 rules asosiasi (terendah).
Commuter Pagi (C3+C4 gabung) menghasilkan 24 rules (terbanyak).
- **Why?** Saat berangkat, mayoritas orang punya **rute kerja fixed** (naik bus → tiba di kantor).
  Saat pulang, **banyak variasi** (bisa ke mall, singgah rumah teman, dll sebelum pulang).
- **Implikasi:** Prediksi rute return-home lebih sulit → perlu armada lebih fleksibel sore hari.

### 🎯 Insight 7: Rusun = Anchor of Demand
Penebaran penghuni rusun (Flamboyan, Penjaringan, Kapuk Muara, Marunda) menghasilkan rules dengan lift tertinggi (63-96×).
- Heavy users concentrate di area rusun
- Mereka adalah "sticky" customers (jarang berganti rute)
- **Implikasi:** Prioritaskan service quality & frekuensi di area rusun → ROI tertinggi.

### 🎯 Insight 8: Matraman Baru-Ancol adalah KORIDOR UNIVERSAL
Rute ini muncul di **4 dari 5 cluster** (C1, C3, C5, C2 semua) dengan jumlah transaksi terbanyak.
- Konektor utama antara Jakarta Utara (Ancol) dan Timur (Matraman)
- Digunakan pagi, sore, oleh semua tipe penumpang
- **Implikasi:** Koridor flagship yang harus ALWAYS prioritized untuk armada berkualitas & high frequency.

---

## 🛠️ HOW TO REPRODUCE

### Requirements
```
R 4.x+ (dengan packages: mclust, arules, dplyr, tidyr)
Python 3.8+ (untuk preprocessing opsional)
Data: data_clean.csv (April 2023 TransJakarta)
```

### Step-by-Step Reproduction

**1. Feature Engineering (R)**
```r
# Load & preprocess data
source("r-gmm/01_load_data.R")

# Create 6 features: z_tapIn_hour, z_duration, z_n_trips, z_n_days, is_weekend, is_commuter
source("r-gmm/02_feature_engineering.R")
# Output: feature matrix (168.132 x 6)
```

**2. Normality Testing (R)**
```r
source("r-gmm/03_normality_test.R")
# Output: hasil/03_normality_test.csv
# Result: Semua 4 fitur TIDAK normal (KS p < 2e-16)
# Conclusion: Use GMM, not K-Means
```

**3. BIC Selection (R)**
```r
source("r-gmm/04_bic_selection.R")
# Output: hasil/04_bic_all_models.csv, hasil/04_bic_best_per_k.csv
# Test K=2 to K=12, compute BIC untuk semua model type
# Result: Optimal K=5 (elbow point)
```

**4. GMM Fitting (R)**
```r
source("r-gmm/05_gmm_fitting.R")
# Model: K=5, type=VII, seed=12345
# Output: 
#   - hasil/05_gmm_model.rds (model object)
#   - hasil/05_gmm_parameters.csv (means & proportions)
#   - hasil/05_cluster_assignments.csv (hard labels)
#   - hasil/05_cluster_probabilities.csv (soft probabilities)
```

**5. Cluster Profiling (R)**
```r
source("r-gmm/06_cluster_profiling.R")
# Calculate cluster-wise statistics: mean jam, durasi, n_trips, n_days, %, weekend, commuter
# Output: hasil/06_cluster_labeled.csv, hasil/06_cluster_profiles.csv
# Assign labels: Commuter Pagi, Commuter Sore, Commuter Pagi Dini, Penumpang Intensif, Penumpang Kasual
```

**6. Model Evaluation (R)**
```r
source("r-gmm/07_evaluation.R")
# Compare K=4, K=5, K=6
# Metrics: Log-likelihood, BIC, Cluster balance
# Output: hasil/07_evaluation_scores.csv
# Decision: K=5 optimal
```

**7. Association Rule Mining (R)**
```r
source("r-gmm/08_visualisasi.R")
# Per-cluster FP-Growth: min_support=0.2%, min_confidence=15%
# Filter: leverage ≥ P85
# Output: 56 rules total (per cluster breakdown)
```

**8. Visualization Dashboard (Web)**
```bash
cd jakarta-viz
npm install
npm run dev
# Access at http://localhost:5173
# Dashboard includes:
#   - BIC selection curve
#   - Cluster profiles
#   - Hourly distributions
#   - Corridor density maps
#   - Top OD pairs
#   - ARM rules explorer
```

---

## 📁 Project Structure

```
transportasi4 halte/
│
├── 📊 Data Files (CSV)
│   ├── data_clean.csv                    (168K transaksi, 20 vars)
│   ├── data_koridor.csv                  (koridor reference)
│   ├── data_halte.csv                    (halte reference)
│   └── datacleancoba.csv                 (alternative clean data)
│
├── 📈 R Analysis Scripts (r-gmm/)
│   ├── 01_load_data.R                    → Load & basic cleaning
│   ├── 02_feature_engineering.R          → Create 6 features
│   ├── 03_normality_test.R               → K-S test (conclusion: NOT normal)
│   ├── 04_bic_selection.R                → Test K=2-12 (conclusion: K=5 optimal)
│   ├── 05_gmm_fitting.R                  → Fit GMM K=5, model VII
│   ├── 06_cluster_profiling.R            → Calculate means & labels
│   ├── 07_evaluation.R                   → Compare K=4,5,6
│   ├── 08_visualisasi.R                  → ARM analysis & visualizations
│   ├── alur_penelitian.md                (methodology doc)
│   ├── README.md
│   └── hasil/                            (outputs)
│       ├── 01_data_overview.csv
│       ├── 01_summary_stats.csv
│       ├── 02_feature_matrix.csv
│       ├── 02_feature_stats.csv
│       ├── 03_normality_test.csv
│       ├── 04_bic_all_models.csv
│       ├── 04_bic_best_per_k.csv
│       ├── 05_cluster_assignments.csv
│       ├── 05_cluster_probabilities.csv
│       ├── 05_gmm_model.rds
│       ├── 05_gmm_parameters.csv
│       ├── 06_cluster_labeled.csv
│       ├── 06_cluster_profiles.csv
│       ├── 07_evaluation_scores.csv
│
├── 🔗 ARM Analysis (r-arm/)
│   ├── 02_arm_percluster.R               (FP-Growth per cluster)
│   └── [56 rules output]
│
├── 🌐 Web Dashboard (jakarta-viz/)
│   ├── package.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx             (overview)
│   │   │   ├── ClusterAnalysis.jsx       (5 clusters profiled)
│   │   │   ├── MapExplorer.jsx           (geographic viz)
│   │   │   ├── RouteRecommendation.jsx   (ARM rules)
│   │   │   └── about/                    (methodology steps)
│   │   └── utils/constants.js            (config)
│   └── public/data/                      (JSON data files)
│       ├── bic_scores.json
│       ├── cluster_profiles.json
│       ├── hourly_distribution.json
│       ├── day_of_week.json
│       ├── top_corridors.json
│       ├── top_halte_stats.json
│       ├── top_od_pairs.json
│       ├── corridor_density.json
│       └── cluster_rules.json (56 rules)
│
└── 📄 Documentation
    ├── hasil analisis.txt               (comprehens main analysis doc)
    └── .gitignore                       (exclude CSV & generated files)
```

---

## 🚀 Quick Start

```bash
# 1. Clone & setup
git clone <repo>
cd transportasi4\ halte
python -m venv .venv && source .venv/bin/activate

# 2. Run R analysis pipeline
cd r-gmm
Rscript 01_load_data.R
Rscript 02_feature_engineering.R
Rscript 03_normality_test.R
Rscript 04_bic_selection.R
Rscript 05_gmm_fitting.R
Rscript 06_cluster_profiling.R
Rscript 07_evaluation.R
Rscript 08_visualisasi.R

# 3. Run ARM analysis
Rscript ../r-arm/02_arm_percluster.R

# 4. Launch web dashboard
cd ../jakarta-viz
npm install
npm run dev

# 5. View hasil analisis
cat ../hasil\ analisis.txt
```

---

## 📚 References & Methods

### GMM (Gaussian Mixture Model)
- **Library:** mclust (Fraley & Raftery, 2006)
- **Reason:** Data NOT normal, cluster berbeda ukuran
- **Model:** VII (spherical, unequal volume)
- **Advantage:** Soft clustering + BIC for model selection

### BIC (Bayesian Information Criterion)
- **Formula:** BIC = -2 log L + k log n
- **Interpretation:** Balance likelihood fit vs model complexity
- **Method:** Elbow detection for optimal K

### FP-Growth (Association Rule Mining)
- **Algorithm:** Han et al., 2000 — efficient frequent pattern mining
- **Parameters:** Support 0.2%, Confidence 15%, Leverage ≥ P85
- **Scope:** Per-cluster analysis (C1-C5 separately)

### Statistical Tests
- **Normality:** Kolmogorov-Smirnov test (p < 0.05 = not normal)
- **Cluster Balance:** Size ratio (smallest/largest)

---

## 📞 Contact & Questions

Untuk pertanyaan mengenai:
- **Metodologi:** Lihat `hasil analisis.txt` BAB 1-5
- **Hasil clustering:** Lihat `hasil analisis.txt` BAB 6-8
- **Insight & rekomendasi:** Lihat `hasil analisis.txt` BAB 11-12
- **Source code:** Lihat `r-gmm/` dan `r-arm/` directories
- **Visualisasi interaktif:** Buka `jakarta-viz/dashboard`

---

**Last Updated:** March 2026 | **Data Period:** April 2023 | **Status:** ✅ Complete Analysis
