/**
 * Shared constants for TransJKT Navigator
 * Thesis: "Penerapan GMM dan Association Rule Mining untuk
 *          Analisa Pola Mobilitas Penumpang TransJakarta"
 */

// GMM cluster colors (hex) — sesuai 5 klaster output K=5 VVV GMM
export const CLUSTER_COLORS_HEX = {
    'Commuter Pagi Dini': '#6366f1',  // indigo  — avg jam 06:00, 14.46%
    'Commuter Sore': '#f59e0b',  // amber   — avg jam 18:17, 36.26%
    'Commuter Pagi': '#10b981',  // emerald — avg jam 07:55, 25.25%
    'Penumpang Kasual': '#ef4444',  // red     — avg jam 13:38, 14.35%
    'Penumpang Intensif': '#8b5cf6',  // violet  — avg jam 12:04,  9.68%
}

// GMM cluster colors (RGB array) untuk deck.gl layers
export const CLUSTER_COLORS_RGB = {
    'Commuter Pagi Dini': [99, 102, 241],
    'Commuter Sore': [245, 158, 11],
    'Commuter Pagi': [16, 185, 129],
    'Penumpang Kasual': [239, 68, 68],
    'Penumpang Intensif': [139, 92, 246],
}

// Deskripsi singkat setiap klaster (untuk tooltip / penjelasan akademis)
export const CLUSTER_DESCRIPTIONS = {
    'Commuter Pagi Dini': 'Commute sangat pagi (±06:00). 100% commuter, frekuensi tinggi, durasi ~40 mnt. Aktif akhir pekan.',
    'Commuter Sore': 'Klaster terbesar (36.26%). Jam pulang sore (±18:17). Jarang akhir pekan. Durasi terlama ~84 mnt.',
    'Commuter Pagi': 'Commuter pagi standar (±07:55). Hampir semua commuter (99.99%). Frekuensi 2.06 trip/hari.',
    'Penumpang Kasual': 'Non-commuter pola acak. 59.53% akhir pekan. Aktif ~5.49 hari/bulan. Frekuensi rendah.',
    'Penumpang Intensif': 'Power user: 4.02 trip/hari, 25.69 hari/bulan. 100% commuter. Koridor favorit: Tanah Abang–Kebayoran Lama.',
}

// Map tile style (CartoDB Dark Matter — no API key required)
export const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'

// OSRM endpoint untuk routing jalan
export const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving'

// Label & warna untuk level kepadatan
export const DENSITY_CONFIG = {
    'Sangat Padat': { color: '#ef4444', desc: 'Hindari jam ini, cari alternatif' },
    'Padat': { color: '#f59e0b', desc: 'Agak padat, pertimbangkan alternatif' },
    'Normal': { color: '#10b981', desc: 'Kepadatan normal, direkomendasikan' },
}
