import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SOSIncident } from '../../data/sosMockData';
import { useLanguage } from '../../context/LanguageContext';
import {
  Activity,
  RefreshCw,
  Navigation,
  Radio,
} from 'lucide-react';

interface InteractiveSOSMapProps {
  incidents: SOSIncident[];
  selectedIncident: SOSIncident | null;
  onSelectIncident: (inc: SOSIncident) => void;
  onDispatchResponder?: (incidentId: string) => void;
}

export const InteractiveSOSMap: React.FC<InteractiveSOSMapProps> = ({
  incidents,
  selectedIncident,
  onSelectIncident,
  onDispatchResponder,
}) => {
  const { t, formatTime } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker | L.Circle>>({});
  const responderMarkersRef = useRef<Record<string, L.Marker>>({});

  const [mapLayer, setMapLayer] = useState<'dark' | 'roadmap' | 'satellite' | 'hybrid'>('dark');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(formatTime(new Date()));

  // Filter local map view markers
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'Critical' | 'High' | 'Medium' | 'Resolved'>('All');

  // Auto Refresh timer (every 5s)
  useEffect(() => {
    let interval: any = null;
    if (autoRefresh) {
      interval = setInterval(() => {
        setLastRefreshedAt(formatTime(new Date()));
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Tile layer URLs
  const getTileUrl = () => {
    switch (mapLayer) {
      case 'roadmap':
        return 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
      case 'satellite':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      case 'hybrid':
        return 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png';
      case 'dark':
      default:
        return 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [17.385, 78.4744],
        zoom: 12,
        zoomControl: false,
      });

      L.tileLayer(getTileUrl(), {
        attribution: '&copy; OpenStreetMap & CartoDB',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map layer on selection change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapInstanceRef.current?.removeLayer(layer);
      }
    });

    L.tileLayer(getTileUrl(), {
      attribution: '&copy; OpenStreetMap & CartoDB',
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);
  }, [mapLayer]);

  // Sync Incidents and Responders onto Map
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Clear old markers
    Object.keys(markersRef.current).forEach((key) => {
      if (markersRef.current[key]) {
        markersRef.current[key].remove();
      }
    });
    markersRef.current = {};

    Object.keys(responderMarkersRef.current).forEach((key) => {
      if (responderMarkersRef.current[key]) {
        responderMarkersRef.current[key].remove();
      }
    });
    responderMarkersRef.current = {};

    const filteredIncidents = incidents.filter(
      (inc) => priorityFilter === 'All' || inc.priority === priorityFilter
    );

    filteredIncidents.forEach((inc) => {
      // Color coded marker based on priority
      let color = '#EF4444'; // Red for critical
      if (inc.priority === 'High') color = '#F97316'; // Orange
      if (inc.priority === 'Medium') color = '#EAB308'; // Yellow
      if (inc.priority === 'Resolved') color = '#10B981'; // Emerald

      const isSelected = selectedIncident?.id === inc.id;

      // Custom HTML Marker Icon
      const customHtml = `
        <div class="relative flex items-center justify-center cursor-pointer group">
          <div class="absolute w-8 h-8 rounded-full animate-ping opacity-75" style="background-color: ${color};"></div>
          <div class="w-7 h-7 rounded-full flex items-center justify-center text-black font-black text-[10px] shadow-lg border-2 ${
            isSelected ? 'border-white scale-125 z-30 ring-4 ring-[#C5A059]' : 'border-black'
          }" style="background-color: ${color};">
            ${inc.category === 'Medical' ? '🚑' : inc.category === 'Fire' ? '🔥' : inc.category === 'Flood' ? '🌊' : '🚨'}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: customHtml,
        className: 'custom-sos-marker',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([inc.lat, inc.lng], { icon: customIcon }).addTo(map);

      // Popup Content
      const popupHtml = `
        <div style="background-color: #0A0A0A; color: white; padding: 10px; border-radius: 12px; border: 1px solid #1F1F1F; min-width: 200px; font-family: sans-serif;">
          <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: ${color}; font-family: monospace;">
            ${inc.priority} PRIORITY • ${inc.category}
          </div>
          <div style="font-size: 13px; font-weight: 800; margin-top: 2px;">${inc.userName}</div>
          <div style="font-size: 11px; color: #9CA3AF; margin-top: 2px;">📍 ${inc.locationName}</div>
          <div style="font-size: 10px; color: #C5A059; margin-top: 4px; font-family: monospace;">📞 ${inc.userPhone}</div>
          <div style="margin-top: 8px; display: flex; gap: 6px;">
            <a href="https://www.google.com/maps?q=${inc.lat},${inc.lng}" target="_blank" style="background: #C5A059; color: black; font-weight: bold; font-size: 10px; padding: 4px 8px; border-radius: 6px; text-decoration: none; flex: 1; text-align: center;">Navigate</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { className: 'dark-leaflet-popup' });
      marker.on('click', () => {
        onSelectIncident(inc);
      });

      markersRef.current[inc.id] = marker;

      // Plot Responders for this incident
      inc.assignedResponders.forEach((resp) => {
        if (resp.lat && resp.lng) {
          const respIcon = L.divIcon({
            html: `
              <div class="w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[9px] shadow-md text-black font-black" title="${resp.name}">
                🛟
              </div>
            `,
            className: 'custom-responder-marker',
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });

          const respMarker = L.marker([resp.lat, resp.lng], { icon: respIcon }).addTo(map);
          respMarker.bindTooltip(`${resp.name} (${resp.etaMins}m ETA)`, { permanent: false });
          responderMarkersRef.current[`${inc.id}-${resp.id}`] = respMarker;
        }
      });
    });

    // Draw Heatmap Overlay circles if toggled
    if (showHeatmap) {
      filteredIncidents.forEach((inc) => {
        const circle = L.circle([inc.lat, inc.lng], {
          color: inc.priority === 'Critical' ? '#EF4444' : '#F97316',
          fillColor: inc.priority === 'Critical' ? '#EF4444' : '#F97316',
          fillOpacity: 0.25,
          radius: 1200,
        }).addTo(map);
        markersRef.current[`heat-${inc.id}`] = circle;
      });
    }
  }, [incidents, selectedIncident, priorityFilter, showHeatmap]);

  // Center on selected incident
  useEffect(() => {
    if (selectedIncident && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([selectedIncident.lat, selectedIncident.lng], 14, {
        duration: 1.2,
      });
    }
  }, [selectedIncident]);

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl overflow-hidden shadow-2xl relative flex flex-col h-[520px]">
      {/* Map Header Overlay Controls */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Priority Filter Pills */}
        <div className="flex items-center gap-1 bg-[#0A0A0A]/90 border border-[#1F1F1F] backdrop-blur-md p-1.5 rounded-2xl pointer-events-auto shadow-xl">
          {(['All', 'Critical', 'High', 'Medium', 'Resolved'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
                priorityFilter === p
                  ? p === 'Critical'
                    ? 'bg-red-600 text-white shadow-lg'
                    : p === 'High'
                    ? 'bg-orange-500 text-black shadow-lg'
                    : p === 'Medium'
                    ? 'bg-yellow-500 text-black shadow-lg'
                    : p === 'Resolved'
                    ? 'bg-emerald-500 text-black shadow-lg'
                    : 'bg-[#C5A059] text-black shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-[#1A1A1A]'
              }`}
            >
              {p === 'All' ? (t('allPriorities') || 'All') : p}
            </button>
          ))}
        </div>

        {/* Layer Controls & Heatmap Toggle */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Heatmap Toggle */}
          <button
            type="button"
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl border text-[10px] font-extrabold flex items-center gap-1.5 backdrop-blur-md transition-all shadow-xl ${
              showHeatmap
                ? 'bg-[#C5A059] text-black border-[#C5A059]'
                : 'bg-[#0A0A0A]/90 text-gray-300 border-[#1F1F1F] hover:bg-[#1A1A1A]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{t('heatmapOverlay') || 'Heatmap Overlay'}</span>
          </button>

          {/* Layer Selector */}
          <div className="flex items-center gap-1 bg-[#0A0A0A]/90 border border-[#1F1F1F] backdrop-blur-md p-1 rounded-2xl shadow-xl">
            {(['dark', 'roadmap', 'satellite', 'hybrid'] as const).map((layer) => (
              <button
                key={layer}
                type="button"
                onClick={() => setMapLayer(layer)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase transition-all ${
                  mapLayer === layer
                    ? 'bg-[#C5A059] text-black shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>

          {/* Auto Refresh Status */}
          <button
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`p-2 rounded-2xl border backdrop-blur-md transition-all shadow-xl ${
              autoRefresh
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : 'bg-[#0A0A0A]/90 text-gray-500 border-[#1F1F1F]'
            }`}
            title="Auto refresh every 5s"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Map Canvas Container */}
      <div ref={mapContainerRef} className="w-full h-full z-10 bg-[#050505]" />

      {/* Map Bottom Information Ribbon */}
      <div className="absolute bottom-3 left-3 right-3 z-20 pointer-events-none flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="bg-[#0A0A0A]/95 border border-[#1F1F1F] backdrop-blur-md px-4 py-2 rounded-2xl pointer-events-auto flex items-center gap-3 shadow-xl">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
            <Radio className="w-4 h-4 animate-pulse text-emerald-400" />
            <span>{t('liveGpsBeaconActive') || 'LIVE GPS Beacon Channel Active'}</span>
          </div>
          <span className="text-[10px] text-gray-500 font-mono border-l border-[#222] pl-3">
            {t('lastUpdated') || 'Last Updated'}: {lastRefreshedAt}
          </span>
        </div>

        {selectedIncident && (
          <div className="bg-[#0A0A0A]/95 border border-[#C5A059]/40 backdrop-blur-md px-4 py-2 rounded-2xl pointer-events-auto flex items-center justify-between gap-4 shadow-2xl w-full sm:w-auto">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
              <div>
                <h4 className="text-xs font-black text-white">{selectedIncident.userName}</h4>
                <p className="text-[10px] text-gray-400 font-mono">{selectedIncident.locationName}</p>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps?q=${selectedIncident.lat},${selectedIncident.lng}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1 bg-[#C5A059] text-black font-extrabold text-[10px] rounded-xl flex items-center gap-1 hover:bg-[#d1ad64] transition-colors"
            >
              <Navigation className="w-3 h-3" /> {t('oneClickNavigate') || 'One-Click Navigate'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
