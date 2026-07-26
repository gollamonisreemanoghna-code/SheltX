import React from 'react';
import { SOSIncident } from '../../data/sosMockData';
import { useLanguage } from '../../context/LanguageContext';
import {
  CheckCircle2,
  Clock,
  UserCheck,
  Ambulance,
  Building2,
  HeartPulse,
  ShieldAlert,
  Radio,
} from 'lucide-react';

interface LiveIncidentTimelineProps {
  incident: SOSIncident | null;
  onUpdateStatus?: (incidentId: string, newStatus: string) => void;
}

export const LiveIncidentTimeline: React.FC<LiveIncidentTimelineProps> = ({
  incident,
  onUpdateStatus,
}) => {
  const { t, formatTime } = useLanguage();

  if (!incident) {
    return (
      <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 text-center text-gray-500 space-y-2">
        <ShieldAlert className="w-8 h-8 text-gray-600 mx-auto" />
        <p className="text-xs font-bold">{t('selectIncidentPrompt') || 'Select an incident from the list or map to view live response timeline.'}</p>
      </div>
    );
  }

  const steps = [
    {
      id: 'created',
      title: t('stepSosCreated') || 'SOS Created',
      description: `GPS broadcast from ${incident.deviceModel || 'Mobile Device'}`,
      timestamp: formatTime(incident.timestamp),
      icon: ShieldAlert,
      completed: true,
    },
    {
      id: 'assigned',
      title: t('stepResponderAssigned') || 'Responder Assigned',
      description: incident.assignedResponders.length > 0
        ? `${incident.assignedResponders[0].name} dispatched`
        : t('awaitingDispatch') || 'Awaiting dispatch assignment',
      timestamp: incident.assignedResponders.length > 0 ? '09:26 AM' : '--:--',
      icon: UserCheck,
      completed: incident.assignedResponders.length > 0 || incident.status === 'Resolved',
    },
    {
      id: 'accepted',
      title: t('stepVolunteerAccepted') || 'Volunteer Accepted',
      description: incident.assignedResponders.some((r) => r.status !== 'Assigned')
        ? t('volunteerConfirmedEnRoute') || 'Volunteer confirmed en-route to location'
        : t('pendingAcceptance') || 'Pending acceptance confirmation',
      timestamp: incident.assignedResponders.some((r) => r.status !== 'Assigned') ? '09:27 AM' : '--:--',
      icon: Clock,
      completed: incident.assignedResponders.some((r) => r.status !== 'Assigned') || incident.status === 'Resolved',
    },
    {
      id: 'shelter',
      title: t('stepShelterAssigned') || 'Shelter Assigned',
      description: incident.assignedShelter
        ? incident.assignedShelter.name
        : t('autoAllocatingBed') || 'Auto-allocating nearest shelter bed',
      timestamp: incident.assignedShelter ? '09:28 AM' : '--:--',
      icon: Building2,
      completed: !!incident.assignedShelter || incident.status === 'Resolved',
    },
    {
      id: 'ambulance',
      title: t('stepAmbulanceDispatched') || 'Ambulance Dispatched',
      description: incident.assignedAmbulance
        ? `Unit ${incident.assignedAmbulance.vehicleNo} (${incident.assignedAmbulance.driverName})`
        : t('medicalUnitStandby') || 'Medical unit on standby',
      timestamp: incident.assignedAmbulance ? '09:29 AM' : '--:--',
      icon: Ambulance,
      completed: !!incident.assignedAmbulance || incident.status === 'Resolved',
    },
    {
      id: 'medical_arrived',
      title: t('stepMedicalTeamArrived') || 'Medical Team Arrived',
      description: incident.status === 'En Route' || incident.status === 'Resolved'
        ? t('onsiteTriage') || 'On-site triage & assistance initiated'
        : t('rescuersNavigating') || 'Rescuers navigating live route',
      timestamp: incident.status === 'Resolved' ? '09:32 AM' : '--:--',
      icon: HeartPulse,
      completed: incident.status === 'Resolved',
    },
    {
      id: 'closed',
      title: t('stepCaseClosed') || 'Case Closed',
      description: incident.status === 'Resolved'
        ? t('safeRescueConfirmed') || 'Safe rescue confirmed. Victim stabilized.'
        : t('inProgressActive') || 'In-progress active operation',
      timestamp: incident.status === 'Resolved' ? '09:35 AM' : '--:--',
      icon: CheckCircle2,
      completed: incident.status === 'Resolved',
    },
  ];

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Timeline Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1F1F1F] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-red-500 animate-pulse" />
            <h3 className="text-sm font-black text-white uppercase tracking-wider">{t('liveIncidentTimeline') || 'Live Incident Timeline'}</h3>
            <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
              incident.priority === 'Critical'
                ? 'bg-red-500/10 text-red-500 border-red-500/30'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
            }`}>
              {incident.id} • {incident.priority}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Victim: <strong className="text-white">{incident.userName}</strong> ({incident.userPhone}) • {incident.locationName}
          </p>
        </div>

        {/* Action button to mark resolved */}
        {onUpdateStatus && incident.status !== 'Resolved' && (
          <button
            type="button"
            onClick={() => onUpdateStatus(incident.id, 'Resolved')}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-2xl shadow-lg transition-transform active:scale-95 flex items-center gap-1.5 shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('markCaseResolved') || 'Mark Case Resolved'}</span>
          </button>
        )}
      </div>

      {/* Stepper Grid */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#222]">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.id} className="relative flex items-start gap-4 group">
              {/* Point Node */}
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  step.completed
                    ? 'bg-emerald-500 border-white text-black shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                    : 'bg-[#111] border-[#333] text-gray-600'
                }`}
              >
                {step.completed ? <CheckCircle2 className="w-3 h-3 text-black" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-600"></div>}
              </div>

              {/* Step Info */}
              <div className="flex-1 bg-[#111] border border-[#222] group-hover:border-[#C5A059]/40 p-3.5 rounded-2xl transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${step.completed ? 'text-emerald-400' : 'text-gray-500'}`} />
                    <h4 className={`text-xs font-black ${step.completed ? 'text-white' : 'text-gray-400'}`}>
                      {step.title}
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500">{step.timestamp}</span>
                </div>
                <p className="text-[11px] text-gray-400 font-sans">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
