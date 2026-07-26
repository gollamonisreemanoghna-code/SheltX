import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ResourceLocation, DisasterAlert } from '../types';
import { DashboardSkeleton } from './ShimmerSkeleton';
import {
  ShieldAlert,
  MapPin,
  Bot,
  Bed,
  Utensils,
  Hospital,
  Briefcase,
  Heart,
  Phone,
  Navigation,
  ChevronRight,
  AlertTriangle,
  Sparkles,
  HeartHandshake,
} from 'lucide-react';

interface HomeDashboardViewProps {
  resources: ResourceLocation[];
  alerts: DisasterAlert[];
  setActiveTab: (tab: string) => void;
  onOpenDonate: () => void;
  onOpenSubscription: () => void;
}

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  resources,
  alerts,
  setActiveTab,
  onOpenDonate,
  onOpenSubscription,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  const activeAlert = alerts.find((a) => a.active) || alerts[0];

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] p-4 md:p-8 space-y-6">
      {/* Active Disaster Red Watch Banner */}
      {activeAlert && (
        <div className="bg-gradient-to-r from-red-950/80 via-[#0A0A0A] to-red-950/80 border border-red-500/50 rounded-2xl p-5 shadow-[0_0_20px_rgba(239,68,68,0.15)] relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-red-600/20 text-red-500 rounded-xl border border-red-500/40 shrink-0">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold uppercase text-red-500 bg-red-500/10 border border-red-500/30 px-2.5 py-0.5 rounded-full">
                  ● Critical Alert
                </span>
                <span className="text-[10px] text-gray-400">{activeAlert.region}</span>
              </div>
              <h3 className="text-sm font-extrabold text-white">{activeAlert.title}</h3>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">{activeAlert.description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider shrink-0 shadow-lg shadow-red-600/30 active:scale-95 transition-all"
          >
            View Live Shelters Map
          </button>
        </div>
      )}

      {/* Main Hero Card (Royal Gold Theme) */}
      <div className="relative bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 md:p-8 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-[#C5A059]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> SheltrX Global Intelligence
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Welcome back, <span className="text-[#C5A059]">{user?.name || 'Valued Citizen'}</span>
            </h1>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              Verified emergency response network for immediate disaster rescue, real-time medical bed allocation, food aid distribution, and daily wage job placement.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenDonate}
              className="px-4 py-2.5 bg-[#C5A059]/10 hover:bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#C5A059] font-bold rounded-xl text-xs flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <HeartHandshake className="w-4 h-4" /> Emergency Fund
            </button>
            <button
              type="button"
              onClick={onOpenSubscription}
              className="px-4 py-2.5 bg-gradient-to-r from-[#C5A059] to-[#8C6B2D] hover:from-[#d1ad64] hover:to-[#9c7835] text-black font-extrabold rounded-xl text-xs shadow-[0_0_15px_rgba(197,160,89,0.25)] active:scale-95 transition-all"
            >
              Plan: {user?.subscriptionPlan || 'Free'}
            </button>
          </div>
        </div>
      </div>

      {/* Community Impact Stats Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-[#1F1F1F]">
          <p className="text-2xl font-bold text-white">1,402</p>
          <p className="text-[10px] text-[#C5A059] uppercase font-mono font-bold mt-1">Lives Sheltered</p>
        </div>
        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-[#1F1F1F]">
          <p className="text-2xl font-bold text-white">85%</p>
          <p className="text-[10px] text-green-500 uppercase font-mono font-bold mt-1">Recovery Index</p>
        </div>
        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-[#1F1F1F]">
          <p className="text-2xl font-bold text-white">28</p>
          <p className="text-[10px] text-blue-500 uppercase font-mono font-bold mt-1">NGOs Active</p>
        </div>
        <div className="bg-[#0A0A0A] p-4 rounded-xl border border-[#1F1F1F]">
          <p className="text-2xl font-bold text-white">₹4.2M</p>
          <p className="text-[10px] text-[#C5A059] uppercase font-mono font-bold mt-1">Funded Relief Aid</p>
        </div>
      </div>

      {/* Quick Access Action Grid */}
      <div>
        <h2 className="text-[11px] font-extrabold uppercase tracking-widest text-[#888] mb-3">
          Emergency Action Grid
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { id: 'sos', label: 'Emergency SOS', icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-600/10 border-red-500/30' },
            { id: 'map', label: 'Google Maps', icon: MapPin, color: 'text-[#C5A059]', bg: 'bg-[#C5A059]/10 border-[#C5A059]/30' },
            { id: 'ai', label: 'AI Assistant', icon: Bot, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
            { id: 'community', label: 'Work & Jobs', icon: Briefcase, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' },
            { id: 'map', label: 'Shelters & Beds', icon: Bed, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
            { id: 'community', label: 'NGO Relief', icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10 border-pink-500/30' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`p-4 rounded-xl border ${item.bg} flex flex-col items-center justify-center text-center space-y-2 hover:bg-[#1A1A1A] transition-all group`}
              >
                <Icon className={`w-6 h-6 ${item.color} group-hover:scale-110 transition-transform`} />
                <span className="text-xs font-bold text-white">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verified Nearby Resources Feed */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[11px] font-extrabold uppercase tracking-widest text-[#888] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C5A059]" /> Verified Nearby Resources
          </h2>
          <button
            onClick={() => setActiveTab('map')}
            className="text-xs text-[#C5A059] font-bold hover:underline flex items-center gap-1"
          >
            Open Live Map <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.slice(0, 4).map((res) => (
            <div
              key={res.id}
              className="p-5 bg-[#0A0A0A] border border-[#1F1F1F] hover:border-[#C5A059]/40 rounded-2xl space-y-3 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#111] border border-[#222] text-[#C5A059]">
                    {res.category === 'shelter' && <Bed className="w-5 h-5" />}
                    {res.category === 'hospital' && <Hospital className="w-5 h-5 text-red-400" />}
                    {res.category === 'food' && <Utensils className="w-5 h-5 text-emerald-400" />}
                    {res.category === 'job' && <Briefcase className="w-5 h-5 text-blue-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">{res.title}</h3>
                    <p className="text-[11px] text-gray-400">{res.address}</p>
                  </div>
                </div>

                {res.verified && (
                  <span className="text-[9px] font-bold bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 px-2 py-0.5 rounded-full uppercase">
                    Verified
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-300 leading-relaxed line-clamp-2">
                {res.description}
              </p>

              <div className="flex items-center justify-between text-xs pt-3 border-t border-[#1F1F1F]">
                <span className="text-[#C5A059] font-mono font-bold">{res.capacityInfo}</span>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${res.phone}`}
                    className="p-2 bg-[#1A1A1A] rounded-lg text-gray-300 hover:text-white border border-[#222]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${res.lat},${res.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 bg-[#C5A059] text-black rounded-lg font-bold flex items-center gap-1 shadow-md hover:bg-[#d1ad64]"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Directions
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

