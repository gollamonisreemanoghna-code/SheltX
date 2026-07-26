import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  DISASTER_TRENDS_WEEKLY,
  CITY_SOS_DISTRIBUTION,
  KPI_METRICS_SUMMARY,
} from '../../data/sosMockData';
import {
  Download,
  Printer,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Calendar,
  Filter,
  ShieldCheck,
  Building2,
  Users,
  HeartPulse,
  Utensils,
  Briefcase,
} from 'lucide-react';

export const EnterpriseSOSAnalytics: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');
  const [selectedDisaster, setSelectedDisaster] = useState<string>('All Disasters');
  const [dateRange, setDateRange] = useState<string>('7d');

  // Colors for charts
  const COLORS = ['#EF4444', '#F97316', '#EAB308', '#3B82F6', '#10B981', '#8B5CF6'];

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['City', 'Active SOS', 'Resolved SOS', 'Total SOS'];
    const rows = CITY_SOS_DISTRIBUTION.map((c) => [c.city, c.active, c.resolved, c.total]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SheltrX_SOS_Analytics_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // PDF / Print Export
  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Analytics Header & Export Actions */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#1F1F1F] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#C5A059]" />
            <h2 className="text-base font-black text-white uppercase tracking-wider">
              Enterprise Emergency SOS Analytics Dashboard
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Real-time incident aggregation, responder efficiency metrics, and disaster vulnerability trends.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#222] text-[#C5A059] border border-[#C5A059]/30 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="px-4 py-2 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-lg transition-transform active:scale-95"
          >
            <Printer className="w-4 h-4" /> Print / PDF Report
          </button>
        </div>
      </div>

      {/* Global Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3 bg-[#111] border border-[#222] p-3 rounded-2xl text-xs">
        <div className="flex items-center gap-1.5 text-gray-400 font-bold">
          <Filter className="w-3.5 h-3.5 text-[#C5A059]" /> Filter Data:
        </div>

        {/* City Filter */}
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="bg-[#0A0A0A] border border-[#222] rounded-xl px-3 py-1.5 text-xs text-white focus:border-[#C5A059]"
        >
          <option value="All Cities">All Cities</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Vijayawada">Vijayawada</option>
          <option value="Bengaluru">Bengaluru</option>
          <option value="Chennai">Chennai</option>
          <option value="Visakhapatnam">Visakhapatnam</option>
        </select>

        {/* Disaster Type Filter */}
        <select
          value={selectedDisaster}
          onChange={(e) => setSelectedDisaster(e.target.value)}
          className="bg-[#0A0A0A] border border-[#222] rounded-xl px-3 py-1.5 text-xs text-white focus:border-[#C5A059]"
        >
          <option value="All Disasters">All Disaster Types</option>
          <option value="Flood">Flood</option>
          <option value="Fire">Fire</option>
          <option value="Medical">Medical Emergency</option>
          <option value="Cyclone">Cyclone</option>
          <option value="Earthquake">Earthquake</option>
        </select>

        {/* Date Range Picker */}
        <div className="flex items-center gap-1 bg-[#0A0A0A] border border-[#222] p-1 rounded-xl ml-auto">
          {['24h', '7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDateRange(range)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                dateRange === range ? 'bg-[#C5A059] text-black' : 'text-gray-400 hover:text-white'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total SOS Logged</span>
          <span className="text-2xl font-black text-white font-mono">{KPI_METRICS_SUMMARY.totalSOS}</span>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3 h-3" /> +14% vs Last Week
          </span>
        </div>

        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Shelter Occupancy</span>
          <span className="text-2xl font-black text-purple-400 font-mono">{KPI_METRICS_SUMMARY.shelterCapacityPercent}%</span>
          <span className="text-[10px] text-gray-400 font-semibold">{KPI_METRICS_SUMMARY.nearbyShelters} Active Relief Centers</span>
        </div>

        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Active Volunteers</span>
          <span className="text-2xl font-black text-blue-400 font-mono">{KPI_METRICS_SUMMARY.nearbyVolunteers}</span>
          <span className="text-[10px] text-blue-400 font-semibold">On-Ground NDRF & Red Cross</span>
        </div>

        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Medical Requests</span>
          <span className="text-2xl font-black text-red-400 font-mono">{KPI_METRICS_SUMMARY.medicalRequestsToday}</span>
          <span className="text-[10px] text-red-400 font-semibold">108 Ambulances Dispatched</span>
        </div>

        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Food & Water Kits</span>
          <span className="text-2xl font-black text-amber-400 font-mono">{KPI_METRICS_SUMMARY.foodRequestsToday}</span>
          <span className="text-[10px] text-amber-400 font-semibold">Distributed Today</span>
        </div>

        <div className="p-3.5 bg-[#111] border border-[#222] rounded-2xl space-y-1">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Displaced Jobs Assigned</span>
          <span className="text-2xl font-black text-emerald-400 font-mono">{KPI_METRICS_SUMMARY.employmentRequestsToday}</span>
          <span className="text-[10px] text-emerald-400 font-semibold">Temporary Daily Wage</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trend Area Chart */}
        <div className="p-5 bg-[#111] border border-[#222] rounded-2xl space-y-3">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center justify-between">
            <span>Weekly SOS Volume Trend by Disaster Type</span>
            <span className="text-[10px] text-[#C5A059] font-mono">Area Chart</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DISASTER_TRENDS_WEEKLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="day" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0A0A0A', borderColor: '#333', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="flood" stackId="1" stroke="#3B82F6" fill="#3B82F6" name="Flood" />
                <Area type="monotone" dataKey="medical" stackId="1" stroke="#EF4444" fill="#EF4444" name="Medical" />
                <Area type="monotone" dataKey="cyclone" stackId="1" stroke="#8B5CF6" fill="#8B5CF6" name="Cyclone" />
                <Area type="monotone" dataKey="fire" stackId="1" stroke="#F97316" fill="#F97316" name="Fire" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* City-wise Breakdown Bar Chart */}
        <div className="p-5 bg-[#111] border border-[#222] rounded-2xl space-y-3">
          <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center justify-between">
            <span>City-Wise Active vs Resolved SOS Breakdown</span>
            <span className="text-[10px] text-[#C5A059] font-mono">Bar Chart</span>
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CITY_SOS_DISTRIBUTION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                <XAxis dataKey="city" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0A0A0A', borderColor: '#333', borderRadius: '12px' }}
                />
                <Bar dataKey="active" fill="#EF4444" name="Active SOS" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" fill="#10B981" name="Resolved SOS" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
