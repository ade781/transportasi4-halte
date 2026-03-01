# ==============================================================================# STEP 2: Association Rule Mining GLOBAL (semua cross-corridor trip)
# ==============================================================================
# Pendekatan BARU: ARM dijalankan pada SEMUA 81K perjalanan lintas-koridor
# sekaligus (bukan per klaster kecil).
#
# Mengapa global?
#   - ARM per-klaster di klaster kecil (~6K trip) membuat rule dengan hanya
#     21-22 absolut trip lolos MIN_SUPPORT -> lift > 200, rule tidak bermakna
#   - Dengan 81K sebagai denominator, MIN_SUPPORT=0.001 mensyaratkan >= 81
#     trip absolut per rule -> rule jauh lebih solid
#
# Alur:
#   1. ARM global pada df_cross (n ~81K), post-filter count >= MIN_ABS_COUNT
#   2. Untuk setiap rule {LHS->RHS}, hitung distribusi klaster:
#      berapa trip dari klaster k yang cocok dengan rule ini
#   3. Output = satu baris per (rule x klaster) hanya jika klaster itu
#      punya >= MIN_COUNT_PER_CLUSTER trip untuk rule tersebut
#   Format output SAMA agar frontend tidak perlu berubah.
#
# Input   : hasil/01_all_data.csv
# Output  : hasil/02_rules_cl{k}.csv        (aturan per klaster)
#           hasil/02_rules_all.csv           (gabungan)
#           hasil/02_transaction_stats.csv   (statistik)
# ==============================================================================

cat("=============================================================\n")
cat("STEP 2: Association Rule Mining GLOBAL + Anotasi Klaster\n")
cat("=============================================================\n\n")

library(readr)
library(dplyr)
library(arules)

# ---------------------------------------------------------------------------
# PARAMETER
# ---------------------------------------------------------------------------
MIN_SUPPORT           <- 0.001  # >= 0.1% dari 81K = >= 81 trip absolut
MIN_CONFIDENCE        <- 0.30   # confidence >= 30%
MIN_ABS_COUNT         <- 80     # POST-FILTER: rule harus punya >= 80 trip global
MIN_COUNT_PER_CLUSTER <- 10     # rule masuk klaster hanya jika >= 10 trip di sana

cat("Parameter ARM:\n")
cat(sprintf("  min_support            : %.4f (%.2f%%)\n", MIN_SUPPORT, MIN_SUPPORT * 100))
cat(sprintf("  min_confidence         : %.2f (%.0f%%)\n", MIN_CONFIDENCE, MIN_CONFIDENCE * 100))
cat(sprintf("  min_abs_count (global) : %d trip\n", MIN_ABS_COUNT))
cat(sprintf("  min_per_cluster        : %d trip\n\n", MIN_COUNT_PER_CLUSTER))

# ---------------------------------------------------------------------------
# LOAD DATA
# ---------------------------------------------------------------------------
df_all   <- read_csv("hasil/01_all_data.csv", show_col_types = FALSE)
df_cross <- df_all %>% filter(is_cross == TRUE)

n_total <- nrow(df_all)
n_cross <- nrow(df_cross)

cat(sprintf("Total transaksi  : %s\n", format(n_total, big.mark = ".")))
cat(sprintf("Cross-corridor   : %s (%.1f%%) <- basis ARM\n\n",
            format(n_cross, big.mark = "."), 100 * n_cross / n_total))

# Statistik per klaster (untuk file output)
stats <- df_all %>%
    group_by(cluster, label) %>%
    summarise(
        n_total   = n(),
        n_cross   = sum(is_cross),
        pct_cross = round(100 * mean(is_cross), 1),
        .groups   = "drop"
    )

# ---------------------------------------------------------------------------
# ARM GLOBAL
# ---------------------------------------------------------------------------
cat("Membangun basket global dari semua cross-corridor trip...\n")

basket_list <- mapply(
    function(a, b) unique(c(a, b)),
    df_cross$corridorName,
    df_cross$tapOut_corridorName,
    SIMPLIFY = FALSE
)

trans_global <- as(basket_list, "transactions")
cat(sprintf("  Basket          : %d\n", length(trans_global)))
cat(sprintf("  Koridor unik    : %d item\n\n", length(itemLabels(trans_global))))

cat("Menjalankan apriori (global)...\n")
rules_global <- apriori(
    trans_global,
    parameter = list(
        supp   = MIN_SUPPORT,
        conf   = MIN_CONFIDENCE,
        minlen = 2,
        maxlen = 2
    ),
    control = list(verbose = FALSE)
)
cat(sprintf("  Rule sebelum filter : %d\n", length(rules_global)))

# ---------------------------------------------------------------------------
# KONVERSI KE DATA.FRAME + POST-FILTER
# ---------------------------------------------------------------------------
df_global        <- as(rules_global, "data.frame")
df_global$lhs    <- gsub("[{}]", "", labels(lhs(rules_global)))
df_global$rhs    <- gsub("[{}]", "", labels(rhs(rules_global)))
df_global$count_global <- as.integer(round(df_global$support * n_cross))

# Post-filter: minimal count absolut global
df_global <- df_global %>% filter(count_global >= MIN_ABS_COUNT)
cat(sprintf("  Rule setelah filter (>= %d trip) : %d\n\n", MIN_ABS_COUNT, nrow(df_global)))

if (nrow(df_glocat(sprintf("Lift global    ? min: %.1f | rata-rata: %.1f | max: %.1f\n",
            min(df_global$lift), mean(df_global$lift), max(df_global$lift)))
cat(sprintf("Support global ? min: %.3f%% | max: %.3f%%\n\n",
            min(df_global$support) * 100, max(df_global$support) * 100))

# ---------------------------------------------------------------------------
# ANOTASI KLASTER
# ---------------------------------------------------------------------------
cat("Menghitung distribusi klaster per rule...\n")

pair_cluster_counts <- df_cross %>%
    count(corridorName, tapOut_corridorName, cluster, name = "n_rule_cluster")

lhs_cluster_freq <- df_cross %>%
    count(corridorName, cluster, name = "n_lhs_cluster")

cluster_labels <- stats %>% select(cluster, cluster_label = label)

all_rules <- list()

for (i in seq_len(nrow(df_global))) {
    lhs_i <- df_global$lhs[i]
    rhs_i <- df_global$rhs[i]

    cluster_counts <- pair_cluster_counts %>%
        filter(corridorName == lhs_i, tapOut_corridorName == rhs_i) %>%
        left_join(cluster_labels, by = "cluster") %>%
        left_join(
            lhs_cluster_freq %>%
                filter(corridorName == lhs_i) %>%
                select(cluster, n_lhs_cluster),
            by = "cluster"
        ) %>%
        filter(n_rule_cluster >= MIN_COUNT_PER_CLUSTER)

    if (nrow(cluster_counts) == 0) next

    for (j in seq_len(nrow(cluster_counts))) {
        k       <- cluster_counts$cluster[j]
        lbl     <- cluster_counts$cluster_label[j]
        cnt     <- cluster_counts$n_rule_cluster[j]
        cnt_lhs <- coalesce(cluster_counts$n_lhs_cluster[j], 0L)
        n_cross_k <- stats$n_cross[stats$cluster == k]

        row_out <- df_global[i, ] %>%
            mutate(
                count         = as.integer(cnt),
                count_lhs     = as.integer(cnt_lhs),
                support       = round(cnt / n_cross_k, 6),
                cluster       = k,
                cluster_label = lbl
            ) %>%
            select(lhs, rhs, support, confidence, lift, count, count_lhs,
                   cluster, cluster_label)

        all_rules[[length(all_rules) + 1]] <- row_out
    }
}

if (length(all_rules) == 0) {
    stop("[ERROR] Tidak ada rule yang memiliki klaster. Kurangi MIN_COUNT_PER_CLUSTER.")
}

rules_all <- bind_rows(all_rules)
cat(sprintf("  Total baris (rule x klaster) : %d\n", nrow(rules_all)))
cat(sprintf("  Rule unik                    : %d\n",
            n_distinct(paste(rules_all$lhs, rules_all$rhs))))
cat(sprintf("  Klaster terwakili            : %s\n\n",
            paste(sort(unique(rules_all$cluster)), collapse = ", ")))

# ---------------------------------------------------------------------------
# OUTPUT PER KLASTER
# ---------------------------------------------------------------------------
for (k in sort(unique(rules_all$cluster))) {
    df_k <- rules_all %>% filter(cluster == k) %>% arrange(desc(lift))
    write_csv(df_k, sprintf("hasil/02_rules_cl%d.csv", k))
    cat(sprintf("  Klaster %d : %d aturan | lift %.1f?%.1f | sup %.3f?%.3f%%\n",
>% filter(cluster == k) %>% arrange(desc(lift))
    write_csv(df_k, sprintf("hasil/02_rules_cl%d.csv", k))
    cat(sprintf("  Klaster %d : %d aturan | lift %.1f–%.1f | sup %.3f–%.3f%%\n",
                k, nrow(df_k),
                min(df_k$lift), max(df_k$lift),
                min(df_k$support) * 100, max(df_k$support) * 100))
}

write_csv(rules_all, "hasil/02_rules_all.csv")
write_csv(stats,     "hasil/02_transaction_stats.csv")

summary_tbl <- rules_all %>%
    group_by(cluster, cluster_label) %>%
    summarise(
        n_rules   = n(),
        avg_lift  = round(mean(lift), 2),
        min_lift  = round(min(lift), 2),
        max_lift  = round(max(lift), 2),
        avg_sup   = round(mean(support) * 100, 3),
        min_count = min(count),
        .groups   = "drop"
    )

cat("\n=============================================================\n")
cat("Ringkasan per Klaster:\n")
cat("=============================================================\n")
print(as.data.frame(summary_tbl))
cat(sprintf("\nTotal baris (rule x klaster): %d\n", nrow(rules_all)))
cat(sprintf("Rule unik                   : %d\n",
            n_distinct(paste(rules_all$lhs, rules_all$rhs))))
cat("\n[OK] hasil/02_rules_cl{1-5}.csv\n")
cat("[OK] hasil/02_rules_all.csv\n")
cat("[OK] hasil/02_transaction_stats.csv\n")
cat("=============================================================\n")
cat("STEP 2 selesai.\n")
==========================================================\n")
cat("=============================================================\n")
cat("STEP 2 selesai. Total proses ARM: 5 per-klaster GMM\n")
cat("=============================================================\n")
