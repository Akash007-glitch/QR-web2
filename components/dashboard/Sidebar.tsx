import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, UtensilsCrossed, FolderOpen, 
  QrCode, BarChart3, Settings, ArrowLeft, 
  Sparkles, Coffee 
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'menu-items', label: 'Dishes & Menu', icon: UtensilsCrossed },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'qr-codes', label: 'Table QR Stands', icon: QrCode },
  { id: 'analytics', label: 'Sales & Trends', icon: BarChart3 },
  { id: 'settings', label: 'Store Settings', icon: Settings },
];

const Sidebar: React.FC<SidebarProps> = ({ currentPage, isOpen, onClose, onNavigate }) => {
  const navigate = useNavigate();

  const renderNavList = () => (
    <div className="flex flex-col justify-between h-full p-4">
      <div className="space-y-1">
        <p className="text-[10px] font-black uppercase tracking-widest text-stone-400 px-3 py-2">
          Management
        </p>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-stone-900 text-white shadow-md shadow-stone-900/10'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-stone-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3 pt-4 border-t border-stone-200">
        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Main Portal</span>
        </button>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100/80 p-3.5 rounded-2xl border border-amber-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-900">
              Lumière OS v2.4
            </span>
          </div>
          <p className="text-[11px] text-amber-800">
            Real-time cross-tab & table synchronization active.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-stone-200 z-30">
        {renderNavList()}
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-stone-200 z-40 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderNavList()}
      </aside>
    </>
  );
};

export default Sidebar;
