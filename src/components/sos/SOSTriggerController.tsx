import React, { useState, useEffect, useRef } from 'react';
import { soundFx } from '../../utils/soundEffects';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ShieldAlert,
  Smartphone,
  Zap,
  Flame,
  Waves,
  HeartPulse,
  Radio,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Battery,
  Wifi,
  WifiOff,
  Navigation,
  Sparkles,
} from 'lucide-react';

interface SOSTriggerControllerProps {
  onSOSDispatched: (sosData: any) => void;
  onSyncOfflineSOS?: () => void;
  pendingOfflineCount?: number;
}

export const SOSTriggerController: React.FC<SOSTriggerControllerProps> = ({
  onSOSDispatched,
  onSyncOfflineSOS,
  pendingOfflineCount = 0,
}) => {
  const { user } = useAuth();
  const { t, formatNumber } = useLanguage();

  const [category, setCategory] = useState<'Flood' | 'Medical' | 'Fire' | 'Rescue' | 'Cyclone' | 'Earthquake'>('Flood');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // Sensor & Device Metadata State
  const [gpsData, setGpsData] = useState({
    lat: 17.385,
    lng: 78.4744,
    accuracy: 4.2,
    speed: 0,
    heading: 180,
  });
  const [batteryLevel, setBatteryLevel] = useState<number>(85);
  const [shakeToTrigger, setShakeToTrigger] = useState(false);

  // Long-press state
  const [longPressProgress, setLongPressProgress] = useState(0);
  const longPressTimerRef = useRef<any>(null);

  // Toast Notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Monitor Network Online / Offline Status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      soundFx.playSuccessChime();
      showToast(t('internetRestoredToast') || '⚡ Internet Restored: Offline SOS Signals Successfully Synced!');
      if (onSyncOfflineSOS) onSyncOfflineSOS();
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast(t('networkDisconnectedToast') || '⚠️ Network Disconnected: SOS will be queued locally & synced upon reconnection.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Battery API lookup
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((batt: any) => {
        setBatteryLevel(Math.round(batt.level * 100));
        batt.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(batt.level * 100));
        });
      }).catch(() => {});
    }

    // GPS Geolocation lookup
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsData({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy || 5,
            speed: pos.coords.speed || 0,
            heading: pos.coords.heading || 0,
          });
        },
        () => {},
        { enableHighAccuracy: true }
      );
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Phone Shake Acceleration Listener
  useEffect(() => {
    if (!shakeToTrigger) return;

    let lastX = 0, lastY = 0, lastZ = 0;
    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const deltaX = Math.abs((acc.x || 0) - lastX);
      const deltaY = Math.abs((acc.y || 0) - lastY);
      const deltaZ = Math.abs((acc.z || 0) - lastZ);

      if (deltaX + deltaY + deltaZ > 28) {
        showToast(t('shakeDetectedToast') || '📱 Shake Gesture Detected: Initiating Instant Emergency SOS!');
        startCountdown();
      }
      lastX = acc.x || 0;
      lastY = acc.y || 0;
      lastZ = acc.z || 0;
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [shakeToTrigger]);

  // Handle Countdown timer tick
  useEffect(() => {
    let timer: any = null;
    if (countdown !== null && countdown > 0) {
      soundFx.playCountdownTick();
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      dispatchSOS();
      setCountdown(null);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const startCountdown = () => {
    if (countdown !== null) return;
    soundFx.playSOSAlarm();
    setCountdown(3);
  };

  const cancelCountdown = () => {
    setCountdown(null);
    soundFx.playFailureTone();
    showToast(t('sosCancelledToast') || 'Emergency SOS Cancelled');
  };

  // Long Press trigger handlers
  const handleMouseDown = () => {
    setLongPressProgress(0);
    let current = 0;
    longPressTimerRef.current = setInterval(() => {
      current += 20;
      setLongPressProgress(current);
      if (current >= 100) {
        clearInterval(longPressTimerRef.current);
        startCountdown();
        setLongPressProgress(0);
      }
    }, 100);
  };

  const handleMouseUp = () => {
    if (longPressTimerRef.current) {
      clearInterval(longPressTimerRef.current);
      setLongPressProgress(0);
    }
  };

  // Dispatch SOS payload
  const dispatchSOS = async () => {
    setIsSending(true);
    soundFx.playSOSAlarm();

    const sosPayload = {
      id: `SOS-${Date.now().toString().slice(-4)}`,
      userId: user?.uid || 'guest-101',
      userName: user?.name || 'Citizen in Emergency',
      userPhone: user?.phone || '+91 98490 00112',
      category,
      priority: 'Critical',
      status: 'Active',
      lat: gpsData.lat,
      lng: gpsData.lng,
      locationName: `GPS Lat ${gpsData.lat.toFixed(4)}, Lng ${gpsData.lng.toFixed(4)}`,
      city: user?.city || 'Hyderabad',
      timestamp: new Date().toISOString(),
      batteryLevel,
      networkStatus: isOnline ? 'Online' : 'Offline',
      deviceModel: typeof navigator !== 'undefined' ? navigator.userAgent.split(' ')[0] : 'Mobile Device',
      accuracyMeters: gpsData.accuracy,
      assignedResponders: [
        {
          id: `resp-auto-${Date.now()}`,
          name: 'Disaster Response Team Alpha',
          role: 'NDRF Rescuer',
          phone: '+91 90001 11222',
          etaMins: 4,
          status: 'En Route',
          lat: gpsData.lat + 0.003,
          lng: gpsData.lng + 0.003,
        },
      ],
      medicalInfo: user?.medicalInfo || { bloodGroup: 'O+', allergies: 'Penicillin', chronicConditions: 'None' },
      emergencyContactsNotified: (user?.emergencyContacts || [
        { name: 'Primary Contact', relationship: 'Family', phone: '+91 98490 00112', isPrimary: true, priority: 'Primary' },
      ]).map((c: any) => ({
        name: c.name,
        relationship: c.relationship || 'Emergency Contact',
        phone: c.phone,
        ackStatus: 'Notified' as const,
      })),
      offlineQueued: !isOnline,
    };

    setTimeout(() => {
      setIsSending(false);
      setIsSuccess(true);
      soundFx.playSuccessChime();

      onSOSDispatched(sosPayload);

      if (isOnline) {
        showToast(t('sosSentSuccess') || '🚨 Emergency request sent successfully to First Responders!');
      } else {
        showToast(t('sosOfflineQueued') || '📦 Saved to Offline Queue. Will auto-sync once internet reconnects.');
      }

      setTimeout(() => setIsSuccess(false), 5000);
    }, 1800);
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="bg-[#C5A059] text-black font-extrabold text-xs px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-2 animate-bounce">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button type="button" onClick={() => setToastMessage(null)} className="text-black hover:opacity-75">✕</button>
        </div>
      )}

      {/* Header & Connectivity Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#1F1F1F] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-red-500 animate-pulse" />
            <h2 className="text-base font-black text-white uppercase tracking-wider">{t('instantEmergencyDispatcher')}</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {t('instantEmergencyDispatcherDesc')}
          </p>
        </div>

        {/* Telemetry Status Badges */}
        <div className="flex items-center gap-2">
          {/* Network Badge */}
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1 border ${
            isOnline ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'
          }`}>
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? t('online') : t('offlineMode')}
          </span>

          {/* Battery Badge */}
          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#111] text-gray-300 border border-[#222] flex items-center gap-1">
            <Battery className="w-3 h-3 text-[#C5A059]" />
            {formatNumber(batteryLevel)}%
          </span>

          {/* Offline Queue Badge */}
          {pendingOfflineCount > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse">
              📦 {formatNumber(pendingOfflineCount)} {t('queued')}
            </span>
          )}
        </div>
      </div>

      {/* Category Picker Tabs */}
      <div className="space-y-2">
        <label className="text-[11px] font-extrabold text-gray-400 uppercase tracking-wider block">
          {t('selectEmergencyCategory')}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {[
            { id: 'Flood', label: t('catFlood') || 'Flood / Water', icon: Waves, color: 'text-blue-400 border-blue-500/40' },
            { id: 'Medical', label: t('catMedical') || 'Medical Urgent', icon: HeartPulse, color: 'text-red-400 border-red-500/40' },
            { id: 'Fire', label: t('catFire') || 'Fire / Explosion', icon: Flame, color: 'text-orange-400 border-orange-500/40' },
            { id: 'Rescue', label: t('catRescue') || 'Trapped / Rescue', icon: ShieldAlert, color: 'text-yellow-400 border-yellow-500/40' },
            { id: 'Cyclone', label: t('catCyclone') || 'Storm / Cyclone', icon: Zap, color: 'text-purple-400 border-purple-500/40' },
            { id: 'Earthquake', label: t('catEarthquake') || 'Earthquake', icon: Radio, color: 'text-emerald-400 border-emerald-500/40' },
          ].map((cat) => {
            const Icon = cat.icon;
            const isSelected = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as any)}
                className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                  isSelected
                    ? 'bg-[#C5A059] text-black border-[#C5A059] shadow-lg scale-105'
                    : 'bg-[#111] text-gray-300 border-[#222] hover:border-[#C5A059]/40'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-black' : cat.color}`} />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive SOS Trigger Button Block */}
      <div className="py-8 bg-gradient-to-b from-[#111] to-[#080808] border border-[#1F1F1F] rounded-3xl flex flex-col items-center justify-center relative overflow-hidden">
        {/* Radar Scanning Rings in Background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-80 h-80 rounded-full border border-red-500 animate-ping"></div>
          <div className="w-60 h-60 rounded-full border border-red-500 animate-pulse"></div>
        </div>

        {/* Countdown Active Modal Overlay */}
        {countdown !== null ? (
          <div className="text-center space-y-4 z-20">
            <div className="w-28 h-28 mx-auto rounded-full bg-red-600 text-white font-black text-5xl flex items-center justify-center shadow-[0_0_50px_rgba(239,68,68,0.8)] border-4 border-white animate-bounce">
              {formatNumber(countdown)}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">{t('broadcastingSosCount', { count: countdown })}</h3>
              <p className="text-xs text-red-400">{t('audioAlarmSiren')}</p>
            </div>
            <button
              type="button"
              onClick={cancelCountdown}
              className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white font-black text-xs rounded-2xl border border-gray-600 shadow-xl transition-transform active:scale-95 flex items-center gap-2 mx-auto"
            >
              <XCircle className="w-4 h-4 text-red-400" /> {t('cancelSosSignal')}
            </button>
          </div>
        ) : isSending ? (
          /* Sending Animation */
          <div className="text-center space-y-4 z-20">
            <div className="w-24 h-24 mx-auto rounded-full bg-red-600/30 border-4 border-red-500 flex items-center justify-center animate-spin">
              <RefreshCw className="w-10 h-10 text-red-400" />
            </div>
            <h3 className="text-base font-black text-white">{t('transmittingTelemetry')}</h3>
            <p className="text-xs text-gray-400 font-mono">GPS: {gpsData.lat.toFixed(4)}, {gpsData.lng.toFixed(4)}</p>
          </div>
        ) : isSuccess ? (
          /* Success Animation */
          <div className="text-center space-y-3 z-20 animate-fade-in">
            <div className="w-24 h-24 mx-auto rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.8)] border-4 border-white">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <h3 className="text-base font-black text-white">{t('sosDispatchedSuccess')}</h3>
            <p className="text-xs text-emerald-400 font-semibold">{t('rescuersNotified')}</p>
          </div>
        ) : (
          /* Primary Giant Red SOS Trigger Button */
          <div className="relative z-20 flex flex-col items-center space-y-4">
            <button
              type="button"
              onClick={startCountdown}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchEnd={handleMouseUp}
              className="w-44 h-44 rounded-full bg-gradient-to-tr from-red-700 via-red-600 to-red-500 text-white font-black text-2xl tracking-widest shadow-[0_0_60px_rgba(220,38,38,0.7)] border-4 border-white/20 hover:scale-105 active:scale-95 transition-all flex flex-col items-center justify-center relative overflow-hidden group cursor-pointer"
            >
              {/* Radial fill progress for long press */}
              {longPressProgress > 0 && (
                <div
                  className="absolute inset-0 bg-white/30 transition-all duration-100 pointer-events-none"
                  style={{ height: `${longPressProgress}%` }}
                ></div>
              )}
              <ShieldAlert className="w-12 h-12 mb-1 group-hover:scale-110 transition-transform animate-pulse" />
              <span>{t('tapSos')}</span>
              <span className="text-[10px] text-red-200 font-normal tracking-normal mt-0.5">{t('orHold2s')}</span>
            </button>

            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-[#C5A059]" /> {t('oneTapInstant')}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-blue-400" /> {t('holdOrShakePhone')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Advanced Sensor Shortcuts Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#1F1F1F]">
        <div className="p-3 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#C5A059]" />
            <div>
              <h4 className="text-xs font-bold text-white">{t('phoneShakeTrigger')}</h4>
              <p className="text-[10px] text-gray-400">{t('shakePhoneDesc')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShakeToTrigger(!shakeToTrigger)}
            className={`px-3 py-1 rounded-xl text-[10px] font-extrabold border transition-all ${
              shakeToTrigger
                ? 'bg-emerald-500 text-black border-emerald-500'
                : 'bg-[#1A1A1A] text-gray-400 border-[#333]'
            }`}
          >
            {shakeToTrigger ? t('activeStatus') : t('offStatus')}
          </button>
        </div>

        <div className="p-3 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-blue-400" />
            <div>
              <h4 className="text-xs font-bold text-white">{t('liveGeolocationTracking')}</h4>
              <p className="text-[10px] text-gray-400 font-mono">{t('accuracyMeters', { meters: gpsData.accuracy })}</p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/30">
            {t('gpsLocked')}
          </span>
        </div>
      </div>
    </div>
  );
};
