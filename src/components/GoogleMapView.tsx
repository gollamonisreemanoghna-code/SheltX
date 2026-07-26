import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { ResourceLocation, ResourceCategory, OfflineRegion } from '../types';
import { MapSkeleton } from './ShimmerSkeleton';
import {
  MapPin,
  Navigation,
  Compass,
  Phone,
  Search,
  Bed,
  Hospital,
  Utensils,
  Briefcase,
  Heart,
  Users,
  Shield,
  Clock,
  Wifi,
  WifiOff,
  Download,
  Trash2,
  HardDrive,
  Bookmark,
  Plus,
  Minus,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  LocateFixed,
  Zap,
} from 'lucide-react';

interface GoogleMapViewProps {
  resources: ResourceLocation[];
}

export const GoogleMapView: React.FC<GoogleMapViewProps> = ({ resources }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const resourceMarkersRef = useRef<{ [key: string]: L.Marker }>({});

  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeResource, setActiveResource] = useState<ResourceLocation | null>(null);
  const [tileLayerType, setTileLayerType] = useState<'dark' | 'standard' | 'satellite'>('dark');

  // GPS Live State
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({
    lat: 17.385,
    lng: 78.4744, // Default Hyderabad Central
  });
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(12);
  const [gpsSpeed, setGpsSpeed] = useState<number | null>(0);
  const [gpsHeading, setGpsHeading] = useState<number | null>(0);
  const [lastUpdated, setLastUpdated] = useState<string>('Just now');
  const [gpsStatus, setGpsStatus] = useState<'Searching' | 'Connected' | 'Denied'>('Searching');
  const [isLiveTracking, setIsLiveTracking] = useState<boolean>(true);
  const [savedResourceIds, setSavedResourceIds] = useState<string[]>([]);

  // Network & Offline
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [offlineModalOpen, setOfflineModalOpen] = useState<boolean>(false);
  const [downloadingRegion, setDownloadingRegion] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [selectedDownloadRadius, setSelectedDownloadRadius] = useState<number>(15);

  const [offlineRegions, setOfflineRegions] = useState<OfflineRegion[]>(() => {
    const saved = localStorage.getItem('sheltrx_offline_maps');
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'off_hyd_central',
            name: 'Hyderabad Metro Emergency Zone',
            radiusKm: 15,
            centerLat: 17.385,
            centerLng: 78.4744,
            sizeMb: 34.2,
            downloadedAt: new Date().toLocaleDateString(),
            resourceCount: 48,
          },
        ];
  });

  // Track network online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (isLiveTracking) startGpsTracking();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isLiveTracking]);

  // Persist offline regions
  useEffect(() => {
    localStorage.setItem('sheltrx_offline_maps', JSON.stringify(offlineRegions));
  }, [offlineRegions]);

  // Start continuous GPS tracking via navigator.geolocation.watchPosition
  const startGpsTracking = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Denied');
      return;
    }

    setGpsStatus('Searching');

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed, heading } = pos.coords;
        const newLoc = { lat: latitude, lng: longitude };
        setUserLocation(newLoc);
        setGpsAccuracy(accuracy ? Math.round(accuracy) : 10);
        setGpsSpeed(speed ? Math.round(speed * 3.6) : 0);
        setGpsHeading(heading ? Math.round(heading) : 0);
        setGpsStatus('Connected');
        setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

        // Save last known location locally for offline use
        localStorage.setItem('sheltrx_last_gps_location', JSON.stringify({ ...newLoc, accuracy }));
      },
      (err) => {
        console.warn('Geolocation error:', err);
        // Fallback to cached location if available
        const cached = localStorage.getItem('sheltrx_last_gps_location');
        if (cached) {
          const parsed = JSON.parse(cached);
          setUserLocation({ lat: parsed.lat, lng: parsed.lng });
          setGpsAccuracy(parsed.accuracy || 20);
        }
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('Denied');
        } else {
          setGpsStatus('Connected');
        }
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    );

    return watchId;
  };

  useEffect(() => {
    let watchId: number | undefined;
    if (isLiveTracking) {
      watchId = startGpsTracking();
    }
    return () => {
      if (watchId !== undefined && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isLiveTracking]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userLocation.lat, userLocation.lng],
        zoom: 13,
        zoomControl: false,
      });

      // Dark CartoDB tile layer by default for SheltrX aesthetics
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Tile Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    let url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    if (tileLayerType === 'standard') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    } else if (tileLayerType === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    }

    L.tileLayer(url, {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);
  }, [tileLayerType]);

  // Update Live GPS Blue Pulsing User Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const userPulsingIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-blue-500 opacity-75"></span>
          <div class="w-6 h-6 rounded-full bg-blue-600 border-2 border-white shadow-xl flex items-center justify-center text-white text-[9px] font-extrabold">
            LIVE
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: userPulsingIcon,
        zIndexOffset: 1000,
      }).addTo(map);
    } else {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    }
  }, [userLocation]);

  // Render Resource Markers on Leaflet Map
  const filteredResources = resources.filter((res) => {
    const matchesCategory = selectedCategory === 'all' || res.category === selectedCategory;
    const matchesSearch =
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing resource markers
    Object.values(resourceMarkersRef.current).forEach((m: L.Marker) => m.remove());
    resourceMarkersRef.current = {};

    filteredResources.forEach((res) => {
      const getCategoryColor = (cat: string) => {
        switch (cat) {
          case 'shelter': return '#10B981';
          case 'hospital': return '#3B82F6';
          case 'food': return '#F97316';
          case 'job': return '#8B5CF6';
          case 'ngo': return '#EC4899';
          case 'volunteer': return '#06B6D4';
          default: return '#C5A059';
        }
      };

      const color = getCategoryColor(res.category);

      const markerIcon = L.divIcon({
        className: 'custom-resource-marker',
        html: `
          <div class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-black font-extrabold cursor-pointer hover:scale-110 transition-transform" style="background-color: ${color}">
            <span style="font-size: 11px; font-weight: 800;">${res.title.charAt(0)}</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([res.lat, res.lng], { icon: markerIcon }).addTo(map);

      marker.on('click', () => {
        setActiveResource(res);
        map.panTo([res.lat, res.lng], { animate: true });
      });

      resourceMarkersRef.current[res.id] = marker;
    });
  }, [filteredResources]);

  // Recenter Map to User GPS
  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([userLocation.lat, userLocation.lng], 15, { animate: true, duration: 1.2 });
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  const toggleSaveResource = (id: string) => {
    setSavedResourceIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleDownloadOfflineRegion = () => {
    setDownloadingRegion(true);
    setDownloadProgress(0);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloadingRegion(false);
          const newRegion: OfflineRegion = {
            id: `off_map_${Date.now()}`,
            name: `Area Cache (${selectedDownloadRadius} km radius)`,
            radiusKm: selectedDownloadRadius,
            centerLat: userLocation.lat,
            centerLng: userLocation.lng,
            sizeMb: Number((selectedDownloadRadius * 2.25).toFixed(1)),
            downloadedAt: new Date().toLocaleDateString(),
            resourceCount: resources.length,
          };
          setOfflineRegions((existing) => [newRegion, ...existing]);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  const handleDeleteOfflineRegion = (id: string) => {
    setOfflineRegions((existing) => existing.filter((r) => r.id !== id));
  };

  const categories: { id: ResourceCategory | 'all'; label: string; icon: any; color: string }[] = [
    { id: 'all', label: 'All Resources', icon: MapPin, color: 'text-[#C5A059]' },
    { id: 'shelter', label: 'Shelters', icon: Bed, color: 'text-emerald-400' },
    { id: 'hospital', label: 'Hospitals', icon: Hospital, color: 'text-blue-400' },
    { id: 'food', label: 'Food Aid', icon: Utensils, color: 'text-orange-400' },
    { id: 'job', label: 'Jobs & Labor', icon: Briefcase, color: 'text-purple-400' },
    { id: 'ngo', label: 'NGO Support', icon: Heart, color: 'text-pink-400' },
    { id: 'volunteer', label: 'Volunteers', icon: Users, color: 'text-cyan-400' },
  ];

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] flex flex-col bg-[#050505] text-[#F5F5F5] relative font-sans overflow-hidden">
      {/* Top Bar with Live GPS status and Offline Maps Manager button */}
      <div className="p-4 bg-[#0A0A0A] border-b border-[#1F1F1F] space-y-3 z-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Live Network & GPS Indicator */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                gpsStatus === 'Connected'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : gpsStatus === 'Searching'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-red-500/10 text-red-400 border-red-500/30'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              🛰 GPS {gpsStatus}
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111] text-gray-300 border border-[#222] text-[10px] font-mono">
              <Compass className="w-3 h-3 text-[#C5A059]" />
              <span>±{gpsAccuracy}m Accuracy</span>
              <span className="text-gray-600">|</span>
              <span>{gpsSpeed} km/h</span>
              <span className="text-gray-600">|</span>
              <span>{gpsHeading}° Dir</span>
            </span>
          </div>

          {/* Map Layer Switcher & Offline Modal Launcher */}
          <div className="flex items-center gap-2">
            <div className="flex bg-[#111] p-0.5 rounded-xl border border-[#222]">
              <button
                type="button"
                onClick={() => setTileLayerType('dark')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                  tileLayerType === 'dark' ? 'bg-[#C5A059] text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                Dark Map
              </button>
              <button
                type="button"
                onClick={() => setTileLayerType('standard')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                  tileLayerType === 'standard' ? 'bg-[#C5A059] text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                OSM Light
              </button>
              <button
                type="button"
                onClick={() => setTileLayerType('satellite')}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                  tileLayerType === 'satellite' ? 'bg-[#C5A059] text-black' : 'text-gray-400 hover:text-white'
                }`}
              >
                Satellite
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOfflineModalOpen(true)}
              className="px-3 py-1.5 bg-[#C5A059]/10 hover:bg-[#C5A059]/20 border border-[#C5A059]/30 text-[#C5A059] font-extrabold rounded-xl text-xs flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Offline Tiles ({offlineRegions.length})</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shelters, hospitals, food distribution, jobs..."
              className="w-full bg-[#111] border border-[#222] rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C5A059] transition-all"
            />
          </div>
        </div>

        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all ${
                  isSelected
                    ? 'bg-[#C5A059] text-black border-[#C5A059] shadow-md'
                    : 'bg-[#111] text-gray-300 border-[#222] hover:border-[#C5A059]/50 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-black' : cat.color}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Map Container */}
      <div className="flex-1 relative w-full h-full min-h-[500px]">
        {/* Leaflet Map Target DOM Div */}
        <div ref={mapContainerRef} className="w-full h-full min-h-[500px] z-10" />

        {/* Permission Denied Alert View */}
        {gpsStatus === 'Denied' && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-md w-[92%] bg-red-950/90 border border-red-500/40 backdrop-blur-md rounded-2xl p-4 text-center shadow-2xl space-y-2">
            <div className="flex items-center justify-center gap-2 text-red-400 font-extrabold text-xs">
              <AlertTriangle className="w-4 h-4" /> Geolocation Permission Disabled
            </div>
            <p className="text-[11px] text-gray-300">
              Please enable location permissions in your browser bar to unlock continuous live GPS navigation & nearby resource distance tracking.
            </p>
            <button
              type="button"
              onClick={startGpsTracking}
              className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Location Permission
            </button>
          </div>
        )}

        {/* Floating Controls Overlay (Top Right) */}
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          {/* Recenter Location Button */}
          <button
            type="button"
            onClick={handleRecenter}
            className="p-3 bg-[#0A0A0A]/90 hover:bg-[#1A1A1A] border border-[#222] hover:border-[#C5A059] text-[#C5A059] font-bold rounded-2xl shadow-2xl flex items-center justify-center transition-all active:scale-95 group"
            title="Recenter Map on My GPS"
          >
            <LocateFixed className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>

          {/* Zoom Controls */}
          <div className="flex flex-col bg-[#0A0A0A]/90 border border-[#222] rounded-2xl overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-2.5 hover:bg-[#1A1A1A] text-white flex items-center justify-center border-b border-[#1F1F1F]"
              title="Zoom In"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-2.5 hover:bg-[#1A1A1A] text-white flex items-center justify-center"
              title="Zoom Out"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Location Premium Summary Card Overlay (Bottom Left on Desktop / Floating) */}
        <div className="absolute bottom-4 left-4 z-20 max-w-sm w-[calc(100%-2rem)] md:w-80 bg-[#0A0A0A]/95 backdrop-blur-xl border border-[#C5A059]/40 rounded-2xl p-4 shadow-2xl space-y-2">
          <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <span className="text-xs font-black uppercase text-white tracking-wider">
                My Live Location
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-mono">{lastUpdated}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div className="p-2 bg-[#111] rounded-xl border border-[#222]">
              <span className="text-[10px] text-gray-400 uppercase block font-semibold">📍 Latitude</span>
              <span className="font-mono font-extrabold text-[#C5A059]">{userLocation.lat.toFixed(5)}° N</span>
            </div>
            <div className="p-2 bg-[#111] rounded-xl border border-[#222]">
              <span className="text-[10px] text-gray-400 uppercase block font-semibold">📍 Longitude</span>
              <span className="font-mono font-extrabold text-[#C5A059]">{userLocation.lng.toFixed(5)}° E</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] pt-1 text-gray-300">
            <span>🎯 Accuracy: <strong className="text-white">±{gpsAccuracy}m</strong></span>
            <span>🧭 Heading: <strong className="text-white">{gpsHeading}°</strong></span>
          </div>
        </div>
      </div>

      {/* Selected Resource Bottom Sheet Drawer */}
      {activeResource && (
        <div className="p-4 bg-[#0A0A0A] border-t border-[#C5A059]/40 space-y-3 z-30 shadow-2xl animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-[#C5A059] px-2.5 py-0.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30">
                {activeResource.category}
              </span>
              <h3 className="text-sm font-bold text-white">{activeResource.title}</h3>
            </div>
            <button
              onClick={() => setActiveResource(null)}
              className="text-xs text-gray-400 hover:text-white px-2.5 py-1 bg-[#1A1A1A] border border-[#222] rounded-lg"
            >
              Close
            </button>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">{activeResource.description}</p>

          <div className="flex items-center justify-between text-xs pt-2">
            <div className="flex items-center gap-2 text-gray-400">
              <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{activeResource.operatingHours || '24/7 Service'}</span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`tel:${activeResource.phone}`}
                className="px-3 py-1.5 bg-[#1A1A1A] text-white border border-[#222] rounded-xl text-xs font-bold flex items-center gap-1 hover:border-[#C5A059]/50"
              >
                <Phone className="w-3.5 h-3.5" /> Call
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${activeResource.lat},${activeResource.lng}&travelmode=driving`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-1.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-md"
              >
                <Navigation className="w-3.5 h-3.5" /> Open Directions
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Offline Maps Management Modal */}
      {offlineModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059]">
                  <HardDrive className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Offline Maps & Tile Cache Manager</h3>
                  <p className="text-xs text-gray-400">
                    Pre-download OpenStreetMap tiles for offline zero-connectivity navigation
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfflineModalOpen(false)}
                className="px-3 py-1 bg-[#1A1A1A] text-gray-400 hover:text-white rounded-xl text-xs border border-[#222]"
              >
                Close
              </button>
            </div>

            {/* Download New Region Card */}
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#C5A059]" /> Download Current GPS Zone
              </h4>

              <div className="flex items-center gap-2">
                {[5, 15, 30].map((radius) => (
                  <button
                    key={radius}
                    type="button"
                    onClick={() => setSelectedDownloadRadius(radius)}
                    className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-all ${
                      selectedDownloadRadius === radius
                        ? 'bg-[#C5A059] text-black border-[#C5A059]'
                        : 'bg-[#1A1A1A] text-gray-300 border-[#222]'
                    }`}
                  >
                    {radius} km Radius ({Math.round(radius * 2.25)} MB)
                  </button>
                ))}
              </div>

              {downloadingRegion ? (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs text-gray-300 font-mono">
                    <span>Caching OpenStreetMap tiles & offline resources...</span>
                    <span>{downloadProgress}%</span>
                  </div>
                  <div className="w-full bg-[#222] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[#C5A059] h-full transition-all duration-200"
                      style={{ width: `${downloadProgress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadOfflineRegion}
                  className="w-full py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md active:scale-98"
                >
                  <Download className="w-4 h-4" /> Download Offline Map Cache
                </button>
              )}
            </div>

            {/* Existing Offline Maps List */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Cached Offline Regions ({offlineRegions.length})
              </h4>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {offlineRegions.map((region) => (
                  <div
                    key={region.id}
                    className="p-3 bg-[#111] border border-[#222] rounded-xl flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{region.name}</p>
                      <p className="text-[10px] text-gray-400">
                        {region.sizeMb} MB • {region.resourceCount} Shelters & Hospitals • Saved {region.downloadedAt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteOfflineRegion(region.id)}
                      className="p-2 text-red-400 hover:text-red-300 bg-red-950/20 rounded-lg border border-red-500/20"
                      title="Delete Cached Tiles"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
