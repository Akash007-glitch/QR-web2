import React, { useState } from 'react';
import { 
  FolderOpen, Settings as SettingsIcon, Coffee, UtensilsCrossed, 
  Check, Save, Sparkles, Bell, Shield, Sliders 
} from 'lucide-react';
import DashboardLayout from './DashboardLayout';
import DashboardOverview from './DashboardOverview';
import MenuItemsPage from './MenuItemsPage';
import QRCodesPage from './QRCodesPage';
import AnalyticsPage from './AnalyticsPage';
import { useToast } from '../common/Toast';
import { useTableSecurity } from '../../hooks/useTableSecurity';

type PageType = 'dashboard' | 'menu-items' | 'categories' | 'qr-codes' | 'analytics' | 'settings';

const OwnerDashboard: React.FC = () => {
  const { showToast } = useToast();
  const { staffPins, updateStaffPins } = useTableSecurity();
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');

  // Settings form state
  const [storeName, setStoreName] = useState('Lumière Café & Bistro');
  const [currency, setCurrency] = useState('₹');
  const [taxRate, setTaxRate] = useState('5');
  const [autoKitchenSync, setAutoKitchenSync] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [kitchenPinInput, setKitchenPinInput] = useState(staffPins.kitchenPin);
  const [ownerPinInput, setOwnerPinInput] = useState(staffPins.ownerPin);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (kitchenPinInput.trim().length < 4 || ownerPinInput.trim().length < 4) {
      showToast('Staff PINs must be at least 4 characters.', 'error');
      return;
    }
    updateStaffPins({
      kitchenPin: kitchenPinInput.trim(),
      ownerPin: ownerPinInput.trim(),
    });
    showToast('Restaurant settings & staff PINs updated!', 'success');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardOverview onNavigatePage={(p) => setCurrentPage(p as PageType)} />;
      case 'menu-items':
        return <MenuItemsPage />;
      case 'qr-codes':
        return <QRCodesPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'categories':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
                Menu Categories
              </h1>
              <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
                Organize how customers browse dishes on their table stands.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: 'Coffee', count: 4, desc: 'Espresso, oat flat whites, artisan roasts', icon: '☕' },
                { name: 'Tea', count: 2, desc: 'Ceremonial matcha, Earl Grey blossoms', icon: '🍵' },
                { name: 'Brunch', count: 3, desc: 'Sourdough toast, shakshuka, royal eggs', icon: '🍳' },
                { name: 'Pastries', count: 2, desc: 'Laminated croissants, kouign-amann', icon: '🥐' },
                { name: 'Desserts', count: 2, desc: 'Lemon curd tarts, Bronte pistachio treats', icon: '🍰' },
              ].map(cat => (
                <div key={cat.name} className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs flex items-start gap-4">
                  <div className="text-3xl p-2 rounded-2xl bg-[#FAF7F2]">{cat.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-stone-900 text-base">{cat.name}</h3>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {cat.count} items
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="max-w-2xl space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
                Store & POS Settings
              </h1>
              <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
                Configure your cafe identity, tax rates, and kitchen display behavior.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Restaurant / Café Name
                </label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Display Currency Symbol
                  </label>
                  <input
                    type="text"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Applicable GST / Dining Tax (%)
                  </label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-stone-100 space-y-3">
                <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-stone-800">Auto Sync to Kitchen KDS</p>
                    <p className="text-[11px] text-stone-400">Instantly stream guest orders to kitchen line display</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoKitchenSync}
                    onChange={(e) => setAutoKitchenSync(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-2xl bg-stone-50 cursor-pointer">
                  <div>
                    <p className="text-xs font-bold text-stone-800">Audible Ticket Alerts</p>
                    <p className="text-[11px] text-stone-400">Play subtle sound chime when new table orders arrive</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={soundAlerts}
                    onChange={(e) => setSoundAlerts(e.target.checked)}
                    className="w-4 h-4 accent-amber-600 rounded"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-stone-100 space-y-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-700" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-stone-800">
                    Staff Access PINs
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Kitchen Display PIN
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={kitchenPinInput}
                      onChange={(e) => setKitchenPinInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Owner / Manager PIN
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={ownerPinInput}
                      onChange={(e) => setOwnerPinInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
              >
                <Save className="w-4 h-4 text-amber-400" />
                <span>Save Preferences</span>
              </button>
            </form>
          </div>
        );

      default:
        return <DashboardOverview onNavigatePage={(p) => setCurrentPage(p as PageType)} />;
    }
  };

  return (
    <DashboardLayout currentPage={currentPage} onNavigate={(p) => setCurrentPage(p as PageType)}>
      {renderPage()}
    </DashboardLayout>
  );
};

export default OwnerDashboard;
