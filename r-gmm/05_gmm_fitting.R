# ==============================================================================
# STEP 5: FITTING GMM FINAL (K=5, AUTO MODEL SELECTION)
# ==============================================================================
# Deskripsi : Fit GMM final dengan K=5 komponen, model selection otomatis
#             menggunakan Mclust dengan BIC. Algoritma EM untuk clustering.
# Input     : hasil/02_feature_matrix.csv
# Output    : hasil/05_cluster_assignments.csv, hasil/05_cluster_probabilities.csv,
#             hasil/05_gmm_parameters.csv
# ==============================================================================

# -- Library --
library(readr)
library(dplyr)
library(mclust)

# Set paths untuk output
base_dir <- "C:/Users/ad/OneDrive/Dokumen/ad/COBA/transportasi4 halte/r-gmm"
hasil_dir <- file.path(base_dir, "hasil")
visualisasi_dir <- file.path(base_dir, "visualisasi")

cat("=", strrep("=", 59), "\n")
cat("STEP 5: FITTING GMM FINAL (K=5, AUTO MODEL SELECTION)\n")
cat("=", strrep("=", 59), "\n\n")

# -- Load feature matrix --
fm <- read_csv(file.path(hasil_dir, "02_feature_matrix.csv"), show_col_types = FALSE)
cat("Feature matrix dimuat:", nrow(fm), "baris\n\n")

features <- fm %>% select(
    z_tapIn_hour, z_duration_minutes, z_n_trips,
    z_n_days_month, is_weekend, is_commuter
)
X <- as.matrix(features)

# ==============================================================================
# 5a. Fit GMM dengan K=5, model VVV
# ==============================================================================
cat("Fitting GMM: K=5, model=VVV...\n")
cat("  Algoritma: Expectation-Maximization (EM)\n")
cat("  Inisialisasi: hierarchical agglomerative clustering (default mclust)\n\n")

# ==============================================================================
# 5a. Fit GMM dengan K=5, model selection otomatis
# ==============================================================================
cat("Fitting GMM: K=5 dengan model selection otomatis...\n")
cat("  Algoritma: Expectation-Maximization (EM)\n")
cat("  Model selection: Mclust auto-select dengan BIC\n\n")

set.seed(12345)
gmm_fit <- Mclust(X, G = 5)

cat("Model fitting selesai.\n")
cat("  Selected model:", gmm_fit$modelName, "\n")
cat("  Log-likelihood:", round(gmm_fit$loglik, 2), "\n")
cat("  BIC           :", round(gmm_fit$bic, 2), "\n")
cat("  Jumlah param  :", gmm_fit$df, "\n\n")

# ==============================================================================
# 5b. Distribusi Cluster
# ==============================================================================
cluster_dist <- table(gmm_fit$classification)
cat("Distribusi cluster:\n")
for (cl in names(cluster_dist)) {
    pct <- round(cluster_dist[cl] / sum(cluster_dist) * 100, 2)
    cat(sprintf("  Cluster %s: %6d observasi (%5.2f%%)\n", cl, cluster_dist[cl], pct))
}
cat(sprintf("  Total    : %6d\n\n", sum(cluster_dist)))

# ==============================================================================
# 5c. Parameter GMM (mean, mixing proportion)
# ==============================================================================
cat("Mixing proportions (pi_k):\n")
for (k in 1:5) {
    cat(sprintf("  Cluster %d: %.4f\n", k, gmm_fit$parameters$pro[k]))
}

cat("\nCluster means:\n")
means_df <- as.data.frame(t(gmm_fit$parameters$mean))
colnames(means_df) <- colnames(X)
means_df$cluster <- 1:5
print(means_df)

# ==============================================================================
# 5d. Simpan cluster assignments
# ==============================================================================
assignments <- data.frame(
    obs_id = 1:nrow(X),
    cluster = gmm_fit$classification
)
assignments <- cbind(assignments, as.data.frame(X))

# ==============================================================================
# 5e. Simpan probabilitas posterior (dalam persen, 2 desimal)
# ==============================================================================
probs <- as.data.frame(round(gmm_fit$z * 100, 2))
colnames(probs) <- paste0("prob_cl", 1:5)
probs$cluster <- gmm_fit$classification

# ==============================================================================
# 5f. Parameter GMM untuk laporan
# ==============================================================================
params <- data.frame(
    cluster = 1:5,
    proportion = gmm_fit$parameters$pro,
    stringsAsFactors = FALSE
)
params <- cbind(params, t(gmm_fit$parameters$mean))

# -- Simpan hasil --
write_csv(assignments, file.path(hasil_dir, "05_cluster_assignments.csv"))
write_csv(probs, file.path(hasil_dir, "05_cluster_probabilities.csv"))
write_csv(params, file.path(hasil_dir, "05_gmm_parameters.csv"))

cat("\n[OK] File disimpan di", file.path(hasil_dir, "05_cluster_assignments.csv"), "\n")
cat("[OK] File disimpan di", file.path(hasil_dir, "05_cluster_probabilities.csv"), "\n")
cat("[OK] File disimpan di", file.path(hasil_dir, "05_gmm_parameters.csv"), "\n")

# Simpan model object untuk digunakan step selanjutnya
saveRDS(gmm_fit, file.path(hasil_dir, "05_gmm_model.rds"))
cat("[OK] Model RDS disimpan di", file.path(hasil_dir, "05_gmm_model.rds"), "\n")
