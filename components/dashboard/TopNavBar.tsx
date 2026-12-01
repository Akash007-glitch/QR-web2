import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, Coffee, ExternalLink, ChevronDown,
  Store, Bell, Check, ArrowUpRight, Lock
} from 'lucide-react';
import { useTableSecurity } from '../../hooks/useTableSecurity';

interface TopNavBarProps {
  onMenuToggle: () => void;
}

const TopNavBar: React.FC<TopNavBarProps> = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const { lockStaffRole } = useTableSecurity();
  const [showRestaurantMenu, setShowRestaurantMenu] = useState(false);
  const restaurantMenuRef = useRef<HTMLDivElement>(null);

  const restaurants = [
    { id: 1, name: "Lumière Bistro — Flagship", location: "Downtown" },
    { id: 2, name: "Lumière Roast Bar", location: "Artisan District" },
  ];

  const [selectedRest, setSelectedRest] = useState(restaurants[0]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (restaurantMenuRef.current && !restaurantMenuRef.current.contains(event.target as Node)) {
        setShowRestaurantMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-stone-200 z-40 shadow-2xs">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between">
        {/* Left Section: Mobile Menu + Restaurant Badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative" ref={restaurantMenuRef}>
            <button
              onClick={() => setShowRestaurantMenu(!showRestaurantMenu)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-stone-100 transition-colors border border-transparent hover:border-stone-200"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-xs">
                <Coffee className="w-4 h-4" />
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-black text-stone-900 leading-tight">
                  {selectedRest.name}
                </p>
                <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                  Live Management • {selectedRest.location}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            {showRestaurantMenu && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-stone-200/80 p-2 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <p className="text-[10px] font-black text-stone-400 uppercase tracking-widest px-3 py-1.5">
                  Select Location
                </p>
                {restaurants.map(rest => (
                  <button
                    key={rest.id}
                    onClick={() => {
                      setSelectedRest(rest);
                      setShowRestaurantMenu(false);
                    }}
                    className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between transition-colors ${selectedRest.id === rest.id ? 'bg-amber-50 text-amber-900' : 'hover:bg-stone-50 text-stone-700'
                      }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Store className="w-4 h-4 text-stone-400" />
                      <div>
                        <p className="text-xs font-bold leading-tight">{rest.name}</p>
                        <p className="text-[10px] text-stone-400">{rest.location}</p>
                      </div>
                    </div>
                    {selectedRest.id === rest.id && <Check className="w-3.5 h-3.5 text-amber-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Quick Preview + Kitchen KDS link + Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => window.open('/customer?table=1', '_blank')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 rounded-xl text-xs font-bold transition-all border border-amber-500/20"
            title="Preview Customer Menu in new tab"
          >
            <span>Live Menu Preview</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              lockStaffRole();
              navigate('/');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-all"
            title="Lock Manager Portal"
          >
            <Lock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lock</span>
          </button>

          <div className="w-8 h-8 rounded-xl bg-stone-900 text-amber-400 font-bold text-xs flex items-center justify-center shadow-xs">
            LB
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
