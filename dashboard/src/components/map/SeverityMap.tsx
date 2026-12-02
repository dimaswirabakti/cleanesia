"use client";
import { useEffect, useRef, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  Rectangle,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cellBounds, cellCenter } from "@/lib/geo";
import { cellVisual } from "@/lib/cellVisual";
import { overviewOpacity } from "@/lib/overviewOpacity";
import type { Cell } from "@/lib/types";

const DEFAULT_CENTER: [number, number] = [-8.025, 110.332];

const OVERVIEW_PANE = "overviewMarkers";
const OVERVIEW_RADIUS_PX = 7;

/**
 * Penanda bulat berukuran tetap (dalam piksel) di tengah tiap sel. Saat zoom
 * jauh, kotak sel asli (~111 m) tak terlihat, jadi penanda ini memberi tahu
 * bahwa di area itu sudah ada laporan. Memudar saat zoom mendekat; kotak asli
 * tidak diubah. Hanya visual: tidak menangkap klik.
 */
function OverviewMarkers({ cells }: { cells: Cell[] }) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  // Pane sendiri supaya opasitas (dan transisinya) berlaku ke seluruh penanda sekaligus.
  const [paneName] = useState(() => {
    const p = map.getPane(OVERVIEW_PANE) ?? map.createPane(OVERVIEW_PANE);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    p.style.zIndex = "450"; // di atas kotak sel (overlayPane 400)
    p.style.pointerEvents = "none";
    p.style.opacity = String(overviewOpacity(map.getZoom()));
    p.style.transition = reduceMotion ? "none" : "opacity 300ms ease";
    return OVERVIEW_PANE;
  });

  useMapEvents({
    zoomanim: (e) => setZoom(e.zoom), // mulai memudar bersamaan dengan animasi zoom
    zoomend: () => setZoom(map.getZoom()),
  });

  useEffect(() => {
    const pane = map.getPane(paneName);
    if (pane) pane.style.opacity = String(overviewOpacity(zoom));
  }, [map, paneName, zoom]);

  return (
    <>
      {cells.map((c) => {
        const { lat, lng } = cellCenter(c.cellId);
        const v = cellVisual(c.latestSeverity, c.latestReportAt);
        return (
          <CircleMarker
            key={c.cellId}
            center={[lat, lng]}
            radius={OVERVIEW_RADIUS_PX}
            pane={paneName}
            interactive={false}
            pathOptions={{
              color: "#ffffff",
              weight: 1.5,
              opacity: 0.9,
              fillColor: v.fillColor,
              // lebih pekat dari kotak (yang besar) karena penandanya kecil; sel lama tetap lebih redup
              fillOpacity: Math.min(1, v.fillOpacity + 0.25),
            }}
          />
        );
      })}
    </>
  );
}

function FitToCells({ cells }: { cells: Cell[] }) {
  const map = useMap();
  const didFit = useRef(false);
  useEffect(() => {
    if (didFit.current || cells.length === 0) return;
    const pts: [number, number][] = [];
    for (const c of cells) {
      const b = cellBounds(c.cellId);
      pts.push([b.latLo, b.lngLo], [b.latHi, b.lngHi]);
    }
    map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 16 });
    didFit.current = true;
  }, [cells, map]);
  return null;
}

export default function SeverityMap({
  cells,
  selectedCellId,
  onSelectCell,
  overview = false,
}: {
  cells: Cell[];
  selectedCellId: string | null;
  onSelectCell: (cell: Cell) => void;
  /** Tampilkan penanda ringkasan saat zoom jauh (dipakai di halaman Peta). */
  overview?: boolean;
}) {
  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={13}
      zoomControl={false}
      className='h-full w-full'>
      <TileLayer
        url='https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        attribution='&copy; OpenStreetMap'
        className='cleanesia-tiles'
      />
      <ZoomControl position='bottomright' />
      <FitToCells cells={cells} />
      {overview && <OverviewMarkers cells={cells} />}
      {cells.map((c) => {
        const b = cellBounds(c.cellId);
        const v = cellVisual(c.latestSeverity, c.latestReportAt);
        const selected = c.cellId === selectedCellId;
        return (
          <Rectangle
            key={c.cellId}
            bounds={[
              [b.latLo, b.lngLo],
              [b.latHi, b.lngHi],
            ]}
            pathOptions={{
              color: selected ? "#0f8a7e" : "rgba(0,0,0,0.26)",
              weight: selected ? 2.5 : 0.5,
              fillColor: v.fillColor,
              fillOpacity: v.fillOpacity,
            }}
            eventHandlers={{ click: () => onSelectCell(c) }}
          />
        );
      })}
    </MapContainer>
  );
}
