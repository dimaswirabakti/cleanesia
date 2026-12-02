// Penanda ringkasan di peta: kotak sel (~111 m) terlalu kecil saat zoom jauh,
// jadi diberi penanda bulat berukuran tetap yang memudar saat kotak mulai terlihat.
// Kotak sel baru ±12 px di zoom 14 dan ±24 px di zoom 15 (lintang ~-8°).

/** Penanda tampil penuh sampai zoom ini. */
export const OVERVIEW_FULL_UNTIL_ZOOM = 13;
/** Penanda sudah hilang sepenuhnya mulai zoom ini. */
export const OVERVIEW_GONE_AT_ZOOM = 15;

/** Opasitas penanda (0..1) untuk level zoom Leaflet tertentu; turun linear di antara dua batas. */
export function overviewOpacity(zoom: number): number {
  if (zoom <= OVERVIEW_FULL_UNTIL_ZOOM) return 1;
  if (zoom >= OVERVIEW_GONE_AT_ZOOM) return 0;
  return (
    (OVERVIEW_GONE_AT_ZOOM - zoom) /
    (OVERVIEW_GONE_AT_ZOOM - OVERVIEW_FULL_UNTIL_ZOOM)
  );
}
