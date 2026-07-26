import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../data/translations';
import { ShieldAlert, Globe, Monitor, Smartphone, LogOut, HeartHandshake, Sparkles } from 'lucide-react';

interface HeaderNavbarProps {
  onTriggerSOS: () => void;
  onOpenDonate: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
}

export const HeaderNavbar: React.FC<HeaderNavbarProps> = ({
  onTriggerSOS,
  onOpenDonate,
  activeTab,
  setActiveTab,
  isMobileFrame,
  setIsMobileFrame,
}) => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 w-full h-20 border-b border-[#1F1F1F] bg-[#0A0A0A]/80 backdrop-blur-md px-4 md:px-8 flex items-center justify-between transition-all">
      {/* Brand & Active User Info */}
      <div className="flex items-center gap-4">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 bg-gradient-to-tr from-[#C5A059] to-[#8C6B2D] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(197,160,89,0.3)] group-hover:scale-105 transition-transform">
            <ShieldAlert className="w-6 h-6 text-black font-black" />
          </div>

          <div className="hidden sm:flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-[#C5A059] text-sm font-semibold tracking-widest uppercase">
                {t('sheltrxIntelligence')}
              </h1>
              <span className="text-[9px] uppercase font-extrabold px-2 py-0.5 rounded bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30">
                {t('liveStatus')}
              </span>
            </div>
            <p className="text-[#888] text-xs">
              {t('welcomeBack')}, {user?.name || t('citizen')} • {user?.role === 'sys_admin' ? t('systemAdministrator') : t('verifiedResponder')}
            </p>
          </div>
        </div>

        {/* User Badge */}
        {user && (
          <div
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2.5 pl-4 border-l border-[#1F1F1F] cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="relative w-8 h-8 rounded-full border-2 border-[#C5A059] p-0.5">
              <img
                src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=0A0A0A&color=C5A059`}
                alt={user.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="hidden lg:block">
              <div className="text-xs font-bold text-slate-100 flex items-center gap-1">
                <span>{user.name}</span>
                {user.verifiedBadge && (
                  <Sparkles className="w-3 h-3 text-[#C5A059] fill-[#C5A059]" />
                )}
              </div>
              <p className="text-[10px] text-[#888] truncate max-w-[140px]">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* Right Action Tools */}
      <div className="flex items-center gap-3">
        {/* Live Zone Indicator */}
        <div className="hidden md:flex items-center space-x-2 bg-[#1A1A1A] px-3.5 py-1.5 rounded-full border border-[#222]">
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse"></div>
          <span className="text-[10px] uppercase font-bold text-gray-400">{t('mapLiveZone')}</span>
        </div>

        <div className="hidden md:block h-6 w-[1px] bg-[#222]"></div>

        {/* Donate Quick Button */}
        <button
          type="button"
          onClick={onOpenDonate}
          className="hidden sm:flex items-center gap-1.5 bg-[#C5A059]/10 border border-[#C5A059]/30 hover:bg-[#C5A059]/20 text-[#C5A059] text-xs font-bold px-3.5 py-1.5 rounded-full transition-all active:scale-95"
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          <span>{t('donateNow')}</span>
        </button>

        {/* SOS Emergency Trigger Button */}
        <button
          type="button"
          onClick={onTriggerSOS}
          className="bg-red-600/20 text-red-500 border border-red-500/50 px-4 py-1.5 rounded-md text-xs font-bold uppercase hover:bg-red-600 hover:text-white transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)] flex items-center gap-1.5"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>{t('emergencySOS')}</span>
        </button>

        {/* Language Picker */}
        <div className="flex items-center gap-1 bg-[#1A1A1A] border border-[#222] rounded-full px-3 py-1 text-xs text-[#AAA]">
          <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent text-[#AAA] font-medium focus:outline-none cursor-pointer text-xs"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#0A0A0A] text-slate-100">
                {l.nativeName}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop/Mobile Frame Toggle */}
        <button
          type="button"
          onClick={() => setIsMobileFrame(!isMobileFrame)}
          title={isMobileFrame ? t('switchToFullscreen') : t('previewMobileFrame')}
          className="p-2 rounded-lg bg-[#1A1A1A] hover:bg-[#222] border border-[#222] text-[#AAA] hover:text-white transition-colors"
        >
          {isMobileFrame ? (
            <Monitor className="w-4 h-4 text-[#C5A059]" />
          ) : (
            <Smartphone className="w-4 h-4 text-[#C5A059]" />
          )}
        </button>

        {/* Logout Button */}
        <button
          type="button"
          onClick={logout}
          title={t('logout')}
          className="p-2 rounded-lg bg-[#1A1A1A] hover:bg-red-950/60 border border-[#222] hover:border-red-500/50 text-[#AAA] hover:text-red-400 transition-all"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
