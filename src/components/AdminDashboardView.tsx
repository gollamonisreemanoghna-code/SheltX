import React, { useState } from 'react';
import { DisasterAlert } from '../types';
import { INITIAL_ALERTS } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  Shield,
  AlertTriangle,
  TrendingUp,
  Activity,
  Layers,
} from 'lucide-react';

const analyticsData = [
  { name: 'Mon', rescues: 42, sheltersAllocated: 120, foodDistributed: 450 },
  { name: 'Tue', rescues: 68, sheltersAllocated: 210, foodDistributed: 890 },
  { name: 'Wed', rescues: 110, sheltersAllocated: 380, foodDistributed: 1400 },
  { name: 'Thu', rescues: 95, sheltersAllocated: 340, foodDistributed: 1250 },
  { name: 'Fri', rescues: 54, sheltersAllocated: 260, foodDistributed: 980 },
  { name: 'Sat', rescues: 30, sheltersAllocated: 180, foodDistributed: 620 },
  { name: 'Sun', rescues: 22, sheltersAllocated: 140, foodDistributed: 500 },
];

const pieData = [
  { name: 'Shelters', value: 35, color: '#C5A059' },
  { name: 'Hospitals', value: 20, color: '#EF4444' },
  { name: 'Food Banks', value: 25, color: '#10B981' },
  { name: 'NGO Hubs', value: 20, color: '#3B82F6' },
];

export const AdminDashboardView: React.FC = () => {
  const [alerts, setAlerts] = useState<DisasterAlert[]>(INITIAL_ALERTS);

  // New Alert State
  const [title, setTitle] = useState('');
  const [level, setLevel] = useState<DisasterAlert['level']>('High');
  const [region, setRegion] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !region || !description) return;

    const newAlert: DisasterAlert = {
      id: `alert-${Date.now()}`,
      title,
      level,
      region,
      description,
      issuedAt: new Date().toISOString(),
      active: true,
    };

    setAlerts([newAlert, ...alerts]);
    setTitle('');
    setRegion('');
    setDescription('');
    alert('Emergency disaster alert broadcasted to all mobile app users.');
  };

  const toggleAlertStatus = (id: string) => {
    setAlerts(
      alerts.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
  };

  return (
    <div className="w-full h-full min-h-[calc(100vh-120px)] bg-[#050505] text-[#F5F5F5] p-4 md:p-8 space-y-6">
      {/* Top Admin Header */}
      <div className="flex items-center justify-between bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#C5A059]/20 text-[#C5A059] rounded-2xl border border-[#C5A059]/40">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              SheltrX Command & Admin Control Panel
              <span className="text-[10px] bg-red-600 text-white font-black px-2 py-0.5 rounded-full uppercase">
                Admin Mode
              </span>
            </h2>
            <p className="text-xs text-gray-400">
              Live disaster intelligence, alert broadcast, NGO verification & resource analytics
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase text-gray-400">Total Verified Resources</span>
          <div className="text-xl font-black text-[#C5A059]">142 Centers</div>
          <span className="text-[10px] text-emerald-400 font-semibold">↑ 12 Added Today</span>
        </div>

        <div className="p-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase text-gray-400">Active SOS Alerts</span>
          <div className="text-xl font-black text-red-500">3 Active</div>
          <span className="text-[10px] text-red-500 font-semibold">● High Dispatch Priority</span>
        </div>

        <div className="p-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase text-gray-400">Registered Users</span>
          <div className="text-xl font-black text-blue-400">24,890</div>
          <span className="text-[10px] text-blue-400 font-semibold">Firebase Authenticated</span>
        </div>

        <div className="p-4 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold uppercase text-gray-400">Food Rations Provided</span>
          <div className="text-xl font-black text-emerald-400">58,400 Meals</div>
          <span className="text-[10px] text-emerald-400 font-semibold">NGO Drives Active</span>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Weekly Disaster Recovery Analytics */}
        <div className="md:col-span-2 p-5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#C5A059]" /> Disaster Rescue & Allocation Trends
            </h3>
            <span className="text-[10px] text-gray-400">Real-time Cloud Metrics</span>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData}>
                <XAxis dataKey="name" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0A0A',
                    borderColor: '#222',
                    borderRadius: '12px',
                    color: '#FFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="sheltersAllocated" fill="#C5A059" radius={[4, 4, 0, 0]} name="Shelters Allocated" />
                <Bar dataKey="rescues" fill="#EF4444" radius={[4, 4, 0, 0]} name="Rescues Executed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Category Breakdown */}
        <div className="p-5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-4 flex flex-col justify-between">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#C5A059]" /> Resource Distribution
          </h3>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={4}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-gray-300 font-medium">{item.name} ({item.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Broadcast Disaster Alert Form & Live List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Form */}
        <div className="p-5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-red-500" /> Broadcast New Disaster Alert
          </h3>

          <form onSubmit={handleCreateAlert} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-400 mb-1">Alert Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Flash Flood Red Watch"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-400 mb-1">Severity Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as any)}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-400 mb-1">Target Region</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. Musi River Basin & Lower Tank Bund"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-400 mb-1">Alert Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instructions for citizen evacuation..."
                rows={2}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-md"
            >
              Broadcast Alert to All Users
            </button>
          </form>
        </div>

        {/* Live Broadcasted Alerts */}
        <div className="md:col-span-2 p-5 bg-[#0A0A0A] border border-[#1F1F1F] rounded-2xl space-y-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#C5A059]" /> Active Emergency Alerts Stream
          </h3>

          <div className="space-y-3 max-h-80 overflow-y-auto">
            {alerts.map((a) => (
              <div
                key={a.id}
                className="p-3.5 bg-[#111] border border-[#222] rounded-xl flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-500 border border-red-500/30">
                      {a.level}
                    </span>
                    <h4 className="text-xs font-bold text-white">{a.title}</h4>
                  </div>
                  <p className="text-[11px] text-gray-400">{a.region} • {a.description}</p>
                </div>

                <button
                  onClick={() => toggleAlertStatus(a.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    a.active
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-[#1A1A1A] text-gray-400'
                  }`}
                >
                  {a.active ? 'Active' : 'Archived'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

