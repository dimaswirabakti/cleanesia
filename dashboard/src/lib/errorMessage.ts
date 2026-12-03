// Pesan galat Firebase berbahasa Indonesia. Galat mentah ("Firebase: Error (auth/...)")
// tidak ramah pengguna, jadi dipetakan lewat kode galatnya.

const PESAN: Record<string, string> = {
  "auth/invalid-email": "Format email tidak valid.",
  // Firebase memakai kode ini untuk email tidak terdaftar maupun sandi salah (proteksi enumerasi email)
  "auth/invalid-credential": "Email atau kata sandi salah.",
  "auth/wrong-password": "Email atau kata sandi salah.",
  "auth/user-not-found": "Email atau kata sandi salah.",
  "auth/missing-password": "Kata sandi belum diisi.",
  "auth/email-already-in-use": "Email ini sudah terdaftar. Silakan masuk.",
  "auth/weak-password": "Kata sandi terlalu lemah, minimal 6 karakter.",
  "auth/user-disabled": "Akun ini dinonaktifkan.",
  "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.",
  "auth/network-request-failed": "Tidak ada koneksi internet. Periksa jaringan lalu coba lagi.",
  "auth/popup-closed-by-user": "Jendela masuk ditutup sebelum selesai.",
  "auth/cancelled-popup-request": "Jendela masuk ditutup sebelum selesai.",
  "auth/popup-blocked": "Popup diblokir browser. Izinkan popup untuk situs ini.",
  "auth/account-exists-with-different-credential":
    "Email ini sudah terdaftar dengan metode masuk lain.",
  "permission-denied": "Kamu tidak punya izin untuk melihat data ini.",
  unavailable: "Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.",
};

/** Ubah galat Firebase jadi kalimat Indonesia; [fallback] dipakai bila kodenya tak dikenal. */
export function pesanError(e: unknown, fallback = "Terjadi kesalahan."): string {
  const { code, message } = (e ?? {}) as { code?: string; message?: string };
  if (code && PESAN[code]) return PESAN[code];
  // Cloud Functions membawa pesan Indonesia dari server (mis. "Khusus super admin.")
  if (code?.startsWith("functions/") && message) return message;
  return fallback;
}
