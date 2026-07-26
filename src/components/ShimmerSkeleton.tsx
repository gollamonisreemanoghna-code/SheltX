import React from 'react';
import { useTranslation } from '../context/LanguageContext';

export const CardSkeleton: React.FC<{ height?: string; count?: number }> = ({
  height = 'h-32',
  count = 1,
}) => {
  return (
    <div className="space-y-4 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`w-full ${height} bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 overflow-hidden relative shadow-lg`}
        >
          <div className="w-full h-full gold-shimmer rounded-xl opacity-80" />
        </div>
      ))}
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="w-full space-y-6 animate-fade-in p-2 md:p-4">
      {/* Hero Banner Skeleton */}
      <div className="w-full h-44 bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 relative overflow-hidden gold-glow">
        <div className="w-full h-full gold-shimmer rounded-2xl" />
      </div>

      {/* Metrics Row Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 flex flex-col justify-between overflow-hidden"
          >
            <div className="w-20 h-4 gold-shimmer rounded-md" />
            <div className="w-32 h-8 gold-shimmer rounded-lg" />
            <div className="w-16 h-3 gold-shimmer rounded-sm" />
          </div>
        ))}
      </div>

      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="h-10 w-48 gold-shimmer rounded-xl" />
          <CardSkeleton height="h-36" count={3} />
        </div>
        <div className="space-y-4">
          <div className="h-10 w-36 gold-shimmer rounded-xl" />
          <div className="h-80 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 overflow-hidden">
            <div className="w-full h-full gold-shimmer rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const MapSkeleton: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div className="w-full h-[calc(100vh-140px)] bg-[#050505] p-4 flex flex-col space-y-4">
      {/* Top Filter Bar Skeleton */}
      <div className="h-16 w-full bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-3 flex items-center justify-between">
        <div className="w-64 h-10 gold-shimmer rounded-xl" />
        <div className="flex space-x-2">
          <div className="w-24 h-9 gold-shimmer rounded-xl" />
          <div className="w-24 h-9 gold-shimmer rounded-xl" />
          <div className="w-24 h-9 gold-shimmer rounded-xl" />
        </div>
      </div>

      {/* Map View Area Skeleton */}
      <div className="flex-1 w-full bg-[#0A0A0A] border border-[#C5A059]/30 rounded-3xl relative overflow-hidden shadow-2xl flex items-center justify-center">
        <div className="absolute inset-0 gold-shimmer opacity-70" />
        <div className="relative z-10 flex flex-col items-center space-y-3 p-6 bg-[#000]/80 border border-[#C5A059]/40 rounded-2xl backdrop-blur-md">
          <div className="w-10 h-10 rounded-full bg-[#C5A059] animate-ping" />
          <p className="text-xs font-bold text-[#C5A059] tracking-wider uppercase">
            {t('mapLiveZone')}...
          </p>
        </div>
      </div>
    </div>
  );
};

export const ContactSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-32 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 flex flex-col justify-between overflow-hidden"
        >
          <div className="flex justify-between items-center">
            <div className="w-36 h-5 gold-shimmer rounded-md" />
            <div className="w-20 h-5 gold-shimmer rounded-full" />
          </div>
          <div className="w-48 h-4 gold-shimmer rounded-md" />
          <div className="flex justify-between items-center pt-2">
            <div className="w-28 h-4 gold-shimmer rounded-md" />
            <div className="w-16 h-7 gold-shimmer rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const AISkeleton: React.FC = () => {
  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-start">
        <div className="w-3/4 h-24 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 overflow-hidden">
          <div className="w-full h-full gold-shimmer rounded-xl" />
        </div>
      </div>
      <div className="flex justify-end">
        <div className="w-2/3 h-16 bg-[#1A1A1A] border border-[#C5A059]/30 rounded-2xl p-3 overflow-hidden">
          <div className="w-full h-full gold-shimmer rounded-xl" />
        </div>
      </div>
      <div className="flex justify-start">
        <div className="w-4/5 h-32 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-4 overflow-hidden">
          <div className="w-full h-full gold-shimmer rounded-xl" />
        </div>
      </div>
    </div>
  );
};
