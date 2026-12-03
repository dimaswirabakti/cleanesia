import { describe, expect, it } from "vitest";
import { pesanError } from "./errorMessage";

describe("pesanError", () => {
  it("memetakan kode auth ke bahasa Indonesia", () => {
    const e = { code: "auth/invalid-email", message: "Firebase: Error (auth/invalid-email)." };
    expect(pesanError(e)).toBe("Format email tidak valid.");
  });

  it("email tidak terdaftar dan sandi salah memberi pesan sama", () => {
    expect(pesanError({ code: "auth/user-not-found" })).toBe(
      pesanError({ code: "auth/invalid-credential" }),
    );
  });

  it("meneruskan pesan server dari Cloud Functions", () => {
    const e = { code: "functions/permission-denied", message: "Khusus super admin." };
    expect(pesanError(e)).toBe("Khusus super admin.");
  });

  it("memakai fallback untuk kode tak dikenal dan nilai bukan galat", () => {
    expect(pesanError({ code: "auth/aneh", message: "Firebase: Error" }, "Gagal.")).toBe("Gagal.");
    expect(pesanError(null, "Gagal.")).toBe("Gagal.");
    expect(pesanError(new Error("x"))).toBe("Terjadi kesalahan.");
  });
});
