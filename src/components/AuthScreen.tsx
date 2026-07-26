import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  ShieldAlert,
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  KeyRound,
  Globe,
  Heart,
  Home,
  Hospital,
  Briefcase,
  Utensils,
  Landmark,
  UserCheck,
  Users,
  ChevronLeft,
} from 'lucide-react';
import { UserRole } from '../types';
import { LANGUAGES } from '../data/translations';

interface RoleOption {
  id: UserRole;
  title: string;
  icon: React.ElementType;
  badge: string;
  badgeColor: string;
  description: string;
  features: string[];
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'citizen',
    title: 'Citizen',
    icon: UserCheck,
    badge: '👤 Family in Need',
    badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    description: 'Individuals, families seeking emergency shelter, food aid, healthcare, and daily wage work.',
    features: ['Instant 24/7 SOS', 'Live GPS Shelter Maps', 'Find Nearby Food & Jobs'],
  },
  {
    id: 'volunteer',
    title: 'Volunteer',
    icon: Users,
    badge: '🙋 Ground Relief',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    description: 'Community members, rescue assistants, and logistics coordinators ready to help on the ground.',
    features: ['Rescue Task Feed', 'Volunteer Badges', 'Ground Coordination'],
  },
  {
    id: 'ngo_lead',
    title: 'NGO',
    icon: Heart,
    badge: '❤️ Relief Org',
    badgeColor: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    description: 'Non-profit relief organizations, humanitarian foundations, and crisis response units.',
    features: ['Manage Relief Camps', 'Resource Allocation', 'Donation Grants'],
  },
  {
    id: 'shelter_admin',
    title: 'Shelter Manager',
    icon: Home,
    badge: '🏠 Emergency Shelter',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    description: 'Shelter directors, relief camp managers, and emergency bed availability coordinators.',
    features: ['Live Bed Availability', 'Supply Requests', 'Refugee Check-in'],
  },
  {
    id: 'hospital_admin',
    title: 'Hospital Admin',
    icon: Hospital,
    badge: '🏥 Medical Center',
    badgeColor: 'bg-red-500/10 text-red-400 border-red-500/30',
    description: 'Hospitals, trauma units, ambulance networks, and emergency medical bed controllers.',
    features: ['ICU & ER Bed Status', 'Blood Bank Stocks', 'Trauma Dispatch'],
  },
  {
    id: 'employer',
    title: 'Employer',
    icon: Briefcase,
    badge: '💼 Job Provider',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    description: 'Employers, daily wage labor contractors, and companies hiring disaster survivors.',
    features: ['Post Daily Wage Jobs', 'Instant Worker Hire', 'Rehabilitation Support'],
  },
  {
    id: 'food_provider',
    title: 'Food Provider',
    icon: Utensils,
    badge: '🍲 Food & Ration',
    badgeColor: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    description: 'Community kitchens, food donors, canteens, and ration distribution centers.',
    features: ['Meal Counter Alerts', 'Food Distribution Maps', 'Ration Stocking'],
  },
  {
    id: 'government',
    title: 'Government',
    icon: Landmark,
    badge: '🏛 Disaster Agency',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    description: 'Municipal authorities, disaster response forces (NDRF), police, and policy officials.',
    features: ['Citywide SOS Monitor', 'Government Scheme Ads', 'Agency Dispatch'],
  },
];

export const AuthScreen: React.FC = () => {
  const { loginWithGoogle, loginWithEmail, signUpWithEmail } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [step, setStep] = useState<'role_selection' | 'auth_form'>('role_selection');
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('gollamonisreemanoghna@gmail.com');
  const [password, setPassword] = useState('●●●●●●●●');
  const [name, setName] = useState('Sreemanoghna Gollamoni');
  const [loading, setLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep('auth_form');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        if (!email || !password) {
          setErrorMessage('Please enter both email and password.');
          setLoading(false);
          return;
        }
        await loginWithEmail(email, password, selectedRole);
      } else {
        if (!name || !email || !password) {
          setErrorMessage('Please fill in all required account fields.');
          setLoading(false);
          return;
        }
        await signUpWithEmail(name, email, password, selectedRole);
      }
    } catch (err) {
      setErrorMessage('Authentication failed. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogle(selectedRole);
    } catch (err) {
      setErrorMessage('Google Sign-In service error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentRoleObj = ROLE_OPTIONS.find((r) => r.id === selectedRole) || ROLE_OPTIONS[0];

  return (
    <div className="min-h-screen w-full bg-[#050505] text-[#F5F5F5] flex flex-col justify-between relative overflow-x-hidden font-sans">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#C5A059]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Bar */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-[#1F1F1F] bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059] flex items-center justify-center shadow-md">
            <ShieldAlert className="w-6 h-6 text-black font-bold" />
          </div>
          <div>
            <span className="text-xl font-black text-[#C5A059]">
              SheltrX
            </span>
            <p className="text-[10px] text-gray-400 font-medium">Emergency Assistance & Recovery Platform</p>
          </div>
        </div>

        {/* Language Selector */}
        <div className="flex items-center gap-2 bg-[#111] border border-[#222] rounded-full px-3 py-1.5 text-xs text-gray-300">
          <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent text-gray-200 font-medium focus:outline-none cursor-pointer text-xs"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#111] text-white">
                {lang.nativeName} ({lang.name})
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 md:p-8">
        <AnimatePresence mode="wait">
          {step === 'role_selection' ? (
            <motion.div
              key="role_step"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-4xl bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 md:p-8 shadow-2xl relative"
            >
              <div className="text-center max-w-2xl mx-auto mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059] text-[11px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Step 1: Select Your Operating Role
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-2">
                  Welcome to SheltrX
                </h1>
                <p className="text-xs text-gray-400 leading-relaxed">
                  SheltrX connects citizens, volunteers, NGOs, shelters, hospitals, employers, and government agencies. Select your role to unlock your tailored dashboard and emergency tools.
                </p>
              </div>

              {/* 8 Modern Role Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ROLE_OPTIONS.map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.id;
                  return (
                    <div
                      key={role.id}
                      onClick={() => handleRoleSelect(role.id)}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                        isSelected
                          ? 'bg-[#141414] border-[#C5A059] shadow-[0_0_20px_rgba(197,160,89,0.2)]'
                          : 'bg-[#111]/70 border-[#222] hover:border-[#C5A059]/50 hover:bg-[#141414]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className={`p-3 rounded-xl bg-[#1A1A1A] border border-[#2A2A2A] text-[#C5A059] group-hover:scale-105 transition-transform`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${role.badgeColor}`}>
                            {role.badge}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-white mb-1 group-hover:text-[#C5A059] transition-colors">
                          {role.title}
                        </h3>
                        <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
                          {role.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#1A1A1A] space-y-1">
                        {role.features.map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[10px] text-gray-300">
                            <CheckCircle2 className="w-3 h-3 text-[#C5A059]" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="mt-4 w-full py-2 bg-[#C5A059]/10 hover:bg-[#C5A059] text-[#C5A059] hover:text-black font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
                      >
                        Continue as {role.title} <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="auth_step"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0A0A0A] backdrop-blur-xl border border-[#1F1F1F] rounded-3xl p-6 md:p-8 shadow-2xl relative"
            >
              {/* Back to Role Selection Button */}
              <button
                type="button"
                onClick={() => setStep('role_selection')}
                className="inline-flex items-center gap-1 text-xs text-[#C5A059] hover:underline font-semibold mb-4"
              >
                <ChevronLeft className="w-4 h-4" /> Change Role
              </button>

              {/* Selected Role Badge */}
              <div className="p-3 bg-[#111] border border-[#222] rounded-2xl flex items-center justify-between mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-[#1A1A1A] rounded-xl text-[#C5A059]">
                    <currentRoleObj.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-medium">Selected Operating Role</p>
                    <p className="text-xs font-bold text-white">{currentRoleObj.title}</p>
                  </div>
                </div>
                <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${currentRoleObj.badgeColor}`}>
                  {currentRoleObj.badge}
                </span>
              </div>

              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white mb-1">
                  {mode === 'signin' ? t('welcomeBack') : 'Create SheltrX Account'}
                </h2>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {mode === 'signin' ? t('loginToAccess') : 'Enter your credentials to secure your role-based dashboard.'}
                </p>
              </div>

              {/* Mode Tabs */}
              <div className="flex bg-[#111] p-1 rounded-xl border border-[#222] mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    mode === 'signin'
                      ? 'bg-[#C5A059] text-black shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t('signIn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    mode === 'signup'
                      ? 'bg-[#C5A059] text-black shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t('signUp')}
                </button>
              </div>

              {/* Google Sign-In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-[#111] hover:bg-[#1A1A1A] text-white border border-[#222] hover:border-[#C5A059]/50 rounded-xl py-3 px-4 text-xs font-bold transition-all shadow-md active:scale-98 mb-5 group"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center my-4">
                <div className="flex-1 border-t border-[#222]" />
                <span className="px-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">
                  Or continue with email
                </span>
                <div className="flex-1 border-t border-[#222]" />
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMessage && (
                  <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-xs text-red-400 font-medium">
                    {errorMessage}
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('namePlaceholder')}
                        className="w-full bg-[#111] border border-[#222] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C5A059] transition-all"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('emailPlaceholder')}
                      className="w-full bg-[#111] border border-[#222] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C5A059] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-semibold text-gray-300 uppercase tracking-wider">
                      Password
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotModalOpen(true);
                          setResetSent(false);
                        }}
                        className="text-[11px] text-[#C5A059] hover:underline font-medium"
                      >
                        {t('forgotPassword')}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('passwordPlaceholder')}
                      className="w-full bg-[#111] border border-[#222] rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#C5A059] transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#C5A059] hover:bg-[#d1ad64] text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 mt-2"
                >
                  {loading ? (
                    <span>Authenticating User...</span>
                  ) : (
                    <>
                      <span>{mode === 'signin' ? `Sign In as ${currentRoleObj.title}` : `Create ${currentRoleObj.title} Account`}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Key Feature Callouts */}
              <div className="mt-6 pt-4 border-t border-[#1F1F1F] flex items-center justify-between text-[10px] text-gray-400 font-medium">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> GPS Tracking
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Firebase Secured
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> 24/7 Live SOS
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {forgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 shadow-2xl relative"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059]">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Password Reset</h3>
                  <p className="text-xs text-gray-400">Send secure reset link to your email</p>
                </div>
              </div>

              {resetSent ? (
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 mb-4 text-center">
                  Check your inbox! Password reset link sent to <strong>{email}</strong>.
                </div>
              ) : (
                <div className="space-y-3 mb-4">
                  <label className="block text-[11px] font-semibold text-gray-300">
                    Your Registered Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Close
                </button>
                {!resetSent && (
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#C5A059] text-black hover:bg-[#d1ad64]"
                  >
                    Send Reset Email
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer Tagline */}
      <footer className="relative z-10 py-3 text-center text-[11px] text-gray-500 border-t border-[#111] bg-[#050505]">
        SheltrX Emergency Assistance & Community Recovery Platform • 2026
      </footer>
    </div>
  );
};

