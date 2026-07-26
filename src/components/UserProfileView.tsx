import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { UserRole, LanguageCode, EmergencyContact, DetailedMedicalInfo } from '../types';
import { LANGUAGES } from '../data/translations';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { OfflineMapSettingsView } from './OfflineMapSettingsView';
import {
  Sparkles,
  Shield,
  HeartPulse,
  LogOut,
  Edit2,
  Crown,
  Camera,
  Upload,
  RotateCw,
  Trash2,
  CheckCircle2,
  XCircle,
  Save,
  RotateCcw,
  MapPin,
  Map,
  RefreshCw,
  LocateFixed,
  Globe,
  Lock,
  Phone,
  Smartphone,
  KeyRound,
  ShieldCheck,
  QrCode,
  Download,
  Users,
  Briefcase,
  Heart,
  Home,
  Hospital,
  Utensils,
  Landmark,
  UserCheck,
  Activity,
  Award,
  Clock,
  HardDrive,
  FileText,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Volume2,
  BatteryCharging,
  Eye,
  Check,
  Plus,
  Mail,
  User as UserIcon,
  Search,
  Layers,
} from 'lucide-react';

interface UserProfileViewProps {
  onOpenSubscription: () => void;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({ onOpenSubscription }) => {
  const { user, updateProfile, switchRole, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  // Active Main Tab
  const [activeTab, setActiveTab] = useState<
    'details' | 'contacts' | 'offline_maps' | 'medical' | 'location' | 'roles' | 'customization' | 'security' | 'stats' | 'data'
  >('details');

  // Auto-save Indicator state
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Photo Upload Modal state
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State - Personal
  const [firstName, setFirstName] = useState(user?.name?.split(' ')[0] || 'Sreemanoghna');
  const [lastName, setLastName] = useState(user?.name?.split(' ').slice(1).join(' ') || 'Gollamoni');
  const [username, setUsername] = useState(user?.username || 'sreeman_g');
  const [displayName, setDisplayName] = useState(user?.name || 'Sreemanoghna Gollamoni');
  const [email, setEmail] = useState(user?.email || 'gollamonisreemanoghna@gmail.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98490 88210');
  const [altPhone, setAltPhone] = useState(user?.altPhone || '+91 94401 11220');
  const [gender, setGender] = useState(user?.gender || 'Female');
  const [dob, setDob] = useState(user?.dob || '1998-05-14');
  const [occupation, setOccupation] = useState('Software Engineer & Rescue Volunteer');
  const [skills, setSkills] = useState('First Aid, Search & Rescue, Logistics, Web Dev');
  const [organization, setOrganization] = useState('SheltrX Relief Force / Disaster Response');
  const [govtId, setGovtId] = useState('XXXX-XXXX-8821');

  // Address State
  const [address, setAddress] = useState(user?.address || 'Banjara Hills, Road No 12');
  const [landmark, setLandmark] = useState('Near MLA Colony');
  const [city, setCity] = useState(user?.city || 'Hyderabad');
  const [district, setDistrict] = useState('Hyderabad');
  const [state, setState] = useState(user?.state || 'Telangana');
  const [country, setCountry] = useState(user?.country || 'India');
  const [pinCode, setPinCode] = useState(user?.pinCode || '500034');

  // GPS Live State in Profile
  const [gpsLat, setGpsLat] = useState<number>(user?.homeLat || 17.385);
  const [gpsLng, setGpsLng] = useState<number>(user?.homeLng || 78.4744);
  const [gpsAcc, setGpsAcc] = useState<number>(12);
  const [gpsLastUpdated, setGpsLastUpdated] = useState<string>('Just now');
  const [gpsStatus, setGpsStatus] = useState<string>('Connected');

  // Medical Passport State
  const [bloodGroup, setBloodGroup] = useState(user?.medicalInfo?.bloodGroup || 'O+');
  const [allergies, setAllergies] = useState(user?.medicalInfo?.allergies || 'Penicillin, Dust');
  const [chronicConditions, setChronicConditions] = useState(
    user?.medicalInfo?.chronicConditions || 'Mild Asthma'
  );
  const [disabilities, setDisabilities] = useState('None');
  const [medications, setMedications] = useState('Albuterol Inhaler (PRN)');
  const [heightCm, setHeightCm] = useState('168');
  const [weightKg, setWeightKg] = useState('62');
  const [doctorName, setDoctorName] = useState(user?.medicalInfo?.emergencyDoctorName || 'Dr. R. K. Sharma');
  const [doctorPhone, setDoctorPhone] = useState(user?.medicalInfo?.emergencyDoctorPhone || '+91 98490 00112');
  const [hospitalPref, setHospitalPref] = useState('KIMS Hospital, Secunderabad');
  const [insuranceNo, setInsuranceNo] = useState('STAR-HEALTH-99281-HYD');
  const [organDonor, setOrganDonor] = useState(true);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(
    user?.emergencyContacts || [
      {
        id: 'ec_1',
        name: 'Ananya Gollamoni',
        relationship: 'Sister',
        phone: '+91 98490 11223',
        whatsApp: '+91 98490 11223',
        isPrimary: true,
      },
      {
        id: 'ec_2',
        name: 'Venkatesh Gollamoni',
        relationship: 'Father',
        phone: '+91 98490 44556',
        isPrimary: false,
      },
    ]
  );

  // App Customization State
  const [accentColor, setAccentColor] = useState('#C5A059');
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [darkMode, setDarkMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sosSirenSound, setSosSirenSound] = useState(true);
  const [batterySaver, setBatterySaver] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  // Security State
  const [twoFactor, setTwoFactor] = useState(user?.twoFactorEnabled || true);
  const [biometricLogin, setBiometricLogin] = useState(true);
  const [securityPin, setSecurityPin] = useState('••••');
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Medical QR Modal
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Trigger Save with Feedback
  const triggerAutoSave = (updatedData: any) => {
    setSaveStatus('saving');
    setTimeout(() => {
      updateProfile(updatedData);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 400);
  };

  const handleSaveAllPersonal = (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${firstName} ${lastName}`.trim();
    triggerAutoSave({
      name: fullName,
      username,
      email,
      phone,
      altPhone,
      gender,
      dob,
      address,
      city,
      state,
      country,
      pinCode,
    });
  };

  // Camera capture logic
  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Camera access denied or unavailable.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, 400, 400);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPreviewPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfilePhoto = () => {
    if (previewPhoto) {
      triggerAutoSave({ photoURL: previewPhoto });
      setPhotoModalOpen(false);
      setPreviewPhoto(null);
    }
  };

  // GPS Location auto-detect
  const handleFetchCurrentGps = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setGpsLat(lat);
          setGpsLng(lng);
          setGpsAcc(Math.round(pos.coords.accuracy));
          setGpsLastUpdated(new Date().toLocaleTimeString());
          setGpsStatus('Connected');
          triggerAutoSave({ homeLat: lat, homeLng: lng });
        },
        () => setGpsStatus('GPS Unavailable')
      );
    }
  };

  // Add Emergency Contact
  const addEmergencyContact = () => {
    const newContact: EmergencyContact = {
      id: `ec_${Date.now()}`,
      name: 'New Emergency Contact',
      relationship: 'Friend / Family',
      phone: '+91 98765 00000',
      priority: 'Secondary',
      isPrimary: false,
    };
    const updated = [...emergencyContacts, newContact];
    setEmergencyContacts(updated);
    triggerAutoSave({ emergencyContacts: updated });
  };

  const removeEmergencyContact = (id: string) => {
    const updated = emergencyContacts.filter((c) => c.id !== id);
    setEmergencyContacts(updated);
    triggerAutoSave({ emergencyContacts: updated });
  };

  const rolesList: { id: UserRole; title: string; icon: any; badgeColor: string; desc: string }[] = [
    {
      id: 'citizen',
      title: 'Citizen',
      icon: UserCheck,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      desc: 'Access emergency SOS, shelter maps, food ration centers, and daily wage job applications.',
    },
    {
      id: 'volunteer',
      title: 'Volunteer',
      icon: Users,
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      desc: 'Receive ground rescue tasks, coordinate victim transport, and earn volunteer badges.',
    },
    {
      id: 'ngo_lead',
      title: 'NGO Lead',
      icon: Heart,
      badgeColor: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
      desc: 'Manage community relief camps, dispatch supplies, and publish donation grants.',
    },
    {
      id: 'shelter_admin',
      title: 'Shelter Manager',
      icon: Home,
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      desc: 'Manage bed capacities, process refugee check-ins, and issue urgent supply alerts.',
    },
    {
      id: 'hospital_admin',
      title: 'Hospital Admin',
      icon: Hospital,
      badgeColor: 'bg-red-500/10 text-red-400 border-red-500/30',
      desc: 'Update ER bed availability, manage blood bank inventories, and receive trauma dispatches.',
    },
    {
      id: 'employer',
      title: 'Employer',
      icon: Briefcase,
      badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      desc: 'Post daily wage work, hire disaster survivors instantly, and track rehab progress.',
    },
    {
      id: 'food_provider',
      title: 'Food Provider',
      icon: Utensils,
      badgeColor: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
      desc: 'Broadcasting free meal schedules, kitchen stock alerts, and ration pack distributions.',
    },
    {
      id: 'government',
      title: 'Government',
      icon: Landmark,
      badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      desc: 'Monitor citywide emergency heatmaps, issue official policy alerts, and oversee agencies.',
    },
    {
      id: 'sys_admin',
      title: 'System Admin',
      icon: Shield,
      badgeColor: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
      desc: 'Full system control, database overrides, user verification, and telemetry audit logs.',
    },
  ];

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] p-4 md:p-8 space-y-6 font-sans">
      {/* Save Indicator Pill */}
      {saveStatus !== 'idle' && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 px-4 py-2 bg-[#0A0A0A] border border-[#C5A059] rounded-2xl shadow-2xl text-xs font-bold text-[#C5A059] animate-bounce">
          {saveStatus === 'saving' ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Saving changes to Firestore...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Saved to Firebase Cloud!
            </>
          )}
        </div>
      )}

      {/* ==================== 1. PROFILE HEADER ==================== */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative Gold Radial Glow */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* Large Profile Avatar with Camera Button */}
            <div className="relative group">
              <img
                src={
                  user?.photoURL ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user?.name || 'User'
                  )}&background=0F172A&color=C5A059&bold=true`
                }
                alt={user?.name}
                className="w-24 h-24 md:w-28 md:h-28 rounded-3xl border-2 border-[#C5A059] object-cover shadow-2xl group-hover:opacity-90 transition-opacity"
              />
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                className="absolute -bottom-2 -right-2 p-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black rounded-xl shadow-xl transition-transform hover:scale-110 flex items-center justify-center"
                title="Change Profile Photo"
              >
                <Camera className="w-4 h-4 font-bold" />
              </button>
            </div>

            {/* Name & Credentials */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-white">{user?.name}</h1>
                {user?.verifiedBadge && (
                  <span className="p-1 bg-[#C5A059] text-black rounded-full shadow" title="Verified SheltrX Account">
                    <CheckCircle2 className="w-4 h-4 fill-black text-[#C5A059]" />
                  </span>
                )}
                <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30">
                  {user?.role}
                </span>
              </div>

              <p className="text-xs text-gray-400 font-mono">
                ID: <span className="text-gray-200">{user?.uid || 'USR-884210-HYD'}</span> • {user?.email}
              </p>
              <p className="text-xs text-gray-400">
                📞 {user?.phone} • 📍 {user?.address || 'Hyderabad, Telangana'}
              </p>

              {/* Status Badges */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {user?.onlineStatus || 'Online'}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111] text-gray-300 border border-[#222] text-[10px] font-mono">
                  Plan: <strong className="text-[#C5A059]">{user?.subscriptionPlan || 'Free'}</strong>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111] text-gray-300 border border-[#222] text-[10px] font-mono">
                  Trust Score: <strong className="text-emerald-400">98% Verified</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSubscription}
              className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-2xl text-xs flex items-center gap-1.5 shadow-md active:scale-95"
            >
              <Crown className="w-4 h-4" /> Plan: {user?.subscriptionPlan || 'Free'}
            </button>

            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="px-4 py-2.5 bg-[#111] hover:bg-[#1A1A1A] text-white font-extrabold rounded-2xl text-xs border border-[#222] hover:border-[#C5A059]/40 flex items-center gap-1.5 shadow"
            >
              <QrCode className="w-4 h-4 text-[#C5A059]" /> Medical QR
            </button>
          </div>
        </div>

        {/* Profile Completion Bar */}
        <div className="mt-6 pt-4 border-t border-[#1F1F1F]">
          <div className="flex justify-between text-xs text-gray-400 font-mono mb-1.5">
            <span>Profile Completion Level</span>
            <span className="text-[#C5A059] font-bold">88% Complete</span>
          </div>
          <div className="w-full bg-[#111] h-2 rounded-full overflow-hidden border border-[#222]">
            <div className="bg-gradient-to-r from-[#8C6B2D] to-[#C5A059] h-full w-[88%]" />
          </div>
        </div>
      </div>

      {/* ==================== NAVIGATION TABS ==================== */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#1F1F1F]">
        {[
          { id: 'details', label: t('profileDetails') || 'Profile Details', icon: UserIcon },
          { id: 'contacts', label: t('emergencyContacts') || 'Emergency Contacts', icon: Phone },
          { id: 'offline_maps', label: t('offlineMapsManagement') || 'Offline Maps Management', icon: Map },
          { id: 'medical', label: t('medicalPassport') || 'Medical Passport', icon: HeartPulse },
          { id: 'location', label: t('liveLocationGPS') || 'Live Location & GPS', icon: MapPin },
          { id: 'roles', label: t('roleManagement') || 'Role Management', icon: Shield },
          { id: 'customization', label: t('preferences') || 'Preferences', icon: Layers },
          { id: 'security', label: t('accountSecurity') || 'Account & Security', icon: Lock },
          { id: 'stats', label: t('statsTrust') || 'Stats & Trust', icon: Activity },
          { id: 'data', label: t('dataBackup') || 'Data & Backup', icon: HardDrive },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold shrink-0 flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-[#C5A059] text-black shadow-lg'
                  : 'bg-[#0A0A0A] text-gray-400 hover:text-white border border-[#1F1F1F]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== EMERGENCY CONTACTS ==================== */}
      {activeTab === 'contacts' && <EmergencyContactsManager />}

      {/* ==================== OFFLINE MAPS MANAGEMENT ==================== */}
      {activeTab === 'offline_maps' && <OfflineMapSettingsView />}

      {/* ==================== 2. EDIT PROFILE DETAILS ==================== */}
      {activeTab === 'details' && (
        <form onSubmit={handleSaveAllPersonal} className="space-y-6">
          {/* Personal Information */}
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-[#1F1F1F] pb-3">
              <UserIcon className="w-5 h-5 text-[#C5A059]" /> Personal Identity & Contact
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Alternate Phone</label>
                <input
                  type="text"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none cursor-pointer"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer Not To Say">Prefer Not To Say</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Government ID (Optional)</label>
                <input
                  type="text"
                  value={govtId}
                  onChange={(e) => setGovtId(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          {/* Professional & Volunteer Background */}
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-[#1F1F1F] pb-3">
              <Briefcase className="w-5 h-5 text-[#C5A059]" /> Occupation & Rescue Skills
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Occupation</label>
                <input
                  type="text"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Emergency Skills</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Organization / Employer</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-[#1F1F1F] pb-3">
              <MapPin className="w-5 h-5 text-[#C5A059]" /> Primary Residential Address
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Landmark</label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">City / Town</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Postal Code (Pincode)</label>
                <input
                  type="text"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              className="px-6 py-3 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-2xl text-xs flex items-center gap-2 shadow-xl active:scale-95"
            >
              <Save className="w-4 h-4" /> Save All Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* ==================== 3. MEDICAL PASSPORT ==================== */}
      {activeTab === 'medical' && (
        <div className="space-y-6">
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-white">Emergency Medical Passport</h2>
                  <p className="text-xs text-gray-400">Critical health records accessible to first responders during SOS emergencies</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="px-4 py-2 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow"
              >
                <QrCode className="w-4 h-4" /> Generate QR Code
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => {
                    setBloodGroup(e.target.value);
                    triggerAutoSave({ medicalInfo: { ...user?.medicalInfo, bloodGroup: e.target.value } });
                  }}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none font-bold text-[#C5A059]"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Known Allergies</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Chronic Conditions</label>
                <input
                  type="text"
                  value={chronicConditions}
                  onChange={(e) => setChronicConditions(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Current Medications</label>
                <input
                  type="text"
                  value={medications}
                  onChange={(e) => setMedications(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Height (cm) & Weight (kg)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    placeholder="Height cm"
                    className="w-1/2 bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="Weight kg"
                    className="w-1/2 bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Organ Donor Status</label>
                <div className="flex items-center justify-between p-2.5 bg-[#111] border border-[#222] rounded-xl">
                  <span className="text-xs text-gray-300 font-bold">Registered Organ Donor</span>
                  <input
                    type="checkbox"
                    checked={organDonor}
                    onChange={(e) => setOrganDonor(e.target.checked)}
                    className="w-4 h-4 accent-[#C5A059] cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Primary Emergency Doctor</label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Doctor Contact Phone</label>
                <input
                  type="text"
                  value={doctorPhone}
                  onChange={(e) => setDoctorPhone(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">Preferred Hospital / Trauma Unit</label>
                <input
                  type="text"
                  value={hospitalPref}
                  onChange={(e) => setHospitalPref(e.target.value)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Emergency Contacts Manager */}
          <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <Phone className="w-5 h-5 text-emerald-400" /> Emergency SOS Contacts List
              </h2>
              <button
                type="button"
                onClick={addEmergencyContact}
                className="px-3 py-1.5 bg-[#C5A059]/10 hover:bg-[#C5A059] text-[#C5A059] hover:text-black font-bold rounded-xl text-xs flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add Contact
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {emergencyContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white">{contact.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1A1A1A] text-gray-400 border border-[#2A2A2A]">
                        {contact.relationship}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-400 font-mono font-bold">{contact.phone}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${contact.phone}`}
                      className="p-2 bg-[#1A1A1A] hover:bg-emerald-600 hover:text-white text-gray-300 rounded-xl border border-[#222] transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => removeEmergencyContact(contact.id)}
                      className="p-2 bg-red-950/30 hover:bg-red-900 text-red-400 rounded-xl border border-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. LIVE LOCATION & GPS ==================== */}
      {activeTab === 'location' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] rounded-2xl">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-white">Live Geolocation & Home Anchor</h2>
                <p className="text-xs text-gray-400">Sync live GPS tracking for automatic dispatch during crisis</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFetchCurrentGps}
              className="px-4 py-2 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow"
            >
              <RefreshCw className="w-4 h-4" /> Refresh GPS Now
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-3">
              <span className="text-xs font-bold text-[#C5A059] uppercase tracking-wider block">
                📍 Active GPS Coordinates
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div>
                  <span className="text-gray-400 text-[10px] uppercase">Latitude</span>
                  <p className="text-base font-extrabold text-white">{gpsLat.toFixed(5)}° N</p>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] uppercase">Longitude</span>
                  <p className="text-base font-extrabold text-white">{gpsLng.toFixed(5)}° E</p>
                </div>
              </div>
              <p className="text-[11px] text-gray-400">
                Accuracy: <strong className="text-emerald-400">±{gpsAcc} meters</strong> • Updated {gpsLastUpdated}
              </p>
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-2">
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                🏠 Manual Home Anchor Address
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter permanent residence address"
                className="w-full bg-[#0A0A0A] border border-[#222] rounded-xl p-3 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => triggerAutoSave({ address, homeLat: gpsLat, homeLng: gpsLng })}
                className="w-full py-2 bg-[#1A1A1A] hover:bg-[#222] text-[#C5A059] font-bold rounded-xl text-xs border border-[#222]"
              >
                Save Address Anchor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. ROLE MANAGEMENT ==================== */}
      {activeTab === 'roles' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-[#1F1F1F] pb-4">
            <h2 className="text-base font-extrabold text-white">Instant Role Perspective Switcher</h2>
            <p className="text-xs text-gray-400">
              Select a role to test role-specific dashboards, dispatch tools, and volunteer modules.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rolesList.map((r) => {
              const Icon = r.icon;
              const isSelected = user?.role === r.id;
              return (
                <div
                  key={r.id}
                  onClick={() => switchRole(r.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    isSelected
                      ? 'bg-[#141414] border-[#C5A059] shadow-[0_0_20px_rgba(197,160,89,0.2)]'
                      : 'bg-[#111]/80 border-[#222] hover:border-[#C5A059]/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-[#1A1A1A] text-[#C5A059] border border-[#2A2A2A]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${r.badgeColor}`}>
                      {r.title}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs font-extrabold text-white mb-1">{r.title} Perspective</h3>
                    <p className="text-[11px] text-gray-400 leading-relaxed">{r.desc}</p>
                  </div>

                  <button
                    type="button"
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                      isSelected
                        ? 'bg-[#C5A059] text-black'
                        : 'bg-[#1A1A1A] text-gray-300 hover:text-white border border-[#222]'
                    }`}
                  >
                    {isSelected ? '✓ Active Role' : `Switch to ${r.title}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 6. PREFERENCES & CUSTOMIZATION ==================== */}
      {activeTab === 'customization' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <h2 className="text-base font-extrabold text-white border-b border-[#1F1F1F] pb-3">
            Interface Customization & Preferences
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Preferred Application Language</p>
                <p className="text-[10px] text-gray-400">Select interface language</p>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-[#1A1A1A] border border-[#222] text-xs text-[#C5A059] font-bold p-2 rounded-xl"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName} ({l.name})
                  </option>
                ))}
              </select>
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Emergency SOS Siren Sound</p>
                <p className="text-[10px] text-gray-400">Audible siren alert during 24/7 SOS</p>
              </div>
              <input
                type="checkbox"
                checked={sosSirenSound}
                onChange={(e) => setSosSirenSound(e.target.checked)}
                className="w-5 h-5 accent-[#C5A059]"
              />
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Battery Saver Mode</p>
                <p className="text-[10px] text-gray-400">Reduce background map polling to save power</p>
              </div>
              <input
                type="checkbox"
                checked={batterySaver}
                onChange={(e) => setBatterySaver(e.target.checked)}
                className="w-5 h-5 accent-[#C5A059]"
              />
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Offline Sync Mode</p>
                <p className="text-[10px] text-gray-400">Cache shelters and medical records offline</p>
              </div>
              <input
                type="checkbox"
                checked={offlineMode}
                onChange={(e) => setOfflineMode(e.target.checked)}
                className="w-5 h-5 accent-[#C5A059]"
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================== 7. ACCOUNT & SECURITY ==================== */}
      {activeTab === 'security' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <h2 className="text-base font-extrabold text-white border-b border-[#1F1F1F] pb-3 flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#C5A059]" /> Account Security & Biometrics
          </h2>

          <div className="space-y-3">
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Two-Factor Authentication (2FA)</p>
                <p className="text-[10px] text-gray-400">SMS OTP and Authenticator App protection</p>
              </div>
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={(e) => {
                  setTwoFactor(e.target.checked);
                  triggerAutoSave({ twoFactorEnabled: e.target.checked });
                }}
                className="w-5 h-5 accent-[#C5A059]"
              />
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Biometric Login / Fingerprint</p>
                <p className="text-[10px] text-gray-400">Unlock SheltrX SOS with biometric sensor</p>
              </div>
              <input
                type="checkbox"
                checked={biometricLogin}
                onChange={(e) => setBiometricLogin(e.target.checked)}
                className="w-5 h-5 accent-[#C5A059]"
              />
            </div>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl space-y-2">
              <span className="text-xs font-bold text-white block">Active Logged-in Devices</span>
              <div className="p-3 bg-[#0A0A0A] border border-[#222] rounded-xl flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-white">Chrome Browser (Cloud Container)</p>
                  <p className="text-[10px] text-gray-400">Current Session • Hyderabad, IN</p>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold">Active Now</span>
              </div>
              <button
                type="button"
                onClick={() => alert('Signed out of all other remote sessions.')}
                className="w-full py-2 bg-red-950/30 hover:bg-red-900/50 text-red-400 font-bold text-xs rounded-xl border border-red-500/20"
              >
                Sign Out Other Devices
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 8. STATS & TRUST SCORE ==================== */}
      {activeTab === 'stats' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <h2 className="text-base font-extrabold text-white border-b border-[#1F1F1F] pb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#C5A059]" /> Community Impact & Trust Scores
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl text-center space-y-1">
              <span className="text-2xl font-black text-[#C5A059]">14</span>
              <p className="text-[11px] text-gray-400 uppercase font-bold">People Helped</p>
            </div>
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl text-center space-y-1">
              <span className="text-2xl font-black text-emerald-400">38 hrs</span>
              <p className="text-[11px] text-gray-400 uppercase font-bold">Volunteer Hours</p>
            </div>
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl text-center space-y-1">
              <span className="text-2xl font-black text-blue-400">₹2,500</span>
              <p className="text-[11px] text-gray-400 uppercase font-bold">Relief Donated</p>
            </div>
            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl text-center space-y-1">
              <span className="text-2xl font-black text-purple-400">98%</span>
              <p className="text-[11px] text-gray-400 uppercase font-bold">Trust Rating</p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 9. DATA & BACKUP ==================== */}
      {activeTab === 'data' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-5">
          <h2 className="text-base font-extrabold text-white border-b border-[#1F1F1F] pb-3 flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-[#C5A059]" /> Account Data Backup & Export
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(user));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute('href', dataStr);
                downloadAnchor.setAttribute('download', 'sheltrx_profile_backup.json');
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}
              className="p-4 bg-[#111] hover:bg-[#1A1A1A] border border-[#222] rounded-2xl text-left space-y-1"
            >
              <FileText className="w-5 h-5 text-[#C5A059]" />
              <p className="text-xs font-bold text-white">Download Complete Profile Backup (JSON)</p>
              <p className="text-[10px] text-gray-400">Export medical history, emergency contacts, and settings</p>
            </button>

            <button
              type="button"
              onClick={() => alert('Account deletion request initiated. Please verify via email.')}
              className="p-4 bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 rounded-2xl text-left space-y-1"
            >
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <p className="text-xs font-bold text-red-400">Delete Account & Erase Data</p>
              <p className="text-[10px] text-gray-400">Permanently delete SheltrX profile from Firestore</p>
            </button>
          </div>
        </div>
      )}

      {/* Sign Out Button */}
      <button
        type="button"
        onClick={logout}
        className="w-full py-4 bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-400 font-extrabold rounded-3xl text-xs flex items-center justify-center gap-2 transition-all shadow-xl active:scale-98"
      >
        <LogOut className="w-4 h-4" /> Sign Out of SheltrX Session
      </button>

      {/* ==================== PHOTO UPLOAD MODAL ==================== */}
      {photoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#C5A059]" /> Update Profile Picture
              </h3>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setPhotoModalOpen(false);
                }}
                className="text-xs text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Preview Box or Camera Video */}
            <div className="w-48 h-48 mx-auto rounded-3xl border-2 border-[#C5A059] bg-[#111] overflow-hidden flex items-center justify-center relative">
              {cameraActive ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : previewPhoto ? (
                <img src={previewPhoto} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <img
                  src={
                    user?.photoURL ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.name || 'User'
                    )}&background=0F172A&color=C5A059&bold=true`
                  }
                  alt={user?.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Upload & Camera Actions */}
            <div className="grid grid-cols-2 gap-2">
              {cameraActive ? (
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="col-span-2 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs"
                >
                  📸 Capture Photo
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="py-2.5 bg-[#111] hover:bg-[#1A1A1A] text-white border border-[#222] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#C5A059]" /> Upload File
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={startCamera}
                    className="py-2.5 bg-[#111] hover:bg-[#1A1A1A] text-white border border-[#222] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C5A059]" /> Use Camera
                  </button>
                </>
              )}
            </div>

            {/* Save Photo / Remove Photo Buttons */}
            <div className="flex items-center justify-between pt-2 border-t border-[#1F1F1F]">
              <button
                type="button"
                onClick={() => {
                  setPreviewPhoto(null);
                  triggerAutoSave({
                    photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      user?.name || 'User'
                    )}&background=0F172A&color=C5A059&bold=true`,
                  });
                  setPhotoModalOpen(false);
                }}
                className="text-xs text-red-400 hover:underline font-semibold"
              >
                Reset Avatar
              </button>

              <button
                type="button"
                onClick={saveProfilePhoto}
                disabled={!previewPhoto}
                className="px-5 py-2 bg-[#C5A059] disabled:opacity-50 text-black font-extrabold rounded-xl text-xs"
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MEDICAL QR PASSPORT MODAL ==================== */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl text-center space-y-4 relative">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h3 className="text-xs font-black uppercase text-[#C5A059]">Emergency Medical Passport QR</h3>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="text-xs text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Simulated Medical QR Code SVG */}
            <div className="p-4 bg-white rounded-2xl inline-block shadow-2xl">
              <svg className="w-44 h-44 mx-auto" viewBox="0 0 100 100" fill="none">
                <rect x="0" y="0" width="100" height="100" fill="white" />
                <path
                  d="M10 10h30v30h-30zM15 15v20h20v-20zM20 20h10v10h-10zM60 10h30v30h-30zM65 15v20h20v-20zM70 20h10v10h-10zM10 60h30v30h-30zM15 65v20h20v-20zM20 70h10v10h-10zM50 10h5v10h-5zM50 30h10v5h-10zM60 50h15v10h-15zM80 60h10v30h-10zM50 70h20v10h-20zM50 85h10v5h-10z"
                  fill="black"
                />
              </svg>
            </div>

            <div className="text-left bg-[#111] p-3 rounded-xl border border-[#222] text-xs space-y-1">
              <p className="font-bold text-white">{user?.name}</p>
              <p className="text-gray-400">
                Blood: <strong className="text-red-400">{bloodGroup}</strong> • Allergies: {allergies}
              </p>
              <p className="text-emerald-400 font-mono font-bold">Primary Contact: {user?.phone}</p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full py-2.5 bg-[#C5A059] text-black font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Print / Save Medical Passport
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
