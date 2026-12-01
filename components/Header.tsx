import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee, UtensilsCrossed, ChefHat, LayoutDashboard, Sparkles } from 'lucide-react';
import { ViewType } from '../types';

interface HeaderProps {
  view?: ViewType | string;
  setView?: (v: ViewType) => void;
  tableId?: string | null;
}

const Header: React.FC<HeaderProps> = ({ tableId }) => {
  const navigate = useNavigate();

  return (
    <header className="glass-panel sticky top-0 z-40 px-4 sm:px-6 h-16 flex items-center justify-between shadow-xs border-b border-stone-200/60 transition-all">
      <button 
        onClick={() => navigate('/')}
        className="flex items-center gap-3 group text-left transition-transform active:scale-95"
      >
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-md shadow-amber-900/20 group-hover:shadow-amber-900/30 transition-all">
          <Coffee className="w-5 h-5 text-amber-100" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-black text-stone-900 tracking-tight font-heading">
              LUMIÈRE
            </span>
            <span className="text-xs font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase tracking-widest text-[9px]">
              Café
            </span>
          </div>
          <p className="text-[10px] font-medium text-stone-500 uppercase tracking-wider hidden sm:block">
            Artisanal Dining
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2 sm:gap-3">
        {tableId && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 font-bold text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-stone-500 font-normal">Table</span>
            <span className="font-black text-amber-900">#{tableId}</span>
          </div>
        )}

        <button
          onClick={() => navigate('/kitchen')}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 transition-all text-xs font-bold"
          title="Kitchen Display"
        >
          <ChefHat className="w-4 h-4 text-orange-600" />
          <span>Kitchen</span>
        </button>

        <button
          onClick={() => navigate('/owner')}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100/80 transition-all text-xs font-bold"
          title="Owner Dashboard"
        >
          <LayoutDashboard className="w-4 h-4 text-stone-700" />
          <span>Manager</span>
        </button>

        <button
          onClick={() => navigate('/')}
          className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-all active:scale-95"
          title="Home / Switch Table"
        >
          <UtensilsCrossed className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

export default Header;
