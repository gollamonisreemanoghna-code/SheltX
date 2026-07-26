import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { SplashView } from './components/SplashView';
import { AuthScreen } from './components/AuthScreen';
import { HeaderNavbar } from './components/HeaderNavbar';
import { BottomNavigation } from './components/BottomNavigation';
import { HomeDashboardView } from './components/HomeDashboardView';
import { GoogleMapView } from './components/GoogleMapView';
import { AIAssistantView } from './components/AIAssistantView';
import { EmergencySOSView } from './components/EmergencySOSView';
import { CommunityRecoveryView } from './components/CommunityRecoveryView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { UserProfileView } from './components/UserProfileView';
import { PaymentDonateModal } from './components/PaymentDonateModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { INITIAL_RESOURCES, INITIAL_ALERTS } from './data/mockData';
import {
  LayoutDashboard,
  MapPin,
  Bot,
  Users,
  ShieldAlert,
  UserCheck,
  Shield,
  Sparkles,
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileFrame, setIsMobileFrame] = useState(false);

  // Modal States
  const [donateOpen, setDonateOpen] = useState(false);
  const [subscriptionOpen, setSubscriptionOpen] = useState(false);

  // 1. Splash View
  if (showSplash) {
    return <SplashView onComplete={() => setShowSplash(false)} />;
  }

  // 2. Authentication Protection
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  const isAdmin = user?.role === 'sys_admin';

  const desktopRailItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'map', label: 'Map', icon: MapPin },
    { id: 'ai', label: 'AI Assistant', icon: Bot },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'sos', label: 'SOS Emergency', icon: ShieldAlert, alert: true },
    {
      id: isAdmin ? 'admin' : 'profile',
      label: isAdmin ? 'Admin' : 'Profile',
      icon: isAdmin ? Shield : UserCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-row font-sans overflow-x-hidden selection:bg-[#C5A059]/30 selection:text-[#C5A059]">
      {/* Left Navigation Rail for Desktop */}
      {!isMobileFrame && (
        <nav className="w-[76px] bg-[#0A0A0A] border-r border-[#1F1F1F] hidden md:flex flex-col items-center py-6 space-y-6 z-30 shrink-0 sticky top-0 h-screen">
          {/* Logo Badge */}
          <div
            onClick={() => setActiveTab('dashboard')}
            className="w-11 h-11 bg-gradient-to-tr from-[#C5A059] to-[#8C6B2D] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(197,160,89,0.3)] cursor-pointer hover:scale-105 transition-transform"
          >
            <span className="text-black font-black text-lg">X</span>
          </div>

          {/* Rail Items */}
          <div className="flex flex-col space-y-4 my-auto">
            {desktopRailItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              if (item.alert) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    title={item.label}
                    className={`p-3 rounded-xl border transition-all relative ${
                      isActive
                        ? 'bg-red-600/30 text-red-500 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                        : 'bg-red-600/20 text-red-400 border-red-500/40 hover:bg-red-600 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5 animate-pulse" />
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  title={item.label}
                  className={`p-3 rounded-xl border transition-all ${
                    isActive
                      ? 'bg-[#1F1F1F] text-[#C5A059] border-[#C5A059]/40 shadow-[0_0_10px_rgba(197,160,89,0.15)]'
                      : 'border-transparent text-[#666] hover:bg-[#1A1A1A] hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>

          {/* User Profile Thumbnail at Bottom */}
          <div
            onClick={() => setActiveTab('profile')}
            className="mt-auto cursor-pointer group"
            title="User Profile"
          >
            <div className="w-10 h-10 rounded-full border-2 border-[#C5A059] p-0.5 group-hover:scale-105 transition-transform">
              <img
                src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0A0A0A&color=C5A059`}
                alt={user?.name}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
        </nav>
      )}

      {/* Main Workspace Frame */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all ${
          isMobileFrame
            ? 'max-w-md mx-auto my-4 rounded-3xl border-4 border-[#1F1F1F] shadow-2xl overflow-hidden relative min-h-[840px] bg-[#050505]'
            : 'w-full'
        }`}
      >
        {/* Navbar Header */}
        <HeaderNavbar
          onTriggerSOS={() => setActiveTab('sos')}
          onOpenDonate={() => setDonateOpen(true)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobileFrame={isMobileFrame}
          setIsMobileFrame={setIsMobileFrame}
        />

        {/* Main View Router */}
        <main className="flex-1 pb-24 md:pb-12 overflow-y-auto bg-[#050505]">
          {activeTab === 'dashboard' && (
            <HomeDashboardView
              resources={INITIAL_RESOURCES}
              alerts={INITIAL_ALERTS}
              setActiveTab={setActiveTab}
              onOpenDonate={() => setDonateOpen(true)}
              onOpenSubscription={() => setSubscriptionOpen(true)}
            />
          )}

          {activeTab === 'map' && <GoogleMapView resources={INITIAL_RESOURCES} />}

          {activeTab === 'ai' && <AIAssistantView />}

          {activeTab === 'sos' && <EmergencySOSView />}

          {activeTab === 'community' && <CommunityRecoveryView />}

          {activeTab === 'admin' && <AdminDashboardView />}

          {activeTab === 'profile' && (
            <UserProfileView onOpenSubscription={() => setSubscriptionOpen(true)} />
          )}
        </main>

        {/* Bottom Tab Bar for Mobile / Compact */}
        <div className="md:hidden">
          <BottomNavigation
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isAdmin={isAdmin}
          />
        </div>

        {/* Bottom Status Footer (Immersive UI) */}
        {!isMobileFrame && (
          <footer className="h-10 border-t border-[#1F1F1F] bg-[#0A0A0A] hidden md:flex items-center px-8 text-[10px] text-gray-500 font-mono z-20 shrink-0">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_6px_#22c55e]"></span>
                <span>Firebase Connected: 42ms Latency</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] shadow-[0_0_6px_#C5A059]"></span>
                <span>Encryption Status: E2EE Active</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_6px_#3b82f6]"></span>
                <span>Cloud Sync: 2m ago</span>
              </div>
            </div>
            <div className="ml-auto flex items-center space-x-4 uppercase font-bold tracking-widest text-[#C5A059]">
              <span>Production V1.0.4 - SheltrX Global</span>
            </div>
          </footer>
        )}
      </div>

      {/* Global Modals */}
      <PaymentDonateModal isOpen={donateOpen} onClose={() => setDonateOpen(false)} />
      <SubscriptionModal
        isOpen={subscriptionOpen}
        onClose={() => setSubscriptionOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainAppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;

