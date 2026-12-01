import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ChefHat, ShieldAlert, ArrowLeft, UtensilsCrossed } from 'lucide-react';
import { StaffRole } from '../services/tableSecurity';
import { useTableSecurity } from '../hooks/useTableSecurity';

interface StaffProtectedRouteProps {
  requiredRole: StaffRole;
  children: React.ReactNode;
}

const StaffProtectedRoute: React.FC<StaffProtectedRouteProps> = ({
  requiredRole,
  children,
}) => {
  const navigate = useNavigate();
  const { hasStaffAccess, unlockStaffRole, qrLockedTable } = useTableSecurity();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (hasStaffAccess(requiredRole)) {
    return <>{children}</>;
  }

  const isKitchen = requiredRole === 'kitchen';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = unlockStaffRole(requiredRole, pin);
    if (!ok) {
      setError('Invalid staff PIN. Access denied.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-600 rounded-full blur-[120px]" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-700 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md bg-stone-900/90 backdrop-blur-xl border border-stone-800 rounded-3xl p-7 shadow-2xl relative z-10 text-center">
        <div
          className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg ${
            isKitchen
              ? 'bg-orange-600/20 text-orange-400 border border-orange-500/30'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
          }`}
        >
          {isKitchen ? <ChefHat className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
        </div>

        <h1 className="text-2xl font-black text-white font-heading tracking-tight mb-1">
          {isKitchen ? 'Kitchen Display Locked' : 'Owner & Manager Portal'}
        </h1>
        <p className="text-xs text-stone-400 mb-5 leading-relaxed">
          {qrLockedTable
            ? 'This area is restricted to restaurant staff only. Customers cannot access kitchen or management pages.'
            : `Enter your ${isKitchen ? 'Kitchen or Manager' : 'Manager'} PIN to continue.`}
        </p>

        {qrLockedTable && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-left flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-bold text-rose-300">
                Customer QR Session Detected (Table #{qrLockedTable})
              </p>
              <p className="text-[11px] text-rose-200/80 mt-0.5">
                Please return to your table menu to browse and place orders.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate(`/customer?table=${encodeURIComponent(qrLockedTable)}&qr=1`, {
                    replace: true,
                  })
                }
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black transition-colors"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Back to Table #{qrLockedTable} Menu</span>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div>
            <label className="block text-[11px] font-black uppercase tracking-widest text-stone-400 mb-1.5">
              Staff PIN
            </label>
            <input
              type="password"
              inputMode="numeric"
              autoFocus={!qrLockedTable}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError('');
              }}
              placeholder="Enter PIN"
              className="w-full px-4 py-3 rounded-xl bg-stone-950/80 border border-stone-700 text-white text-center text-lg font-mono tracking-[0.4em] placeholder:tracking-normal placeholder:text-sm placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>

          {error && (
            <p className="text-xs font-bold text-rose-400 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={!pin.trim()}
            className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider transition-all"
          >
            Unlock {isKitchen ? 'Kitchen KDS' : 'Manager Suite'}
          </button>
        </form>

        {!qrLockedTable && (
          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-stone-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portal</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default StaffProtectedRoute;
