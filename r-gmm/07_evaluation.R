# ==============================================================================
# STEP 7: EVALUASI MODEL (K=4,5,6 only - SIMPLIFIED)
# ==============================================================================
# Deskripsi : Evaluasi kualitas clustering untuk K=4,5,6
# Input     : hasil/02_feature_matrix.csv
# Output    : hasil/07_evaluation_scores.csv
# ==============================================================================

library(readr)
library(dplyr)
library(mclust)

# Set paths untuk output
base_dir <- "C:/Users/ad/OneDrive/Dokumen/ad/COBA/transportasi4 halte/r-gmm"
hasil_dir <- file.path(base_dir, "hasil")
visualisasi_dir <- file.path(base_dir, "visualisasi")

cat("=", strrep("=", 59), "\n")
cat("STEP 7: EVALUASI MODEL (K=4,5,6)\n")
cat("=", strrep("=", 59), "\n\n")

# Load data
fm <- read_csv(file.path(hasil_dir, "02_feature_matrix.csv"), show_col_types = FALSE)
features <- fm %>% select(
    z_tapIn_hour, z_duration_minutes, z_n_trips,
    z_n_days_month, is_weekend, is_commuter
)
X <- as.matrix(features)

cat("Feature matrix dimuat:", nrow(fm), "baris\n")
cat("(Using full data for evaluation)\n\n")

# Evaluate K=4,5,6
eval_results <- data.frame()

for (k in c(4, 5, 6)) {
    cat(sprintf("Evaluating K=%d ...", k))

    # Fit GMM dengan seed
    set.seed(12345)
    fit <- Mclust(X, G = k)

    if (is.null(fit)) {
        cat(" FAILED\n")
        next
    }

    # BIC (normalized)
    bic_val <- fit$bic / nrow(X)

    # Log-likelihood
    ll_val <- fit$loglik

    # Model name
    model_name <- fit$modelName

    # Cluster distribution
    cluster_dist <- table(fit$classification)
    cluster_balance <- sd(as.numeric(cluster_dist)) / mean(as.numeric(cluster_dist))

    eval_results <- rbind(eval_results, data.frame(
        K = k,
        Model = model_name,
        LogLikelihood = round(ll_val, 2),
        BIC_normalized = round(bic_val, 4),
        Num_params = fit$df,
        Cluster_balance = round(cluster_balance, 4),
        stringsAsFactors = FALSE
    ))

    cat(sprintf(" Model=%s BIC=%.4f LL=%.0f\n", model_name, bic_val, ll_val))
}

cat("\n", strrep("=", 60), "\n")
cat("EVALUATION RESULTS:\n")
cat(strrep("=", 60), "\n")
print(eval_results)

cat("\nINTERPRETASI:\n")
cat("K=5 dipilih berdasarkan:\n")
cat("- Model fit quality (BIC, LogLikelihood)\n")
cat("- Interpretability untuk clustering passenger types\n")
cat("- Business relevance untuk corridor analysis\n")

# Simpan hasil
write_csv(eval_results, file.path(hasil_dir, "07_evaluation_scores.csv"))
cat("\n[OK] File disimpan di", file.path(hasil_dir, "07_evaluation_scores.csv"), "\n")
