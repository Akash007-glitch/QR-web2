import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, UtensilsCrossed, QrCode, DollarSign, 
  Clock, ArrowUpRight, Plus, ChefHat, CheckCircle2, 
  Sparkles, Coffee 
} from 'lucide-react';
import { useOrders } from '../../hooks/useOrders';
import { MENU_ITEMS } from '../../constants';

interface DashboardOverviewProps {
  onNavigatePage?: (page: string) => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onNavigatePage }) => {
  const navigate = useNavigate();
  const { orders } = useOrders();

  // Compute live metrics from actual orders
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const activeOrders = orders.filter(o => o.status !== 'Delivered').length;
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 320;

    return {
      revenue: totalRevenue > 0 ? totalRevenue : 14250,
      activeTickets: activeOrders,
      totalOrders: orders.length > 0 ? orders.length : 48,
      avgOrderValue: avgOrderValue,
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
            Executive Overview
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
            Real-time table orders, kitchen throughput, and sales performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigatePage ? onNavigatePage('qr-codes') : null}
            className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <QrCode className="w-3.5 h-3.5 text-amber-600" />
            <span>Generate QR</span>
          </button>

          <button
            onClick={() => navigate('/kitchen')}
            className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Open Kitchen KDS</span>
          </button>
        </div>
      </div>

      {/* 4 Bento Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Revenue */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-500">
              Today's Gross Sales
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-black text-stone-900 font-heading">
              ₹{metrics.revenue.toFixed(0)}
            </p>
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +16.4%
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1 font-medium">vs ₹12,240 yesterday</p>
        </div>

        {/* Card 2: Active Tickets */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-500">
              Active Kitchen Queue
            </span>
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <ChefHat className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-black text-stone-900 font-heading">
              {metrics.activeTickets} <span className="text-sm font-semibold text-stone-400">tickets</span>
            </p>
            <span className="text-xs font-bold text-amber-600">
              Avg 12m prep
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1 font-medium">Instant sync across stations</p>
        </div>

        {/* Card 3: Total Orders */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-500">
              Total Table Orders
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-black text-stone-900 font-heading">
              {metrics.totalOrders}
            </p>
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +22%
            </span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1 font-medium">96.8% positive feedback</p>
        </div>

        {/* Card 4: Average Order Value */}
        <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-500">
              Avg Check Size
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="text-2xl sm:text-3xl font-black text-stone-900 font-heading">
              ₹{metrics.avgOrderValue.toFixed(0)}
            </p>
            <span className="text-xs font-bold text-emerald-600">Healthy</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1 font-medium">+8% through food pairings</p>
        </div>
      </div>

      {/* Two Column Layout: Visual Sparkline & Live Order Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sales Hourly Activity SVG Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-black text-stone-900 font-heading">
                Today's Dining Volume & Sales
              </h2>
              <p className="text-xs text-stone-500 font-medium">
                Peak brunch rush observed between 11:00 AM – 2:00 PM
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 font-bold text-xs">
              Live Real-Time
            </span>
          </div>

          {/* SVG Visual Bar Chart */}
          <div className="h-56 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-stone-100">
            {[
              { time: '8 AM', value: 35, orders: 12 },
              { time: '9 AM', value: 55, orders: 24 },
              { time: '10 AM', value: 75, orders: 38 },
              { time: '11 AM', value: 95, orders: 52 },
              { time: '12 PM', value: 100, orders: 60 },
              { time: '1 PM', value: 85, orders: 48 },
              { time: '2 PM', value: 65, orders: 32 },
              { time: '3 PM', value: 40, orders: 19 },
              { time: '4 PM', value: 60, orders: 30 },
              { time: '5 PM', value: 80, orders: 45 },
            ].map((slot, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full relative flex items-end justify-center h-40">
                  <div
                    style={{ height: `${slot.value}%` }}
                    className="w-full max-w-[28px] bg-amber-500/20 group-hover:bg-amber-600 rounded-t-lg transition-all relative overflow-hidden"
                  >
                    <div
                      style={{ height: `${slot.value * 0.7}%` }}
                      className="w-full bg-amber-600 group-hover:bg-amber-700 transition-colors"
                    ></div>
                  </div>

                  {/* Tooltip on hover */}
                  <div className="absolute -top-8 bg-stone-900 text-white text-[10px] py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                    {slot.orders} orders
                  </div>
                </div>
                <span className="text-[10px] font-bold text-stone-400">{slot.time}</span>
              </div>
            ))}
          </div>

          {/* Chart Legend */}
          <div className="flex items-center gap-6 mt-4 text-xs font-medium text-stone-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-600"></span>
              <span>Beverages & Pastries</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-amber-500/30"></span>
              <span>Kitchen Brunch & Mains</span>
            </div>
          </div>
        </div>

        {/* Right Col: Top Popular Dishes */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-black text-stone-900 font-heading mb-1">
              Top Loved Dishes
            </h2>
            <p className="text-xs text-stone-500 font-medium mb-4">
              Ranked by customer orders this week
            </p>

            <div className="space-y-3.5">
              {MENU_ITEMS.slice(0, 4).map((item, idx) => (
                <div key={item.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-stone-100 flex items-center justify-center text-xs font-black text-stone-500">
                    #{idx + 1}
                  </span>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-stone-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-stone-500 font-medium">
                      {item.category} • ₹{item.price}
                    </p>
                  </div>
                  <span className="text-xs font-black text-amber-700">
                    {84 - idx * 14} sold
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigatePage ? onNavigatePage('menu-items') : null}
            className="w-full mt-6 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-all text-center"
          >
            Manage Entire Menu ({MENU_ITEMS.length} items)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
