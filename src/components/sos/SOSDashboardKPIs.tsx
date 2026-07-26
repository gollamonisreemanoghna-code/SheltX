import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  Users,
  Building2,
  Ambulance,
  Hospital,
  AlertTriangle,
} from 'lucide-react';

interface SOSDashboardKPIsProps {
  metrics: {
    totalSOS: number;
    activeSOS: number;
    resolvedSOS: number;
    pendingSOS: number;
    avgResponseTimeMin: number;
    nearbyVolunteers: number;
    nearbyShelters: number;
    ambulancesAvailable: number;
    hospitalsAvailable: number;
  };
  onFilterStatus?: (status: string) => void;
}

export const SOSDashboardKPIs: React.FC<SOSDashboardKPIsProps> = ({ metrics, onFilterStatus }) => {
  const { t, formatNumber } = useLanguage();

  const cards = [
    {
      id: 'active',
      title: t('activeSosIncidents') || 'Active SOS Incidents',
      value: formatNumber(metrics.activeSOS),
      badge: t('liveDispatch') || 'Live Dispatch',
      badgeColor: 'bg-red-500/10 text-red-500 border-red-500/30',
      icon: ShieldAlert,
      iconColor: 'text-red-500',
      bgColor: 'border-red-500/40 bg-red-950/20',
      filter: 'Active',
    },
    {
      id: 'pending',
      title: t('pendingVerification') || 'Pending Verification',
      value: formatNumber(metrics.pendingSOS),
      badge: t('awaitingResponder') || 'Awaiting Responder',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
      bgColor: 'border-amber-500/30 bg-amber-950/10',
      filter: 'Pending',
    },
    {
      id: 'resolved',
      title: t('resolvedCases') || 'Resolved Cases',
      value: formatNumber(metrics.resolvedSOS),
      badge: t('verified100') || '100% Verified',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
      bgColor: 'border-emerald-500/30 bg-emerald-950/10',
      filter: 'Resolved',
    },
    {
      id: 'time',
      title: t('avgResponseTime') || 'Avg Response Time',
      value: `${formatNumber(metrics.avgResponseTimeMin)}m`,
      badge: t('vsLastWeekTime') || '-18s vs Last Week',
      badgeColor: 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/30',
      icon: Clock,
      iconColor: 'text-[#C5A059]',
      bgColor: 'border-[#1F1F1F] bg-[#0A0A0A]',
    },
    {
      id: 'volunteers',
      title: t('nearbyVolunteers') || 'Nearby Volunteers',
      value: formatNumber(metrics.nearbyVolunteers),
      badge: t('activeOnGround') || 'Active On Ground',
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      icon: Users,
      iconColor: 'text-blue-400',
      bgColor: 'border-[#1F1F1F] bg-[#0A0A0A]',
    },
    {
      id: 'shelters',
      title: t('nearbyShelters') || 'Nearby Shelters',
      value: formatNumber(metrics.nearbyShelters),
      badge: t('capacityReady') || 'Capacity Ready',
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      icon: Building2,
      iconColor: 'text-purple-400',
      bgColor: 'border-[#1F1F1F] bg-[#0A0A0A]',
    },
    {
      id: 'ambulances',
      title: t('ambulancesReady') || 'Ambulances Ready',
      value: formatNumber(metrics.ambulancesAvailable),
      badge: t('fleetActive108') || '108 Fleet Active',
      badgeColor: 'bg-red-500/10 text-red-400 border-red-500/30',
      icon: Ambulance,
      iconColor: 'text-red-400',
      bgColor: 'border-[#1F1F1F] bg-[#0A0A0A]',
    },
    {
      id: 'hospitals',
      title: t('hospitalsAvailable') || 'Hospitals Available',
      value: formatNumber(metrics.hospitalsAvailable),
      badge: t('icuBedsOpen') || 'ICU Beds Open',
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      icon: Hospital,
      iconColor: 'text-cyan-400',
      bgColor: 'border-[#1F1F1F] bg-[#0A0A0A]',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            onClick={() => card.filter && onFilterStatus && onFilterStatus(card.filter)}
            className={`p-3.5 border rounded-2xl transition-all duration-200 cursor-pointer hover:border-[#C5A059]/50 hover:shadow-xl flex flex-col justify-between ${card.bgColor}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`p-2 rounded-xl bg-black/40 ${card.iconColor}`}>
                <Icon className="w-4 h-4" />
              </span>
              <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${card.badgeColor}`}>
                {card.badge}
              </span>
            </div>

            <div>
              <span className="text-2xl font-black text-white font-mono tracking-tight block">
                {card.value}
              </span>
              <span className="text-[10px] font-bold text-gray-400 truncate block mt-0.5">
                {card.title}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
