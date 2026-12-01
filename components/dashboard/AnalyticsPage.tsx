import React, { useState } from 'react';
import { 
  BarChart3, TrendingUp, Users, QrCode, 
  Clock, DollarSign, Smartphone, Tablet, Monitor, 
  Calendar, Download 
} from 'lucide-react';
import { useToast } from '../common/Toast';

const AnalyticsPage: React.FC = () => {
  const { showToast } = useToast();
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('7d');

  const handleExport = () => {
    showToast('Exporting analytics CSV report...', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
            Sales & Dine-in Analytics
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
            Evaluate peak hours, guest conversion, beverage sales, and QR engagement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period Selector */}
          <div className="flex bg-stone-100 p-1 rounded-xl">
            {(['7d', '30d', '90d'] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  period === p ? 'bg-white text-stone-900 shadow-2xs' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {p === '7d' ? '7 Days' : p === '30d' ? '30 Days' : 'Quarter'}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: '₹148,620', change: '+18.4%', isPositive: true, icon: DollarSign },
          { label: 'QR Stand Scans', value: '3,842', change: '+24.1%', isPositive: true, icon: QrCode },
          { label: 'Average Dining Duration', value: '38 mins', change: '-4 mins', isPositive: true, icon: Clock },
          { label: 'Scan to Order Rate', value: '74.2%', change: '+6.8%', isPositive: true, icon: TrendingUp },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                  {stat.label}
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-stone-900 font-heading mb-1">{stat.value}</p>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                <TrendingUp className="w-3 h-3" /> {stat.change} vs prior period
              </span>
            </div>
          );
        })}
      </div>

      {/* Visual Revenue Area / Bar Chart */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-stone-900 font-heading">
              Revenue Volume Trend
            </h2>
            <p className="text-xs text-stone-500 font-medium">
              Daily gross sales processed across all dining tables
            </p>
          </div>
          <span className="text-xs font-black text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
            Average ₹21,230 / day
          </span>
        </div>

        {/* Dynamic visual graph */}
        <div className="h-60 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-stone-100">
          {[
            { day: 'Mon', revenue: '₹18,400', height: 60 },
            { day: 'Tue', revenue: '₹16,200', height: 50 },
            { day: 'Wed', revenue: '₹19,800', height: 65 },
            { day: 'Thu', revenue: '₹22,100', height: 75 },
            { day: 'Fri', revenue: '₹28,500', height: 95 },
            { day: 'Sat', revenue: '₹31,200', height: 100 },
            { day: 'Sun', revenue: '₹29,800', height: 92 },
          ].map((item, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
              <div className="w-full relative flex items-end justify-center h-44">
                <div
                  style={{ height: `${item.height}%` }}
                  className="w-full max-w-[38px] bg-gradient-to-t from-amber-600 to-amber-500 rounded-t-xl group-hover:from-amber-700 group-hover:to-amber-600 transition-all shadow-xs relative"
                >
                  <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                    {item.revenue}
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-stone-500">{item.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Category Distribution & Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Contribution */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs">
          <h2 className="text-lg font-black text-stone-900 font-heading mb-1">
            Sales by Category
          </h2>
          <p className="text-xs text-stone-500 font-medium mb-6">
            Coffee and artisanal brunch lead total revenue share
          </p>

          <div className="space-y-4">
            {[
              { name: 'Coffee & Espresso', share: 38, amount: '₹56,470', color: 'bg-amber-600' },
              { name: 'Brunch & Hot Mains', share: 32, amount: '₹47,550', color: 'bg-orange-500' },
              { name: 'Artisan Pastries', share: 16, amount: '₹23,780', color: 'bg-amber-400' },
              { name: 'Desserts & Sweets', share: 9, amount: '₹13,370', color: 'bg-rose-400' },
              { name: 'Specialty Teas', share: 5, amount: '₹7,450', color: 'bg-emerald-500' },
            ].map((cat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-stone-800">{cat.name}</span>
                  <div className="flex gap-2 font-mono">
                    <span className="font-black text-stone-900">{cat.amount}</span>
                    <span className="text-stone-400">({cat.share}%)</span>
                  </div>
                </div>
                <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                    style={{ width: `${cat.share}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Dining Hours */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs">
          <h2 className="text-lg font-black text-stone-900 font-heading mb-1">
            Peak Guest Dining Hours
          </h2>
          <p className="text-xs text-stone-500 font-medium mb-6">
            Table occupancy and ticket density across daytime slots
          </p>

          <div className="space-y-4">
            {[
              { slot: '11:00 AM – 1:30 PM (Brunch Rush)', percentage: 88, status: 'Peak Capacity' },
              { slot: '4:00 PM – 6:30 PM (Evening Coffee)', percentage: 72, status: 'High Traffic' },
              { slot: '8:30 AM – 10:30 AM (Breakfast)', percentage: 55, status: 'Moderate' },
              { slot: '2:00 PM – 4:00 PM (Afternoon Lull)', percentage: 34, status: 'Light Traffic' },
            ].map((slot, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-stone-800">{slot.slot}</span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    slot.percentage > 80 ? 'bg-rose-100 text-rose-800' : slot.percentage > 60 ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'
                  }`}>
                    {slot.status}
                  </span>
                </div>
                <div className="h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-stone-900 rounded-full transition-all duration-500"
                    style={{ width: `${slot.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
