import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Coffee, ChefHat, LayoutDashboard, QrCode, 
  Sparkles, Download, Copy, Check, ExternalLink, 
  ArrowRight, ShieldCheck, Clock, Users, UtensilsCrossed 
} from 'lucide-react';
import { TABLES } from '../constants';
import { useOrders } from '../hooks/useOrders';
import { useToast } from './common/Toast';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { orders } = useOrders();
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string>('1');
  const [copied, setCopied] = useState(false);

  const activeOrdersCount = orders.filter(o => o.status !== 'Delivered').length;

  const handleGenerateQR = (tableId: string) => {
    setSelectedTable(tableId);
    setShowQRModal(true);
  };

  const getQRUrl = (tableId: string) => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/customer?table=${tableId}`;
  };

  const qrImageUrl = selectedTable
    ? `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=15&data=${encodeURIComponent(getQRUrl(selectedTable))}`
    : null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Table URL copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 selection:bg-amber-200 selection:text-amber-950 flex flex-col justify-between relative overflow-hidden">
      {/* Ambient background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 pointer-events-none opacity-40 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-amber-300/40 rounded-full blur-3xl"></div>
        <div className="absolute top-10 right-1/4 w-80 h-80 bg-orange-200/50 rounded-full blur-3xl"></div>
      </div>

      {/* Top Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-stone-900 to-amber-950 flex items-center justify-center text-amber-400 shadow-md">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight font-heading text-stone-900 block leading-none">
              LUMIÈRE
            </span>
            <span className="text-[10px] font-bold tracking-widest text-amber-700 uppercase">
              Café & Bistro
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleGenerateQR('1')}
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-all shadow-2xs"
          >
            <QrCode className="w-3.5 h-3.5 text-amber-600" />
            <span>Generate QR</span>
          </button>

          <button
            onClick={() => navigate('/owner')}
            className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-all shadow-xs"
          >
            Manager Portal
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-6xl mx-auto w-full px-6 py-8 md:py-12 flex-1 flex flex-col justify-center">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-bold uppercase tracking-wider mb-5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Smart Contactless Dining System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-stone-900 tracking-tight font-heading leading-tight mb-4">
            Artisanal flavours, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 bg-clip-text text-transparent">
              frictionless table dining.
            </span>
          </h1>

          <p className="text-stone-600 text-base sm:text-lg max-w-xl mx-auto font-normal leading-relaxed">
            Scan your table QR, customize specialty coffee and sourdough dishes, and track preparation directly from your seat.
          </p>
        </div>

        {/* 3 Main Role Portals */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* Customer Portal */}
          <div className="bg-white rounded-3xl p-7 border border-stone-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <UtensilsCrossed className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight font-heading mb-2">
                Customer Dining
              </h2>
              <p className="text-stone-500 text-xs leading-relaxed mb-6">
                Instant contactless ordering right from table stands. Browse menu, customize ingredients, and send tickets directly.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-stone-400 mb-2.5">
                Quick Select Table
              </p>
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {TABLES.slice(0, 8).map(table => (
                  <button
                    key={table}
                    onClick={() => navigate(`/customer?table=${table}`)}
                    className="py-2 px-1 bg-stone-50 hover:bg-amber-600 hover:text-white border border-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-all active:scale-95 text-center"
                    title={`Open menu for Table ${table}`}
                  >
                    T-{table}
                  </button>
                ))}
              </div>
              <button
                onClick={() => navigate(`/customer?table=1`)}
                className="w-full py-3 bg-stone-900 text-white hover:bg-stone-800 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span>Launch Table 1 Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Kitchen Display System */}
          <div className="bg-white rounded-3xl p-7 border border-stone-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform relative">
                <ChefHat className="w-7 h-7" />
                {activeOrdersCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                    {activeOrdersCount}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-stone-900 tracking-tight font-heading">
                  Kitchen KDS
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-bold">
                  Live Ticket Sync
                </span>
              </div>
              <p className="text-stone-500 text-xs leading-relaxed mb-6">
                Real-time queue for line chefs. Tracks order preparation times, ingredient checklists, and instant status delivery.
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-500">Active tickets</span>
                <span className="font-black text-orange-600 text-sm">{activeOrdersCount} in queue</span>
              </div>
              <button
                onClick={() => navigate('/kitchen')}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm shadow-orange-600/20"
              >
                <span>Open Kitchen Display</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Owner Suite */}
          <div className="bg-white rounded-3xl p-7 border border-stone-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <LayoutDashboard className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-black text-stone-900 tracking-tight font-heading mb-2">
                Manager Suite
              </h2>
              <p className="text-stone-500 text-xs leading-relaxed mb-6">
                Comprehensive restaurant dashboard. Manage menu items, generate table QR stands, and monitor sales analytics.
              </p>
            </div>

            <div className="space-y-3">
              <div className="bg-stone-50 p-3 rounded-2xl border border-stone-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-500">System Mode</span>
                <span className="font-black text-emerald-600">Active & Ready</span>
              </div>
              <button
                onClick={() => navigate('/owner')}
                className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-xs"
              >
                <span>Launch Manager Suite</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* QR Code Stand Generator Section */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-sm mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-stone-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-stone-900 font-heading">
                  Table QR Code Generator
                </h3>
                <p className="text-xs text-stone-500">
                  Generate instant scannable QR stands for any table in your cafe.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleGenerateQR('1')}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs self-start sm:self-auto flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Preview Table Stand</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {TABLES.map(table => (
              <button
                key={table}
                onClick={() => handleGenerateQR(table)}
                className="p-3 bg-stone-50 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 rounded-2xl text-left transition-all group active:scale-95"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-stone-800 group-hover:text-amber-800">
                    Table {table}
                  </span>
                  <QrCode className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-600" />
                </div>
                <p className="text-[10px] text-stone-500">Click to view QR</p>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-stone-200 bg-white/70 backdrop-blur-md py-6 px-6 text-center text-xs text-stone-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-stone-700">
            Lumière Café & Bistro © 2026 • Contactless Restaurant Operating System
          </p>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync Active
            </span>
          </div>
        </div>
      </footer>

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl relative border border-stone-200 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowQRModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
            >
              ✕
            </button>

            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-black text-stone-900 font-heading mb-1">
              Table #{selectedTable} Stand
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Scan with mobile camera to view live menu & order.
            </p>

            {/* QR Card Container */}
            <div className="bg-gradient-to-b from-stone-50 to-stone-100 p-5 rounded-2xl border border-stone-200/80 mb-4 shadow-inner">
              {qrImageUrl && (
                <img
                  src={qrImageUrl}
                  alt={`QR Code for Table ${selectedTable}`}
                  className="w-48 h-48 mx-auto rounded-xl shadow-xs mix-blend-multiply bg-white p-2"
                />
              )}
              <p className="text-[10px] font-mono text-stone-500 mt-2 truncate max-w-xs mx-auto">
                {getQRUrl(selectedTable)}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  onClick={() => copyToClipboard(getQRUrl(selectedTable))}
                  className="flex-1 py-2.5 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied URL!' : 'Copy Link'}</span>
                </button>

                <button
                  onClick={() => navigate(`/customer?table=${selectedTable}`)}
                  className="flex-1 py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Menu</span>
                </button>
              </div>

              {qrImageUrl && (
                <a
                  href={qrImageUrl}
                  download={`lumiere-table-${selectedTable}-qr.png`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Stand Image</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
