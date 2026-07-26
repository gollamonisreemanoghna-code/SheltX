import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { OfflineRegion } from '../types';
import {
  HardDrive,
  Download,
  Trash2,
  RefreshCw,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Plus,
  Compass,
  Database,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';

const DEFAULT_OFFLINE_REGIONS: OfflineRegion[] = [
  {
    id: 'region-hyd-1',
    name: 'Hyderabad Central Rescue Zone',
    centerLat: 17.385,
    centerLng: 78.4744,
    radiusKm: 25,
    sizeMb: 84.5,
    savedAt: '2026-07-20T10:30:00Z',
    status: 'saved',
  },
  {
    id: 'region-vja-2',
    name: 'Vijayawada Krishna River Flood Zone',
    centerLat: 16.5062,
    centerLng: 80.648,
    radiusKm: 30,
    sizeMb: 112.8,
    savedAt: '2026-07-15T14:15:00Z',
    status: 'saved',
  },
  {
    id: 'region-[#222]-3',
    name: 'Bengaluru Urban Disaster Emergency Grid',
    centerLat: 12.9716,
    centerLng: 77.5946,
    radiusKm: 15,
    sizeMb: 52.3,
    savedAt: '2026-07-25T08:00:00Z',
    status: 'saved',
  },
];

export const OfflineMapSettingsView: React.FC = () => {
  const { t } = useLanguage();

  const [regions, setRegions] = useState<OfflineRegion[]>(() => {
    const saved = localStorage.getItem('sheltrx_offline_maps');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_OFFLINE_REGIONS;
      }
    }
    return DEFAULT_OFFLINE_REGIONS;
  });

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [activeDownloadRegionId, setActiveDownloadRegionId] = useState<string | null>(null);

  // New Region Form
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRegionName, setNewRegionName] = useState('');
  const [newLat, setNewLat] = useState('17.3850');
  const [newLng, setNewLng] = useState('78.4744');
  const [newRadius, setNewRadius] = useState(15);

  useEffect(() => {
    localStorage.setItem('sheltrx_offline_maps', JSON.stringify(regions));
  }, [regions]);

  const totalStorageMb = regions.reduce((acc, r) => acc + r.sizeMb, 0);

  const handleDeleteRegion = (id: string) => {
    if (confirm('Are you sure you want to delete this offline map pack? Offline map tiles for this region will be removed from cache.')) {
      setRegions(regions.filter((r) => r.id !== id));
    }
  };

  const handleUpdateRegion = (id: string) => {
    setActiveDownloadRegionId(id);
    setIsDownloading(true);
    setDownloadProgress(10);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsDownloading(false);
          setActiveDownloadRegionId(null);
          setRegions((current) =>
            current.map((r) =>
              r.id === id ? { ...r, savedAt: new Date().toISOString(), status: 'saved' as const } : r
            )
          );
          return 100;
        }
        return prev + 20;
      });
    }, 400);
  };

  const handleAddRegionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegionName.trim()) return;

    const newId = `region-${Date.now()}`;
    const sizeEstimate = Math.round(newRadius * 3.8 * 10) / 10;

    const newRegion: OfflineRegion = {
      id: newId,
      name: newRegionName.trim(),
      centerLat: parseFloat(newLat) || 17.385,
      centerLng: parseFloat(newLng) || 78.4744,
      radiusKm: newRadius,
      sizeMb: sizeEstimate,
      savedAt: new Date().toISOString(),
      status: 'saved',
    };

    setRegions([newRegion, ...regions]);
    setShowAddModal(false);
    setNewRegionName('');
  };

  return (
    <div className="space-y-6">
      {/* Storage & Usage Summary Header */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#1F1F1F] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-[#C5A059]" />
              <h2 className="text-base font-black text-white">{t('offlineMapsManagement') || 'Offline Maps Management'}</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Download, manage, and refresh high-resolution vector tile packs for 100% offline GPS navigation during network blackouts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold text-xs rounded-2xl flex items-center gap-2 shadow-lg transition-transform active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('downloadNewMap') || 'Download New Offline Map'}</span>
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Cached Data</span>
            <span className="text-2xl font-black text-[#C5A059] font-mono">{totalStorageMb.toFixed(1)} MB</span>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3 h-3" /> Indexed for Offline
            </p>
          </div>

          <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Downloaded Regions</span>
            <span className="text-2xl font-black text-white font-mono">{regions.length} Zones</span>
            <p className="text-[10px] text-gray-400 font-semibold">Active Vector Grids</p>
          </div>

          <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Est. Max Capacity</span>
            <span className="text-2xl font-black text-blue-400 font-mono">2.0 GB</span>
            <p className="text-[10px] text-gray-400 font-semibold">{((totalStorageMb / 2048) * 100).toFixed(1)}% Storage Used</p>
          </div>

          <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Offline Status</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">Ready</span>
            <p className="text-[10px] text-emerald-400 font-semibold">Automatic Fallback Active</p>
          </div>
        </div>
      </div>

      {/* Progress Bar overlay if downloading */}
      {isDownloading && (
        <div className="p-4 bg-[#0A0A0A] border border-[#C5A059]/50 rounded-2xl space-y-2 animate-pulse">
          <div className="flex items-center justify-between text-xs font-bold text-white">
            <span className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-[#C5A059] animate-spin" />
              Updating Vector Tiles & Resource Points...
            </span>
            <span className="text-[#C5A059] font-mono">{downloadProgress}%</span>
          </div>
          <div className="w-full h-2 bg-[#1A1A1A] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#C5A059] to-emerald-400 transition-all duration-300"
              style={{ width: `${downloadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Region Cards List */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-[#C5A059]" />
            Downloaded Offline Regions ({regions.length})
          </h3>
          <span className="text-[10px] text-gray-400 font-mono uppercase">Indexed in IndexedDB / LocalStorage</span>
        </div>

        {regions.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <HardDrive className="w-12 h-12 text-gray-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No Offline Maps Downloaded</h4>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Download your local city or high-risk flood region to access emergency shelters without cellular connectivity.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-[#C5A059] text-black font-extrabold text-xs rounded-xl inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Download Region
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {regions.map((region) => {
              const isUpdatingThis = activeDownloadRegionId === region.id && isDownloading;
              const savedDate = new Date(region.savedAt).toLocaleDateString();

              return (
                <div
                  key={region.id}
                  className="p-4 bg-[#111] border border-[#222] hover:border-[#C5A059]/40 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#C5A059] shrink-0" />
                      <h4 className="text-sm font-bold text-white">{region.name}</h4>
                      <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        {region.radiusKm} KM Radius
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-400 font-mono">
                      <span>Size: <strong className="text-white">{region.sizeMb} MB</strong></span>
                      <span>Center: <strong className="text-gray-300">{region.centerLat.toFixed(4)}, {region.centerLng.toFixed(4)}</strong></span>
                      <span>Downloaded: <strong className="text-gray-300">{savedDate}</strong></span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#222]">
                    <button
                      type="button"
                      onClick={() => handleUpdateRegion(region.id)}
                      disabled={isDownloading}
                      className="px-3 py-2 bg-[#1A1A1A] hover:bg-[#222] text-[#C5A059] border border-[#C5A059]/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isUpdatingThis ? 'animate-spin' : ''}`} />
                      <span>{isUpdatingThis ? 'Updating...' : 'Update Map'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteRegion(region.id)}
                      disabled={isDownloading}
                      className="px-3 py-2 bg-red-950/30 hover:bg-red-900/50 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add New Region Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#C5A059]" /> Download Offline Region Map
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddRegionSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-400 mb-1">Region Preset or City Name</label>
                <input
                  type="text"
                  required
                  value={newRegionName}
                  onChange={(e) => setNewRegionName(e.target.value)}
                  placeholder="e.g. Hyderabad Central, Secunderabad Relief Grid"
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-400 mb-1">Coverage Radius: {newRadius} KM</label>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={newRadius}
                  onChange={(e) => setNewRadius(parseInt(e.target.value))}
                  className="w-full accent-[#C5A059]"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                  <span>5 KM (18 MB)</span>
                  <span>25 KM (90 MB)</span>
                  <span>50 KM (180 MB)</span>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-[#1F1F1F]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-[#1A1A1A] text-gray-300 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C5A059] text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Download Vector Pack
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
