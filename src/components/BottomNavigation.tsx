import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { LayoutDashboard, MapPin, Bot, Users, ShieldAlert, UserCheck, Shield } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdmin: boolean;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  setActiveTab,
  isAdmin,
}) => {
  const { t } = useLanguage();

  const navItems = [
    { id: 'dashboard', label: t('homeDashboard'), icon: LayoutDashboard },
    { id: 'map', label: t('mapView'), icon: MapPin },
    { id: 'ai', label: t('aiAssistant'), icon: Bot },
    { id: 'community', label: t('communityHub'), icon: Users },
    { id: 'sos', label: t('emergencySOS'), icon: ShieldAlert, highlight: true },
    {
      id: isAdmin ? 'admin' : 'profile',
      label: isAdmin ? t('adminPanel') : t('profile'),
      icon: isAdmin ? Shield : UserCheck,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/90 backdrop-blur-xl border-t border-[#1F1F1F] px-2 py-2 shadow-2xl">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.highlight) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="relative -top-3 flex flex-col items-center group cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg border transition-all ${
                    isActive
                      ? 'bg-red-600/30 text-red-500 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] scale-105'
                      : 'bg-red-600/20 text-red-400 border-red-500/40 hover:bg-red-600/30 hover:scale-105'
                  }`}
                >
                  <Icon className="w-6 h-6 animate-pulse" />
                </div>
                <span className="text-[10px] font-black tracking-wide text-red-400 mt-1">
                  SOS
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-1.5 px-2 rounded-lg transition-all ${
                isActive
                  ? 'text-[#C5A059] bg-[#1F1F1F] border border-[#C5A059]/30 font-bold shadow-inner'
                  : 'text-[#666] hover:text-white hover:bg-[#1A1A1A]'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#C5A059]' : 'text-[#666]'}`} />
              <span className="text-[10px] font-medium tracking-tight truncate max-w-[70px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
