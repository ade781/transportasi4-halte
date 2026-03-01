# ==============================================================================
# STEP 4: SELEKSI MODEL GMM DENGAN BIC
# ==============================================================================
# Deskripsi : Menjalankan GMM dengan berbagai K (2-12) dan model covariance
#             (EII, VII, EEE, VVV), lalu memilih K optimal berdasarkan BIC
# Input     : hasil/02_feature_matrix.csv
# Output    : hasil/04_bic_all_models.csv, hasil/04_bic_best_per_k.csv
# ==============================================================================

# -- Library --
library(readr)
library(dplyr)
library(mclust) # Untuk GMM / model-based clustering

# Set paths untuk output
base_dir <- "C:/Users/ad/OneDrive/Dokumen/ad/COBA/transportasi4 halte/r-gmm"
hasil_dir <- file.path(base_dir, "hasil")
visualisasi_dir <- file.path(base_dir, "visualisasi")

cat("=", strrep("=", 59), "\n")
cat("STEP 4: SELEKSI MODEL GMM DENGAN BIC\n")
cat("=", strrep("=", 59), "\n\n")

# -- Load feature matrix --
fm <- read_csv(file.path(hasil_dir, "02_feature_matrix.csv"), show_col_types = FALSE)
cat("Feature matrix dimuat:", nrow(fm), "baris\n\n")

# Ambil hanya kolom fitur (tanpa ID)
features <- fm %>% select(
    z_tapIn_hour, z_duration_minutes, z_n_trips,
    z_n_days_month, is_weekend, is_commuter
)
X <- as.matrix(features)

# ==============================================================================
# 4a. Jalankan Mclust dengan BIC
# ==============================================================================
cat("Menjalankan Mclust untuk K=2 hingga K=12...\n")
cat("Model types: EII (spherical, equal volume),\n")
cat("             VII (spherical, unequal volume),\n")
cat("             EEE (ellipsoidal, equal shape),\n")
cat("             VVV (ellipsoidal, varying shape)\n\n")

# Jalankan mclust - mengevaluasi BIC untuk berbagai model dan K
model_types <- c("EII", "VII", "EEE", "VVV")
K_range <- 2:12

mc <- mclustBIC(X, G = K_range, modelNames = model_types)

cat("BIC computation selesai.\n\n")

# -- Extract BIC values --
bic_matrix <- as.data.frame(mc[, ]) # Matrix: rows=K, cols=model types
bic_matrix$K <- K_range

# Reshape ke long format
bic_all <- data.frame()
for (model in model_types) {
    if (model %in% colnames(bic_matrix)) {
        tmp <- data.frame(
            K = K_range,
            ModelType = model,
            BIC = bic_matrix[[model]],
            stringsAsFactors = FALSE
        )
        bic_all <- rbind(bic_all, tmp)
    }
}

# Hitung LogLik dan nParam (estimasi)
# nParam untuk VVV: K*p + K*p*(p+1)/2 + (K-1) dimana p = ncol
p <- ncol(X)
bic_all <- bic_all %>%
    filter(!is.na(BIC)) %>%
    mutate(
        nParam = case_when(
            ModelType == "EII" ~ K * p + K + (K - 1),
            ModelType == "VII" ~ K * p + K + K + (K - 1),
            ModelType == "EEE" ~ K * p + p * (p + 1) / 2 + (K - 1),
            ModelType == "VVV" ~ K * p + K * p * (p + 1) / 2 + (K - 1),
            TRUE ~ NA_real_
        ),
        LogLik = (BIC + nParam * log(nrow(X))) / 2
    ) %>%
    arrange(K, ModelType)

cat("Tabel BIC semua model:\n")
print(as.data.frame(head(bic_all, 20)))
cat("...(showing first 20 rows out of", nrow(bic_all), ")\n")

# ==============================================================================
# 4b. Best model per K (BIC tertinggi = terbaik di mclust)
# ==============================================================================
bic_best <- bic_all %>%
    group_by(K) %>%
    filter(BIC == max(BIC, na.rm = TRUE)) %>%
    ungroup() %>%
    arrange(K)

cat("\nBest model per K (BIC tertinggi):\n")
print(bic_best)

# ==============================================================================
# 4c. BIC delta (perubahan BIC antar K berturutan)
# ==============================================================================
bic_best <- bic_best %>%
    mutate(BIC_delta = BIC - lag(BIC))

cat("\nBIC delta (perubahan BIC terhadap K sebelumnya):\n")
print(bic_best %>% select(K, ModelType, BIC, BIC_delta))

# ==============================================================================
# 4d. Pemilihan K optimal dengan Elbow Method pada kurva BIC
# ==============================================================================
# Logika Elbow Method pada BIC (mclust: BIC lebih tinggi = lebih baik):
#
#   BIC_delta = BIC(K) - BIC(K-1)   → laju peningkatan BIC
#   BIC_delta2 = delta(K) - delta(K-1)  → perubahan laju (second derivative)
#
#   Elbow point = titik di mana kurva BIC mulai "menekuk" (bending point)
#   → Diidentifikasi dari second derivative yang paling negatif,
#     artinya laju peningkatan BIC TURUN paling drastis.
#
#   Interpretasi:
#   - Delta2 sangat negatif → peningkatan BIC tiba-tiba melambat drastis
#     → SEBELUM titik ini adalah K yang masih memberikan perbaikan signifikan
#   - Setelah elbow, penambahan K hanya memberikan peningkatan marginal
#     → risiko overfitting tanpa keuntungan yang bermakna
#
# CATATAN: Berbeda dengan memilih "delta tertinggi" (yang SALAH),
# elbow method mencari TITIK BELOK di mana perbaikan mulai berkurang.

bic_deltas <- bic_best %>%
    filter(!is.na(BIC_delta)) %>%
    select(K, ModelType, BIC, BIC_delta) %>%
    mutate(
        BIC_delta2 = BIC_delta - lag(BIC_delta) # second derivative
    )

cat("\nAnalisis Elbow Method (Second Derivative):\n")
cat(strrep("-", 70), "\n")
cat(sprintf("  %-4s  %14s  %14s  %s\n", "K", "Delta BIC", "Delta2 BIC", "Interpretasi"))
cat(strrep("-", 70), "\n")
for (i in 1:nrow(bic_deltas)) {
    d <- bic_deltas[i, ]
    trend1 <- ifelse(d$BIC_delta > 0, "+", "-")
    if (is.na(d$BIC_delta2)) {
        interp <- "(baseline)"
    } else if (d$BIC_delta2 < -50000) {
        interp <- "<<< PENURUNAN DRASTIS (kandidat elbow)"
    } else if (d$BIC_delta2 < 0) {
        interp <- "< melambat"
    } else {
        interp <- "> akselerasi"
    }
    cat(sprintf(
        "  K=%2d  %+14.0f  %14s  %s\n",
        d$K, d$BIC_delta,
        ifelse(is.na(d$BIC_delta2), "NA", sprintf("%+.0f", d$BIC_delta2)),
        interp
    ))
}
cat(strrep("-", 70), "\n")

# Pilih elbow: K dengan second derivative paling negatif
# (penurunan laju paling besar = titik belok kurva)
elbow_row <- bic_deltas %>%
    filter(!is.na(BIC_delta2)) %>%
    filter(BIC_delta2 == min(BIC_delta2))

# K optimal = K tepat SEBELUM elbow (K yang masih mendapat peningkatan besar)
# karena elbow_row$K adalah K di mana peningkatan SUDAH melambat
elbow_k <- elbow_row$K - 1

# Jika K yang dipilih < 2 atau tidak valid, gunakan K dari elbow_row
if (elbow_k < 2 || !(elbow_k %in% bic_best$K)) {
    elbow_k <- elbow_row$K
}

best_overall <- bic_best %>% filter(K == elbow_k)
cat(sprintf(
    "\n>>> K optimal (Elbow Method): K=%d (model = %s, BIC = %.2f)\n",
    best_overall$K, best_overall$ModelType, best_overall$BIC
))
cat(sprintf(
    "    Second derivative paling negatif di K=%d (delta2 = %+.0f)\n",
    elbow_row$K, elbow_row$BIC_delta2
))
cat(sprintf(
    "    Artinya: dari K=%d ke K=%d, laju peningkatan BIC TURUN drastis\n",
    elbow_k, elbow_row$K
))
cat(sprintf("    → K=%d adalah titik terakhir dengan peningkatan signifikan\n", elbow_k))
cat("    → Setelah K ini, penambahan cluster = diminishing returns\n")
cat("\n    Catatan tambahan:\n")
cat("    Pemilihan K juga mempertimbangkan:\n")
cat("    1. Interpretabilitas  → 5 tipe penumpang yang bermakna secara bisnis\n")
cat("    2. Domain knowledge   → Pola commuter pagi/sore, kasual, intensif\n")
cat("    3. BIC + parsimony   → Model sesederhana mungkin dengan fit memadai\n")

# -- Simpan hasil --
write_csv(bic_all, file.path(hasil_dir, "04_bic_all_models.csv"))
write_csv(bic_best, file.path(hasil_dir, "04_bic_best_per_k.csv"))

cat("\n[OK] File disimpan di", file.path(hasil_dir, "04_bic_all_models.csv"), "\n")
cat("[OK] File disimpan di", file.path(hasil_dir, "04_bic_best_per_k.csv"), "\n")
