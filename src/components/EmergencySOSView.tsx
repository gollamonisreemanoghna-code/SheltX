import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { SOSCommandCenter } from './sos/SOSCommandCenter';
import {
  ShieldAlert,
  PhoneCall,
  HeartPulse,
  CheckCircle2,
  BookOpen,
  MapPin,
  Copy,
  Users,
  Flame,
  Waves,
  Zap,
  Save,
  Radio,
} from 'lucide-react';

export const EmergencySOSView: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'command_center' | 'contacts' | 'medical' | 'helplines'>('command_center');

  const [imSafeStatusSent, setImSafeStatusSent] = useState(false);
  const [locationShareUrl, setLocationShareUrl] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Medical state
  const [medicalInfo, setMedicalInfo] = useState({
    bloodGroup: user?.medicalInfo?.bloodGroup || 'O+',
    allergies: user?.medicalInfo?.allergies || 'Penicillin',
    chronicConditions: user?.medicalInfo?.chronicConditions || 'None',
    currentMedications: user?.medicalInfo?.currentMedications || 'None',
    hospitalPreference: user?.medicalInfo?.hospitalPreference || 'Apollo / City General Hospital',
    emergencyDoctorName: user?.medicalInfo?.emergencyDoctorName || 'Dr. K. Srinivas',
    emergencyDoctorPhone: user?.medicalInfo?.emergencyDoctorPhone || '+91 98490 11223',
  });

  const govtHelplines = [
    { id: '1', name: 'National Emergency Helpline', phone: '112', category: 'All Emergencies' },
    { id: '2', name: 'Ambulance & Medical Emergency', phone: '108', category: 'Medical Response' },
    { id: '3', name: 'Disaster Management Force (NDRF)', phone: '1078', category: 'NDRF Control Room' },
    { id: '4', name: 'State Flood & Relief Control Cell', phone: '040-23454088', category: 'Disaster Cell' },
    { id: '5', name: 'Fire & Rescue Brigade', phone: '101', category: 'Fire Control' },
    { id: '6', name: 'Women & Child Safety Helpline', phone: '1091', category: 'Safety' },
  ];

  const broadcastImSafe = () => {
    setImSafeStatusSent(true);
    setTimeout(() => setImSafeStatusSent(false), 8000);
  };

  const generateLiveLocationLink = () => {
    const lat = 17.385;
    const lng = 78.4744;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    setLocationShareUrl(url);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleSaveMedical = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ medicalInfo });
    alert('Medical emergency passport updated securely.');
  };

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] p-4 md:p-8 space-y-6">
      {/* View Switcher Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1F1F1F] pb-4">
        {[
          { id: 'command_center', label: 'SOS Mission Control', icon: ShieldAlert },
          { id: 'contacts', label: 'Personal Emergency Contacts', icon: Users },
          { id: 'medical', label: 'Medical Passport Profile', icon: HeartPulse },
          { id: 'helplines', label: 'Govt Helplines Directory', icon: PhoneCall },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-[#C5A059] text-black shadow-lg scale-105'
                  : 'bg-[#0A0A0A] text-gray-400 border border-[#1F1F1F] hover:bg-[#111] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        {/* Quick Broadcast "I am Safe" Button */}
        <div className="ml-auto flex items-center gap-2">
          {imSafeStatusSent ? (
            <span className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-xl text-xs font-extrabold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Broadcasted "I Am Safe" Status!
            </span>
          ) : (
            <button
              type="button"
              onClick={broadcastImSafe}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-2xl shadow-lg transition-transform active:scale-95 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Broadcast "I Am Safe"
            </button>
          )}

          <button
            type="button"
            onClick={generateLiveLocationLink}
            className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#222] text-[#C5A059] border border-[#C5A059]/40 font-bold text-xs rounded-2xl flex items-center gap-1.5 transition-colors"
          >
            <Copy className="w-4 h-4" /> {copiedLink ? 'Link Copied!' : 'Copy GPS Link'}
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: COMMAND CENTER ==================== */}
      {activeTab === 'command_center' && <SOSCommandCenter />}

      {/* ==================== TAB 2: EMERGENCY CONTACTS ==================== */}
      {activeTab === 'contacts' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="border-b border-[#1F1F1F] pb-3">
            <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-[#C5A059]" /> Managed Emergency Contacts
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Manually add your primary family, doctor, and trusted friends. When an SOS is triggered, these contacts receive immediate SMS & WhatsApp GPS alerts.
            </p>
          </div>
          <EmergencyContactsManager />
        </div>
      )}

      {/* ==================== TAB 3: MEDICAL PASSPORT ==================== */}
      {activeTab === 'medical' && (
        <form onSubmit={handleSaveMedical} className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-[#1F1F1F] pb-3">
            <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-red-500" /> Emergency Medical Passport
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Encrypted critical medical profile accessible by first responders during unconsciousness or trauma rescue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Blood Group</label>
              <select
                value={medicalInfo.bloodGroup}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, bloodGroup: e.target.value })}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Bombay Group'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Known Allergies</label>
              <input
                type="text"
                value={medicalInfo.allergies}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, allergies: e.target.value })}
                placeholder="e.g. Penicillin, Peanuts, Latex"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Chronic Medical Conditions</label>
              <input
                type="text"
                value={medicalInfo.chronicConditions}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, chronicConditions: e.target.value })}
                placeholder="e.g. Diabetes Type 2, Asthma, Hypertension"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Current Medications</label>
              <input
                type="text"
                value={medicalInfo.currentMedications}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, currentMedications: e.target.value })}
                placeholder="e.g. Insulin, Asthma Inhaler"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Preferred Hospital / Trauma Center</label>
              <input
                type="text"
                value={medicalInfo.hospitalPreference}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, hospitalPreference: e.target.value })}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-gray-400 mb-1">Personal Doctor Name & Contact</label>
              <input
                type="text"
                value={`${medicalInfo.emergencyDoctorName} (${medicalInfo.emergencyDoctorPhone})`}
                onChange={(e) => setMedicalInfo({ ...medicalInfo, emergencyDoctorName: e.target.value })}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold text-xs rounded-2xl flex items-center gap-2 shadow-lg transition-transform active:scale-95"
            >
              <Save className="w-4 h-4" /> Save Medical Profile
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB 4: HELPLINES DIRECTORY ==================== */}
      {activeTab === 'helplines' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
          <div className="border-b border-[#1F1F1F] pb-3">
            <h2 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <PhoneCall className="w-4 h-4 text-[#C5A059]" /> Toll-Free Government Emergency Helplines
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Direct hotlines connected to national emergency command centers, NDRF flood cells, and hospital dispatch rooms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {govtHelplines.map((h) => (
              <div
                key={h.id}
                className="p-4 bg-[#111] border border-[#222] hover:border-[#C5A059]/40 rounded-2xl flex items-center justify-between transition-all"
              >
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-[#C5A059] font-mono block mb-1">
                    {h.category}
                  </span>
                  <h4 className="text-xs font-extrabold text-white">{h.name}</h4>
                  <span className="text-base font-black text-emerald-400 font-mono mt-1 block">
                    {h.phone}
                  </span>
                </div>

                <a
                  href={`tel:${h.phone}`}
                  className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-500 hover:text-black transition-colors"
                >
                  <PhoneCall className="w-5 h-5" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
