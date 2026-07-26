import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { INITIAL_SOS_INCIDENTS, KPI_METRICS_SUMMARY, SOSIncident } from '../../data/sosMockData';
import { InteractiveSOSMap } from './InteractiveSOSMap';
import { SOSDashboardKPIs } from './SOSDashboardKPIs';
import { LiveIncidentTimeline } from './LiveIncidentTimeline';
import { SOSTriggerController } from './SOSTriggerController';
import { EnterpriseSOSAnalytics } from './EnterpriseSOSAnalytics';
import { AIEmergencyInsights } from './AIEmergencyInsights';
import { soundFx } from '../../utils/soundEffects';
import { UserRole } from '../../types';
import {
  ShieldAlert,
  Radio,
  MapPin,
  ListFilter,
  Search,
  Keyboard,
  BarChart3,
  BrainCircuit,
  X,
} from 'lucide-react';

export const SOSCommandCenter: React.FC = () => {
  const { user } = useAuth();
  const { t, formatNumber } = useLanguage();

  const [activeViewTab, setActiveViewTab] = useState<
    'command_center' | 'interactive_map' | 'incidents_queue' | 'analytics' | 'ai_insights' | 'sos_trigger'
  >('command_center');

  // Role simulation state
  const [activeRole, setActiveRole] = useState<UserRole>(user?.role || 'sys_admin');

  // Incidents state
  const [incidents, setIncidents] = useState<SOSIncident[]>(() => {
    const saved = localStorage.getItem('sheltrx_sos_incidents');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SOS_INCIDENTS;
      }
    }
    return INITIAL_SOS_INCIDENTS;
  });

  const [selectedIncident, setSelectedIncident] = useState<SOSIncident | null>(incidents[0] || null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [disasterFilter, setDisasterFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Keyboard shortcut listener
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);

  useEffect(() => {
    localStorage.setItem('sheltrx_sos_incidents', JSON.stringify(incidents));
  }, [incidents]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toUpperCase() === 'S') {
        setActiveViewTab('sos_trigger');
      } else if (e.shiftKey && e.key.toUpperCase() === 'M') {
        setActiveViewTab('interactive_map');
      } else if (e.shiftKey && e.key.toUpperCase() === 'A') {
        setActiveViewTab('analytics');
      } else if (e.key === 'Escape') {
        setShowKeyboardShortcuts(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered Incidents List
  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = priorityFilter === 'All' || inc.priority === priorityFilter;
    const matchesDisaster = disasterFilter === 'All' || inc.category === disasterFilter;
    const matchesStatus = statusFilter === 'All' || inc.status === statusFilter;

    return matchesSearch && matchesPriority && matchesDisaster && matchesStatus;
  });

  // Handle Dispatch Responder to incident
  const handleAssignResponder = (incidentId: string, responderName: string) => {
    setIncidents((current) =>
      current.map((inc) => {
        if (inc.id === incidentId) {
          const newResp = {
            id: `resp-${Date.now()}`,
            name: responderName,
            role: 'NDRF Rescuer' as const,
            phone: '+91 90001 99887',
            etaMins: 5,
            status: 'En Route' as const,
            lat: inc.lat + 0.002,
            lng: inc.lng + 0.002,
          };
          return {
            ...inc,
            status: 'Responder Assigned',
            assignedResponders: [newResp, ...inc.assignedResponders],
          };
        }
        return inc;
      })
    );
    soundFx.playSuccessChime();
  };

  // Handle Mark Resolved
  const handleUpdateStatus = (incidentId: string, newStatus: string) => {
    setIncidents((current) =>
      current.map((inc) => (inc.id === incidentId ? { ...inc, status: newStatus as any } : inc))
    );
    soundFx.playSuccessChime();
  };

  // Handle New SOS Created
  const handleSOSDispatched = (newSOS: SOSIncident) => {
    setIncidents((current) => [newSOS, ...current]);
    setSelectedIncident(newSOS);
  };

  const pendingOfflineCount = incidents.filter((i) => i.offlineQueued).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Command Center Header Bar */}
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-red-500 animate-pulse" />
            <h1 className="text-xl font-black text-white uppercase tracking-wider">
              {t('missionControlTitle') || 'SheltrX Mission Control SOS Command Center'}
            </h1>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-500 border border-red-500/30">
              {t('disasterOpsActive') || 'Disaster Operations Active'}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {t('missionControlSubtitle') || 'End-to-end emergency dispatch, live GPS beacon telemetry, automated responder assignment & enterprise analytics.'}
          </p>
        </div>

        {/* View Switcher Tabs & Keyboard Guide Toggle */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowKeyboardShortcuts(true)}
            className="p-2 bg-[#111] border border-[#222] hover:border-[#C5A059]/40 text-gray-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
            title={t('shortcuts') || 'Keyboard Shortcuts'}
          >
            <Keyboard className="w-4 h-4 text-[#C5A059]" />
            <span className="hidden sm:inline">{t('shortcuts') || 'Shortcuts'}</span>
          </button>

          {/* Role Switching Selector */}
          <select
            value={activeRole}
            onChange={(e) => setActiveRole(e.target.value as UserRole)}
            className="bg-[#111] border border-[#222] text-[#C5A059] font-bold text-xs rounded-xl px-3 py-2 focus:border-[#C5A059]"
          >
            <option value="citizen">{t('roleCitizen') || 'Role: Citizen'}</option>
            <option value="volunteer">{t('roleVolunteer') || 'Role: Volunteer'}</option>
            <option value="ngo_lead">{t('roleNgoLead') || 'Role: NGO Lead'}</option>
            <option value="hospital_admin">{t('roleHospitalAdmin') || 'Role: Hospital Admin'}</option>
            <option value="shelter_admin">{t('roleShelterAdmin') || 'Role: Shelter Admin'}</option>
            <option value="government">{t('roleGovernment') || 'Role: Government NDRF'}</option>
            <option value="sys_admin">{t('roleMissionCommander') || 'Role: Mission Commander'}</option>
          </select>
        </div>
      </div>

      {/* Main View Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-[#1F1F1F]">
        {[
          { id: 'command_center', label: t('tabOverview') || 'Mission Control Overview', icon: ShieldAlert },
          { id: 'sos_trigger', label: t('tabTriggerSos') || 'Trigger Emergency SOS', icon: Radio, alert: true },
          { id: 'interactive_map', label: t('tabInteractiveMap') || 'Interactive SOS Map', icon: MapPin },
          { id: 'incidents_queue', label: `${t('tabIncidentQueue') || 'Incident Queue'} (${formatNumber(incidents.length)})`, icon: ListFilter },
          { id: 'analytics', label: t('tabAnalytics') || 'Enterprise Analytics', icon: BarChart3 },
          { id: 'ai_insights', label: t('tabAiInsights') || 'AI Risk Insights', icon: BrainCircuit },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeViewTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveViewTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 transition-all shrink-0 ${
                isActive
                  ? tab.alert
                    ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]'
                    : 'bg-[#C5A059] text-black shadow-lg scale-105'
                  : tab.alert
                  ? 'bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-600 hover:text-white'
                  : 'bg-[#0A0A0A] text-gray-400 border border-[#1F1F1F] hover:bg-[#111] hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* KPI Cards Row */}
      <SOSDashboardKPIs
        metrics={KPI_METRICS_SUMMARY}
        onFilterStatus={(status) => {
          setStatusFilter(status);
          setActiveViewTab('incidents_queue');
        }}
      />

      {/* ==================== VIEW 1: MISSION CONTROL OVERVIEW ==================== */}
      {activeViewTab === 'command_center' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive Map Block (8 cols) */}
            <div className="lg:col-span-8">
              <InteractiveSOSMap
                incidents={incidents}
                selectedIncident={selectedIncident}
                onSelectIncident={(inc) => setSelectedIncident(inc)}
                onDispatchResponder={(id) => handleAssignResponder(id, 'NDRF Unit 1')}
              />
            </div>

            {/* Quick Trigger & Incident Feed (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <SOSTriggerController
                onSOSDispatched={handleSOSDispatched}
                pendingOfflineCount={pendingOfflineCount}
              />
            </div>
          </div>

          {/* Timeline & Active Incidents Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Incident List Feed */}
            <div className="lg:col-span-5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Radio className="w-4 h-4 text-red-500 animate-pulse" /> {t('realtimeIncidentFeed') || 'Real-time Incident Feed'}
                </h3>
                <span className="text-[10px] text-gray-400 font-mono">{formatNumber(filteredIncidents.length)} {t('records') || 'Records'}</span>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pb-2">
                {['All', 'Critical', 'Flood', 'Medical', 'Fire', 'Cyclone'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      if (['Critical'].includes(preset)) setPriorityFilter(preset);
                      else setDisasterFilter(preset);
                    }}
                    className="px-2.5 py-1 bg-[#111] hover:bg-[#222] border border-[#222] text-gray-300 rounded-xl text-[10px] font-bold"
                  >
                    {preset === 'All' ? t('allCategories') || 'All' : preset}
                  </button>
                ))}
              </div>

              {/* Incidents Cards */}
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {filteredIncidents.map((inc) => {
                  const isSelected = selectedIncident?.id === inc.id;
                  return (
                    <div
                      key={inc.id}
                      onClick={() => setSelectedIncident(inc)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                        isSelected
                          ? 'border-[#C5A059] bg-[#16140E] shadow-xl'
                          : 'border-[#1F1F1F] bg-[#111] hover:border-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          inc.priority === 'Critical'
                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {inc.priority} • {inc.category}
                        </span>
                        <span className="text-[10px] font-mono text-gray-400">{inc.id}</span>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-white">{inc.userName}</h4>
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">📍 {inc.locationName}</p>
                      </div>

                      {/* Quick Responder Dropdown Assignment */}
                      <div className="flex items-center justify-between pt-2 border-t border-[#222] text-[10px]">
                        <span className="text-gray-500 font-mono">{t('statusLabel') || 'Status'}: {inc.status}</span>
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) handleAssignResponder(inc.id, e.target.value);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="bg-[#0A0A0A] border border-[#333] text-[#C5A059] font-bold rounded-lg px-2 py-1 text-[10px]"
                        >
                          <option value="">{t('dispatchRescuer') || 'Dispatch Rescuer...'}</option>
                          <option value="NDRF Flood Rescue Team 1">NDRF Flood Rescue Team 1</option>
                          <option value="108 Ambulance Unit 04">108 Ambulance Unit 04</option>
                          <option value="Red Cross Volunteer Group">Red Cross Volunteer Group</option>
                          <option value="State Police Patrol">State Police Patrol</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Timeline Component (7 cols) */}
            <div className="lg:col-span-7">
              <LiveIncidentTimeline
                incident={selectedIncident}
                onUpdateStatus={handleUpdateStatus}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================== VIEW 2: TRIGGER EMERGENCY SOS ==================== */}
      {activeViewTab === 'sos_trigger' && (
        <div className="max-w-2xl mx-auto">
          <SOSTriggerController
            onSOSDispatched={handleSOSDispatched}
            pendingOfflineCount={pendingOfflineCount}
          />
        </div>
      )}

      {/* ==================== VIEW 3: INTERACTIVE MAP ==================== */}
      {activeViewTab === 'interactive_map' && (
        <InteractiveSOSMap
          incidents={incidents}
          selectedIncident={selectedIncident}
          onSelectIncident={(inc) => setSelectedIncident(inc)}
          onDispatchResponder={(id) => handleAssignResponder(id, 'NDRF Unit Alpha')}
        />
      )}

      {/* ==================== VIEW 4: INCIDENT QUEUE ==================== */}
      {activeViewTab === 'incidents_queue' && (
        <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6">
          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[240px] relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchSosPlaceholder') || 'Search SOS incidents by victim name, location, or ID...'}
                className="w-full bg-[#111] border border-[#222] rounded-2xl pl-9 pr-4 py-2.5 text-xs text-white focus:border-[#C5A059] focus:outline-none"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-[#111] border border-[#222] rounded-2xl px-3 py-2.5 text-xs text-white focus:border-[#C5A059]"
            >
              <option value="All">{t('allPriorities') || 'All Priorities'}</option>
              <option value="Critical">{t('urgencyCritical') || 'Critical Only'}</option>
              <option value="High">{t('urgencyHigh') || 'High'}</option>
              <option value="Medium">{t('urgencyMedium') || 'Medium'}</option>
              <option value="Resolved">{t('statusResolved') || 'Resolved'}</option>
            </select>

            <select
              value={disasterFilter}
              onChange={(e) => setDisasterFilter(e.target.value)}
              className="bg-[#111] border border-[#222] rounded-2xl px-3 py-2.5 text-xs text-white focus:border-[#C5A059]"
            >
              <option value="All">{t('allCategories') || 'All Categories'}</option>
              <option value="Flood">{t('catFlood') || 'Flood'}</option>
              <option value="Medical">{t('catMedical') || 'Medical'}</option>
              <option value="Fire">{t('catFire') || 'Fire'}</option>
              <option value="Cyclone">{t('catCyclone') || 'Cyclone'}</option>
              <option value="Rescue">{t('catRescue') || 'Rescue'}</option>
            </select>
          </div>

          {/* Incidents Table */}
          <div className="overflow-x-auto border border-[#1F1F1F] rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#111] text-gray-400 font-extrabold uppercase border-b border-[#222]">
                <tr>
                  <th className="p-3.5">{t('tblIdPriority') || 'ID / Priority'}</th>
                  <th className="p-3.5">{t('tblVictim') || 'Victim'}</th>
                  <th className="p-3.5">{t('tblLocation') || 'Location'}</th>
                  <th className="p-3.5">{t('tblCategory') || 'Category'}</th>
                  <th className="p-3.5">{t('tblTelemetry') || 'Telemetry'}</th>
                  <th className="p-3.5">{t('tblResponders') || 'Responders'}</th>
                  <th className="p-3.5 text-right">{t('tblActions') || 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F] text-gray-300 font-sans">
                {filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-[#111]/60 transition-colors">
                    <td className="p-3.5 font-mono font-bold">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black border ${
                        inc.priority === 'Critical'
                          ? 'bg-red-500/10 text-red-400 border-red-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}>
                        {inc.priority}
                      </span>
                      <div className="text-[10px] text-gray-500 mt-1">{inc.id}</div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-bold text-white">{inc.userName}</div>
                      <div className="text-[10px] font-mono text-[#C5A059]">{inc.userPhone}</div>
                    </td>

                    <td className="p-3.5">
                      <div className="font-medium text-gray-300">{inc.locationName}</div>
                      <div className="text-[10px] text-gray-500">{inc.city}</div>
                    </td>

                    <td className="p-3.5 font-bold text-white">{inc.category}</td>

                    <td className="p-3.5 font-mono text-[10px] text-gray-400">
                      <div>Battery: {formatNumber(inc.batteryLevel || 80)}%</div>
                      <div>Status: {inc.networkStatus || 'Online'}</div>
                    </td>

                    <td className="p-3.5">
                      {inc.assignedResponders.length > 0 ? (
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/30">
                          {inc.assignedResponders[0].name}
                        </span>
                      ) : (
                        <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/30">
                          {t('unassigned') || 'Unassigned'}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIncident(inc);
                          setActiveViewTab('command_center');
                        }}
                        className="px-3 py-1.5 bg-[#C5A059] text-black font-extrabold text-[10px] rounded-xl hover:bg-[#d1ad64]"
                      >
                        {t('inspect') || 'Inspect'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== VIEW 5: ENTERPRISE ANALYTICS ==================== */}
      {activeViewTab === 'analytics' && <EnterpriseSOSAnalytics />}

      {/* ==================== VIEW 6: AI INSIGHTS ==================== */}
      {activeViewTab === 'ai_insights' && <AIEmergencyInsights />}

      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#1F1F1F] pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-[#C5A059]" /> {t('kbShortcutsTitle') || 'Command Center Keyboard Shortcuts'}
              </h3>
              <button
                type="button"
                onClick={() => setShowKeyboardShortcuts(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { key: 'Shift + S', label: t('kbTriggerSos') || 'Instant Emergency SOS Trigger' },
                { key: 'Shift + M', label: t('kbInteractiveMap') || 'Interactive SOS Map' },
                { key: 'Shift + A', label: t('kbAnalytics') || 'Enterprise Analytics' },
                { key: 'Esc', label: t('kbCloseModals') || 'Close Modals / Cancel Countdown' },
              ].map((shortcut) => (
                <div key={shortcut.key} className="p-3 bg-[#111] border border-[#222] rounded-xl flex items-center justify-between">
                  <span className="text-gray-300 font-medium">{shortcut.label}</span>
                  <span className="px-2 py-1 bg-[#222] border border-[#333] text-[#C5A059] font-mono font-bold rounded-lg text-[10px]">
                    {shortcut.key}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
