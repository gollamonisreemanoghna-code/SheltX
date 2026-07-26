import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { JobListing, GovernmentScheme, CommunityRequest, UserRole } from '../types';
import { INITIAL_JOB_LISTINGS, GOVERNMENT_SCHEMES, INITIAL_COMMUNITY_REQUESTS } from '../data/mockData';
import {
  Users,
  Briefcase,
  ShieldCheck,
  PhoneCall,
  MapPin,
  Landmark,
  ExternalLink,
  HandHeart,
} from 'lucide-react';

export const CommunityRecoveryView: React.FC = () => {
  const { user, switchRole } = useAuth();

  const [activeTab, setActiveTab] = useState<'jobs' | 'requests' | 'schemes' | 'roles'>('jobs');
  const [jobs, setJobs] = useState<JobListing[]>(INITIAL_JOB_LISTINGS);
  const [requests, setRequests] = useState<CommunityRequest[]>(INITIAL_COMMUNITY_REQUESTS);

  // New Request Form State
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [reqType, setReqType] = useState<CommunityRequest['type']>('Food Needed');
  const [reqLocation, setReqLocation] = useState('');
  const [reqDescription, setReqDescription] = useState('');
  const [reqPhone, setReqPhone] = useState(user?.phone || '');

  // New Job Post Form State
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobWage, setJobWage] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqLocation || !reqDescription) return;

    const newReq: CommunityRequest = {
      id: `req-${Date.now()}`,
      userName: user?.name || 'Community Member',
      userPhone: reqPhone || '+91 98765 43210',
      type: reqType,
      location: reqLocation,
      description: reqDescription,
      timestamp: new Date().toISOString(),
      urgency: 'Medium',
      status: 'Pending',
    };

    setRequests([newReq, ...requests]);
    setReqModalOpen(false);
    setReqLocation('');
    setReqDescription('');
    alert('Your community assistance request has been posted to verified NGOs & Volunteers.');
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle || !jobWage || !jobLocation) return;

    const newJob: JobListing = {
      id: `job-${Date.now()}`,
      title: jobTitle,
      employerName: user?.name || 'Verified Employer',
      type: 'Daily Wage',
      wage: jobWage,
      location: jobLocation,
      lat: 17.385,
      lng: 78.4744,
      contactPhone: user?.phone || '+91 98490 12345',
      urgency: 'Immediate',
      description: jobDescription,
      slotsOpen: 10,
      verifiedEmployer: true,
    };

    setJobs([newJob, ...jobs]);
    setJobModalOpen(false);
    setJobTitle('');
    setJobWage('');
    setJobLocation('');
    setJobDescription('');
    alert('Job opportunity published on SheltrX recovery hub.');
  };

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] p-4 md:p-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C5A059] bg-[#C5A059]/10 border border-[#C5A059]/30 px-3 py-1 rounded-full">
                Community Recovery Hub
              </span>
              <span className="text-[10px] font-extrabold uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified Partners
              </span>
            </div>
            <h2 className="text-2xl font-black text-white">Jobs, Relief & Government Schemes</h2>
            <p className="text-xs text-gray-300 mt-1 max-w-xl leading-relaxed">
              Connecting daily wage workers, homeless families, NGOs, employers, and government welfare programs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReqModalOpen(true)}
              className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
            >
              <HandHeart className="w-4 h-4" /> Request Assistance
            </button>
            <button
              type="button"
              onClick={() => setJobModalOpen(true)}
              className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#222] text-white font-bold rounded-xl text-xs border border-[#222] flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Briefcase className="w-4 h-4 text-[#C5A059]" /> Post Job
            </button>
          </div>
        </div>
      </div>

      {/* Mode Sub-Tabs */}
      <div className="flex bg-[#0A0A0A] p-1.5 rounded-2xl border border-[#1F1F1F] gap-1 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('jobs')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
            activeTab === 'jobs'
              ? 'bg-[#C5A059] text-black shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Briefcase className="w-4 h-4" /> Work & Jobs ({jobs.length})
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
            activeTab === 'requests'
              ? 'bg-[#C5A059] text-black shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <HandHeart className="w-4 h-4" /> Community Requests ({requests.length})
        </button>

        <button
          onClick={() => setActiveTab('schemes')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
            activeTab === 'schemes'
              ? 'bg-[#C5A059] text-black shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Landmark className="w-4 h-4" /> Govt Schemes ({GOVERNMENT_SCHEMES.length})
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
            activeTab === 'roles'
              ? 'bg-[#C5A059] text-black shadow-md'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" /> Role Dashboards
        </button>
      </div>

      {/* TAB 1: JOBS & WORK */}
      {activeTab === 'jobs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-[#0A0A0A] border border-[#1F1F1F] hover:border-[#C5A059]/40 rounded-2xl p-5 space-y-3 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#C5A059] bg-[#C5A059]/10 px-2.5 py-0.5 rounded-full border border-[#C5A059]/20">
                    {job.type}
                  </span>
                  <h3 className="text-sm font-extrabold text-white mt-1">{job.title}</h3>
                  <p className="text-xs text-gray-400">{job.employerName}</p>
                </div>
                <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-xl">
                  {job.wage}
                </span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">{job.description}</p>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-[#1F1F1F]">
                <span className="flex items-center gap-1 text-[11px]">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> {job.location}
                </span>
                <a
                  href={`tel:${job.contactPhone}`}
                  className="px-3.5 py-1.5 bg-[#C5A059] text-black font-bold rounded-xl text-xs flex items-center gap-1 hover:bg-[#d1ad64] shadow-md"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> Call Employer
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: COMMUNITY ASSISTANCE REQUESTS */}
      {activeTab === 'requests' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-red-500 bg-red-500/10 border border-red-500/30 px-2.5 py-0.5 rounded-full">
                  ⚡ {req.type}
                </span>
                <span className="text-[10px] font-bold text-[#C5A059] bg-[#C5A059]/10 px-2 py-0.5 rounded">
                  Status: {req.status}
                </span>
              </div>

              <h4 className="text-xs font-bold text-white">{req.userName}</h4>
              <p className="text-xs text-gray-300 leading-relaxed">{req.description}</p>

              <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-[#1F1F1F]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> {req.location}
                </span>
                <a
                  href={`tel:${req.userPhone}`}
                  className="px-3 py-1 bg-[#1A1A1A] hover:bg-[#222] text-white font-bold rounded-lg text-[11px] flex items-center gap-1 border border-[#222]"
                >
                  <PhoneCall className="w-3 h-3 text-emerald-400" /> Help Now
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: GOVERNMENT SCHEMES */}
      {activeTab === 'schemes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GOVERNMENT_SCHEMES.map((scheme) => (
            <div
              key={scheme.id}
              className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-[#C5A059]" />
                <div>
                  <h3 className="text-sm font-bold text-white">{scheme.title}</h3>
                  <span className="text-[10px] text-gray-400">{scheme.ministry}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-[#111] border border-[#222] rounded-xl">
                  <strong className="text-[#C5A059] block mb-0.5">Benefits:</strong>
                  <span className="text-gray-300">{scheme.benefits}</span>
                </div>
                <div className="p-2.5 bg-[#111] border border-[#222] rounded-xl">
                  <strong className="text-[#C5A059] block mb-0.5">Eligibility & Application:</strong>
                  <span className="text-gray-300">{scheme.eligibility} • {scheme.howToApply}</span>
                </div>
              </div>

              <a
                href={scheme.officialLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-bold hover:underline"
              >
                Official Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: ROLE DASHBOARDS SWITCHER */}
      {activeTab === 'roles' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#C5A059]" /> Switch Operational Dashboard View
          </h3>
          <p className="text-xs text-gray-300">
            Current Role: <strong className="text-[#C5A059] uppercase">{user?.role}</strong>. You can switch roles to inspect features designed for Shelter Managers, NGO Leads, Employers, Volunteers, and Hospital Admins.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: 'citizen', name: 'Citizen / Family in Need', desc: 'Find shelter, food, SOS' },
              { id: 'volunteer', name: 'Community Volunteer', desc: 'Accept rescue tasks' },
              { id: 'ngo_lead', name: 'NGO Lead', desc: 'Manage food drives & rations' },
              { id: 'shelter_admin', name: 'Shelter Manager', desc: 'Manage bed capacity' },
              { id: 'employer', name: 'Employer', desc: 'Post wage jobs' },
              { id: 'hospital_admin', name: 'Hospital Admin', desc: 'Manage trauma beds' },
            ].map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => switchRole(role.id as UserRole)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  user?.role === role.id
                    ? 'bg-[#C5A059]/20 border-[#C5A059] text-white shadow-md'
                    : 'bg-[#111] border-[#222] hover:border-[#C5A059]/40 text-gray-300'
                }`}
              >
                <h4 className="text-xs font-extrabold text-[#C5A059] mb-1">{role.name}</h4>
                <p className="text-[10px] text-gray-400">{role.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Create Request Modal */}
      {reqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Request Emergency Assistance</h3>
            <form onSubmit={handleCreateRequest} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Type of Support
                </label>
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value as any)}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                >
                  <option value="Food Needed">Food Needed</option>
                  <option value="Shelter Needed">Shelter Needed</option>
                  <option value="Medical Help">Medical Help</option>
                  <option value="Job Needed">Job Needed</option>
                  <option value="Rescue Request">Rescue Request</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Location / Address
                </label>
                <input
                  type="text"
                  value={reqLocation}
                  onChange={(e) => setReqLocation(e.target.value)}
                  placeholder="e.g. Begumpet Colony, Hyderabad"
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Description of Need
                </label>
                <textarea
                  value={reqDescription}
                  onChange={(e) => setReqDescription(e.target.value)}
                  placeholder="Describe your emergency situation..."
                  rows={3}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReqModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C5A059] text-black font-bold rounded-xl text-xs hover:bg-[#d1ad64]"
                >
                  Submit Assistance Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Job Modal */}
      {jobModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Post Daily Wage or Temporary Job</h3>
            <form onSubmit={handleCreateJob} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Relief Material Packer / Construction Helper"
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Wage & Perks
                </label>
                <input
                  type="text"
                  value={jobWage}
                  onChange={(e) => setJobWage(e.target.value)}
                  placeholder="e.g. ₹800 / Day + Lunch"
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Work Location
                </label>
                <input
                  type="text"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  placeholder="e.g. Secunderabad Clock Tower Area"
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-400 mb-1">
                  Job Description
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Work responsibilities..."
                  rows={2}
                  className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setJobModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#C5A059] text-black font-bold rounded-xl text-xs hover:bg-[#d1ad64]"
                >
                  Publish Job Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

