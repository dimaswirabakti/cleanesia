"use client";
import { useEffect, useState } from "react";
import { getDownloadURL, ref } from "firebase/storage";
import { storage } from "@/lib/firebase";

type PhotoState = { url: string | null; loading: boolean; error: boolean };

/** Foto laporan ada di Storage pada reports/{id}.jpg; diunggah ponsel terpisah dari dokumen laporan. */
export function useReportPhoto(id: string | null): PhotoState {
  const [state, setState] = useState<PhotoState>({
    url: null,
    loading: true,
    error: false,
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (!cancelled) setState({ url: null, loading: true, error: false });
      try {
        const url = await getDownloadURL(ref(storage, `reports/${id}.jpg`));
        if (!cancelled) setState({ url, loading: false, error: false });
      } catch (e) {
        // object-not-found = foto belum/tidak diunggah (bukan galat)
        const notFound = (e as { code?: string }).code === "storage/object-not-found";
        if (!cancelled) setState({ url: null, loading: false, error: !notFound });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return state;
}
