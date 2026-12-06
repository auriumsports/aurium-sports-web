'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { MapSchoolPoint } from '@/lib/schools-crm/types';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    L?: any;
  }
}

function loadLeaflet(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.L) return Promise.resolve();

  return new Promise((resolve, reject) => {
    if (!document.getElementById('leaflet-css-cdn')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css-cdn';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById('leaflet-js-cdn') as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', () => reject(new Error('Leaflet failed to load')));
      return;
    }

    const script = document.createElement('script');
    script.id = 'leaflet-js-cdn';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Leaflet failed to load'));
    document.body.appendChild(script);
  });
}

type BasemapKey = 'street' | 'topo' | 'satellite';

const ESRI_LAYERS: Record<BasemapKey, { label: string; url: string; attribution: string }> = {
  street: {
    label: 'Esri Street',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, HERE, Garmin, USGS',
  },
  topo: {
    label: 'Esri Topo',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom',
  },
  satellite: {
    label: 'Esri Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
};

function getMarkerColor(point: MapSchoolPoint): string {
  if (point.stage === 'OFFICIALLY_ONBOARDED') return '#16A34A';
  if (point.stage === 'MEETING_SCHEDULED' || point.stage === 'MEETING_REQUESTED') return '#EA580C';
  if (point.stage === 'EMAIL_SENT' || point.stage === 'FOLLOW_UP_SENT' || point.stage === 'REPLIED') return '#2563EB';
  if (point.category === 'sports_academy') return '#FBC108';
  if (point.email) return '#0D9488';
  return '#475569';
}

export function NepalEsriMap({
  points,
  totalMatched,
  truncated,
  loading,
  onSelectSchoolEmail,
}: {
  points: MapSchoolPoint[];
  totalMatched: number;
  truncated: boolean;
  loading: boolean;
  onSelectSchoolEmail: (point: MapSchoolPoint) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tileLayerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersLayerRef = useRef<any>(null);

  const [basemap, setBasemap] = useState<BasemapKey>('street');
  const [ready, setReady] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    let active = true;
    loadLeaflet()
      .then(() => {
        if (!active || !containerRef.current || mapRef.current || !window.L) return;
        const L = window.L;
        const map = L.map(containerRef.current, {
          center: [28.3949, 84.124],
          zoom: 7,
          preferCanvas: true,
        });
        const layerCfg = ESRI_LAYERS.street;
        tileLayerRef.current = L.tileLayer(layerCfg.url, {
          attribution: layerCfg.attribution,
          maxZoom: 18,
        }).addTo(map);
        markersLayerRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;
        setReady(true);
      })
      .catch(() => {
        // ignore
      });

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Switch Esri basemap
  useEffect(() => {
    if (!ready || !mapRef.current || !window.L) return;
    const L = window.L;
    if (tileLayerRef.current) {
      mapRef.current.removeLayer(tileLayerRef.current);
    }
    const cfg = ESRI_LAYERS[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 18,
    }).addTo(mapRef.current);
  }, [basemap, ready]);

  // Render filtered school points
  useEffect(() => {
    if (!ready || !mapRef.current || !markersLayerRef.current || !window.L) return;
    const L = window.L;
    const group = markersLayerRef.current;
    group.clearLayers();

    const bounds: [number, number][] = [];

    for (const pt of points) {
      if (typeof pt.lat !== 'number' || typeof pt.lng !== 'number') continue;
      bounds.push([pt.lat, pt.lng]);

      const color = getMarkerColor(pt);
      const marker = L.circleMarker([pt.lat, pt.lng], {
        radius: pt.category === 'sports_academy' ? 7 : 5,
        color: '#0B1210',
        weight: 1,
        fillColor: color,
        fillOpacity: 0.9,
      });

      const popupEl = document.createElement('div');
      popupEl.style.fontFamily = 'Manrope, sans-serif';
      popupEl.style.minWidth = '210px';
      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:13px;color:#0B1210;margin-bottom:3px;">${pt.name.replace(/</g, '&lt;')}</div>
        <div style="font-size:11px;color:#5B6470;margin-bottom:6px;">${pt.municipality}, ${pt.district} (${pt.province})</div>
        <div style="font-size:11px;margin-bottom:4px;"><strong>Category:</strong> ${pt.category.replace(/_/g, ' ')}</div>
        <div style="font-size:11px;margin-bottom:4px;"><strong>Stage:</strong> ${pt.stage.replace(/_/g, ' ')}</div>
        ${pt.email ? `<div style="font-size:11px;margin-bottom:4px;"><strong>Email:</strong> ${pt.email}</div>` : ''}
        ${pt.phone ? `<div style="font-size:11px;margin-bottom:8px;"><strong>Phone:</strong> ${pt.phone}</div>` : ''}
        <div style="display:flex;gap:6px;margin-top:6px;">
          <button data-compose="1" style="background:#FBC108;color:#0B1210;border:none;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">Compose Email</button>
          <a href="https://www.google.com/maps?q=${pt.lat},${pt.lng}" target="_blank" rel="noopener noreferrer" style="background:#0B1210;color:#fff;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:600;text-decoration:none;">Google Maps</a>
        </div>
      `;

      const btn = popupEl.querySelector('[data-compose="1"]');
      if (btn) {
        btn.addEventListener('click', () => onSelectSchoolEmail(pt));
      }

      marker.bindPopup(popupEl);
      marker.addTo(group);
    }

    if (bounds.length > 0 && bounds.length <= 1500) {
      try {
        mapRef.current.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
      } catch {
        // ignore fitBounds edge cases
      }
    }
  }, [points, ready, onSelectSchoolEmail]);

  return (
    <div className="bg-white rounded-2xl border border-[#E5E3DB] overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-[#E5E3DB] bg-[#F5F4EF]/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-[#0B1210]">
            Esri National Nepal Map
          </span>
          <span className="text-[#5B6470]">
            {loading
              ? 'Loading coordinates...'
              : `Showing ${points.length.toLocaleString()} of ${totalMatched.toLocaleString()} geocoded matches${truncated ? ' (narrow filters for full density)' : ''}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(['street', 'topo', 'satellite'] as BasemapKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setBasemap(key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                basemap === key
                  ? 'bg-[#0B1210] text-[#FBC108]'
                  : 'bg-white text-[#5B6470] border border-[#E5E3DB] hover:text-[#0B1210]'
              }`}
            >
              {ESRI_LAYERS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div ref={containerRef} className="w-full h-[540px] bg-[#E5E3DB]/40 z-0" />

      <div className="px-4 py-2.5 border-t border-[#E5E3DB] bg-white flex flex-wrap items-center gap-4 text-[11px] text-[#5B6470]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FBC108] border border-[#0B1210]" />
          Sports Academy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] border border-[#0B1210]" />
          Has Verified Email
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] border border-[#0B1210]" />
          Contacted / Replied
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C] border border-[#0B1210]" />
          Meeting Stage
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] border border-[#0B1210]" />
          Accepted / Onboarded
        </span>
      </div>
    </div>
  );
}
