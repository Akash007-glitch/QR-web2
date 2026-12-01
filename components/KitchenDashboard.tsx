import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChefHat, Clock, Flame, CheckCircle2,
  ArrowLeft, Bell, Check, Utensils,
  AlertTriangle, Filter, Sparkles, RefreshCw, KeyRound, Lock, X
} from 'lucide-react';
import { Order } from '../types';
import { useTableSecurity } from '../hooks/useTableSecurity';

interface KitchenDashboardProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: Order['status']) => void;
  orderSuccess?: boolean;
}

const KitchenDashboard: React.FC<KitchenDashboardProps> = ({ orders, onUpdateStatus }) => {
  const navigate = useNavigate();
  const { tables, tableCodes, regenerateTableCode, lockStaffRole } = useTableSecurity();
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Preparing' | 'Ready' | 'Delivered'>('All');
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({});
  const [showTableCodesModal, setShowTableCodesModal] = useState(false);

  const toggleCheck = (itemKey: string) => {
    setCheckedItems(prev => ({ ...prev, [itemKey]: !prev[itemKey] }));
  };

  const activeOrders = orders.filter(o => o.status !== 'Delivered')
    .sort((a, b) => b.timestamp - a.timestamp);

  const displayedOrders = orders
    .filter(o => {
      if (filter === 'All') return o.status !== 'Delivered';
      return o.status === filter;
    })
    .sort((a, b) => b.timestamp - a.timestamp);

  const pendingCount = orders.filter(o => o.status === 'Pending').length;
  const preparingCount = orders.filter(o => o.status === 'Preparing').length;
  const readyCount = orders.filter(o => o.status === 'Ready').length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;

  const getWaitMinutes = (timestamp: number) => {
    return Math.max(1, Math.floor((Date.now() - timestamp) / 60000));
  };

  return (
    <div className="min-h-screen bg-[#1C1917] text-stone-100 p-4 sm:p-6 lg:p-8 selection:bg-orange-600 selection:text-white">
      {/* Top Header Bar */}
      <header className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center transition-all active:scale-95"
            title="Return to Portal"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-600 flex items-center justify-center text-white">
                <ChefHat className="w-4 h-4" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white font-heading tracking-tight">
                LUMIÈRE KDS
              </h1>

            </div>
            <p className="text-stone-400 text-xs mt-0.5">
              Kitchen Display & Ticket Expeditor System
            </p>
          </div>
        </div>

        {/* Status Filter Tabs & Staff Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-stone-900/90 p-1.5 rounded-2xl border border-stone-800">
            {[
              { id: 'All', label: 'Active Queue', count: activeOrders.length },
              { id: 'Pending', label: 'New', count: pendingCount },
              { id: 'Preparing', label: 'Cooking', count: preparingCount },
              { id: 'Ready', label: 'Ready', count: readyCount },
              { id: 'Delivered', label: 'Served', count: deliveredCount },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${filter === tab.id
                    ? 'bg-orange-600 text-white shadow-md shadow-orange-950/40'
                    : 'text-stone-400 hover:text-white hover:bg-stone-800'
                  }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${filter === tab.id ? 'bg-orange-700 text-white' : 'bg-stone-800 text-stone-300'
                  }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowTableCodesModal(true)}
            className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-400 text-xs font-bold flex items-center gap-1.5 transition-all"
            title="View Table Verification Codes"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Table Codes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              lockStaffRole();
              navigate('/');
            }}
            className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            title="Lock Kitchen Display"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
        <div className="bg-stone-900/80 p-4 rounded-2xl border border-stone-800/80">
          <p className="text-stone-400 text-[11px] font-bold uppercase tracking-wider">Active Tickets</p>
          <p className="text-2xl sm:text-3xl font-black text-white mt-1 font-heading">{activeOrders.length}</p>
        </div>
        <div className="bg-stone-900/80 p-4 rounded-2xl border border-stone-800/80">
          <p className="text-amber-400 text-[11px] font-bold uppercase tracking-wider">Pending Acceptance</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-400 mt-1 font-heading">{pendingCount}</p>
        </div>
        <div className="bg-stone-900/80 p-4 rounded-2xl border border-stone-800/80">
          <p className="text-sky-400 text-[11px] font-bold uppercase tracking-wider">In Preparation</p>
          <p className="text-2xl sm:text-3xl font-black text-sky-400 mt-1 font-heading">{preparingCount}</p>
        </div>
        <div className="bg-stone-900/80 p-4 rounded-2xl border border-stone-800/80">
          <p className="text-emerald-400 text-[11px] font-bold uppercase tracking-wider">Ready for Table</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1 font-heading">{readyCount}</p>
        </div>
      </div>

      {/* Main Ticket Area */}
      <main className="max-w-7xl mx-auto">
        {displayedOrders.length === 0 ? (
          <div className="bg-stone-900/50 rounded-3xl p-16 text-center border border-stone-800/60 flex flex-col items-center justify-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-stone-800/80 flex items-center justify-center text-stone-600">
              <ChefHat className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-stone-300">No tickets in this section</h3>
            <p className="text-xs text-stone-500 max-w-sm">
              All caught up! New orders placed by customers at table stands will appear here instantaneously.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedOrders.map(order => {
              const waitMins = getWaitMinutes(order.timestamp);
              const isUrgent = waitMins >= 15;
              const isCaution = waitMins >= 10 && waitMins < 15;

              return (
                <div
                  key={order.id}
                  className={`bg-stone-900 rounded-3xl border-2 flex flex-col justify-between overflow-hidden shadow-xl transition-all duration-200 ${order.status === 'Pending'
                      ? 'border-amber-500/70 shadow-amber-950/20'
                      : order.status === 'Preparing'
                        ? 'border-sky-500/70 shadow-sky-950/20'
                        : order.status === 'Ready'
                          ? 'border-emerald-500/70 shadow-emerald-950/20'
                          : 'border-stone-800 opacity-60'
                    }`}
                >
                  {/* Ticket Header */}
                  <div className={`p-4 flex items-center justify-between border-b ${order.status === 'Pending'
                      ? 'bg-amber-500/10 border-amber-500/20'
                      : order.status === 'Preparing'
                        ? 'bg-sky-500/10 border-sky-500/20'
                        : order.status === 'Ready'
                          ? 'bg-emerald-500/10 border-emerald-500/20'
                          : 'bg-stone-800/50 border-stone-800'
                    }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-stone-950 flex flex-col items-center justify-center border border-stone-700 shadow-inner">
                        <span className="text-[9px] font-black uppercase text-stone-400 leading-none">Table</span>
                        <span className="text-xl font-black text-white leading-none mt-0.5">#{order.tableId}</span>
                      </div>
                      <div>
                        <p className="text-xs font-black text-stone-200 font-mono tracking-wider">{order.id}</p>
                        <p className={`text-[11px] font-bold flex items-center gap-1 mt-0.5 ${isUrgent ? 'text-rose-400 animate-pulse font-extrabold' : isCaution ? 'text-amber-400' : 'text-stone-400'
                          }`}>
                          <Clock className="w-3 h-3" />
                          <span>{waitMins}m elapsed</span>
                          {isUrgent && <span className="text-[10px] uppercase tracking-wider font-black bg-rose-500/20 px-1 rounded">Urgent</span>}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${order.status === 'Pending'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : order.status === 'Preparing'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                          : order.status === 'Ready'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-stone-800 text-stone-400'
                      }`}>
                      {order.status}
                    </span>
                  </div>

                  {/* Ticket Items Checklist */}
                  <div className="p-4 flex-1 space-y-2.5">
                    <p className="text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-1">
                      Dish Checklist (tap to tick)
                    </p>
                    {order.items.map((item, idx) => {
                      const itemKey = `${order.id}-${item.id}-${idx}`;
                      const isChecked = checkedItems[itemKey];

                      return (
                        <div
                          key={itemKey}
                          onClick={() => toggleCheck(itemKey)}
                          className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${isChecked
                              ? 'bg-stone-950/60 border-stone-800 text-stone-500 line-through'
                              : 'bg-stone-800/60 border-stone-700/60 text-stone-100 hover:border-stone-600'
                            }`}
                        >
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${isChecked ? 'bg-emerald-600 text-white' : 'border border-stone-600 bg-stone-900'
                            }`}>
                            {isChecked && <Check className="w-3.5 h-3.5" />}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-1">
                              <span className="font-bold text-sm leading-snug">
                                {item.quantity}x {item.name}
                              </span>
                            </div>

                            {item.selectedOptions && item.selectedOptions.length > 0 && (
                              <p className="text-[10px] text-amber-400 font-semibold mt-0.5">
                                Note: {item.selectedOptions.join(', ')}
                              </p>
                            )}

                            {item.notes && (
                              <p className="text-[10px] text-stone-400 italic mt-0.5">
                                "{item.notes}"
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {order.notes && (
                      <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-900/60 text-[11px] text-amber-300">
                        <span className="font-bold">Table Request:</span> {order.notes}
                      </div>
                    )}
                  </div>

                  {/* Status Progression Action */}
                  <div className="p-4 pt-0">
                    {order.status === 'Pending' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'Preparing')}
                        className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
                      >
                        <Flame className="w-4 h-4" />
                        <span>Start Cooking</span>
                      </button>
                    )}

                    {order.status === 'Preparing' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'Ready')}
                        className="w-full py-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Mark Ready for Server</span>
                      </button>
                    )}

                    {order.status === 'Ready' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'Delivered')}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
                      >
                        <Utensils className="w-4 h-4" />
                        <span>Confirm Delivered to Table</span>
                      </button>
                    )}

                    {order.status === 'Delivered' && (
                      <div className="py-2.5 text-center text-xs font-bold text-stone-500 bg-stone-950/40 rounded-xl">
                        Completed & Served
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Table Codes Modal for Staff */}
      {showTableCodesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-stone-900 border border-stone-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-800">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-black text-white font-heading">
                  Active Table Verification Codes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowTableCodesModal(false)}
                className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-400 mb-4">
              Share a table&apos;s code only with guests physically seated at that table, or rotate it when guests leave.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {tables.map((table) => (
                <div
                  key={table}
                  className="bg-stone-950/70 border border-stone-800 rounded-2xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[10px] font-bold text-stone-400 uppercase">
                      Table #{table}
                    </p>
                    <p className="text-base font-black font-mono text-amber-400 tracking-widest">
                      {tableCodes[table] || '----'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => regenerateTableCode(table)}
                    className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 transition-colors"
                    title={`Rotate code for Table ${table}`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KitchenDashboard;
