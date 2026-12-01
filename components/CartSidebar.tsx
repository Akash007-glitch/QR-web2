import React, { useState } from 'react';
import { 
  X, Trash2, Plus, Minus, ShoppingBag, 
  Sparkles, ShieldCheck, ArrowRight, Loader2, Check 
} from 'lucide-react';
import { CartItem } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  tableId?: string;
  onUpdateQuantity: (id: string, delta: number) => void;
  onClear: () => void;
  onCheckout: () => void;
  isProcessing: boolean;
}

const CartSidebar: React.FC<CartSidebarProps> = ({
  isOpen,
  onClose,
  items,
  tableId,
  onUpdateQuantity,
  onClear,
  onCheckout,
  isProcessing,
}) => {
  const [tipPercentage, setTipPercentage] = useState<number>(0);
  const [orderNotes, setOrderNotes] = useState<string>('');

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = subtotal * 0.05; // 5% GST
  const tipAmount = (subtotal * tipPercentage) / 100;
  const grandTotal = subtotal + tax + tipAmount;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300" 
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside 
        className="relative z-10 w-full max-w-md bg-[#FAF7F2] h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-300"
        aria-label="Your Order Tray"
      >
        {/* Header */}
        <div className="p-5 bg-white border-b border-stone-200/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-700">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-stone-900 font-heading">Your Tray</h2>
              <p className="text-xs font-semibold text-stone-500">
                {items.reduce((acc, i) => acc + i.quantity, 0)} items {tableId ? `• Table #${tableId}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={onClear}
                className="px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1"
                title="Clear all items"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button 
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors"
              aria-label="Close tray"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-stone-400 space-y-4">
              <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center text-stone-300">
                <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
              </div>
              <div>
                <h3 className="font-bold text-stone-700 text-lg">Your tray is empty</h3>
                <p className="text-xs text-stone-400 mt-1 max-w-xs">
                  Browse our artisanal selections and add your favorites to dine at your table.
                </p>
              </div>
              <button
                onClick={onClose}
                className="mt-2 px-5 py-2.5 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 transition-all active:scale-95 shadow-sm"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <ul className="space-y-3" role="list">
              {items.map(item => (
                <li 
                  key={item.id} 
                  className="bg-white p-3.5 rounded-2xl border border-stone-200/80 shadow-xs flex items-center gap-3.5 transition-all hover:border-amber-200"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-stone-100 shadow-xs"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-stone-900 text-sm leading-snug truncate">
                      {item.name}
                    </h4>
                    <p className="text-amber-700 font-extrabold text-sm mt-0.5">
                      ₹{item.price.toFixed(2)}
                    </p>
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <p className="text-[10px] text-stone-500 font-medium truncate mt-0.5">
                        {item.selectedOptions.join(' • ')}
                      </p>
                    )}
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl shrink-0">
                    <button
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      className="w-7 h-7 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center active:scale-90 transition-transform"
                      aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Decrease quantity of ${item.name}`}
                    >
                      {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-rose-500" /> : <Minus className="w-3 h-3" />}
                    </button>
                    <span className="w-6 text-center text-xs font-black text-stone-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      className="w-7 h-7 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center active:scale-90 transition-transform"
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Special Requests / Chef Note */}
          {items.length > 0 && (
            <div className="mt-4 bg-white p-3.5 rounded-2xl border border-stone-200/80">
              <label htmlFor="orderNotes" className="block text-xs font-bold text-stone-700 mb-1">
                Add note for the kitchen (optional)
              </label>
              <input
                id="orderNotes"
                type="text"
                placeholder="e.g., Extra hot, allergy note, no cutlery"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
              />
            </div>
          )}

          {/* Tip Options */}
          {items.length > 0 && (
            <div className="bg-white p-3.5 rounded-2xl border border-stone-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-stone-700">Add Staff Appreciation Tip</span>
                <span className="text-xs font-extrabold text-amber-700">
                  {tipPercentage > 0 ? `₹${tipAmount.toFixed(2)}` : 'Optional'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setTipPercentage(pct)}
                    className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                      tipPercentage === pct
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {pct === 0 ? 'No tip' : `${pct}%`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer & Checkout */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-stone-200/90 shadow-lg space-y-3">
            <div className="space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-stone-800">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes & Fees (5% GST)</span>
                <span className="font-semibold text-stone-800">₹{tax.toFixed(2)}</span>
              </div>
              {tipPercentage > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Staff Gratuity ({tipPercentage}%)</span>
                  <span className="font-semibold">₹{tipAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-stone-100 flex justify-between items-baseline text-stone-900">
                <span className="text-sm font-extrabold font-heading">Total Due</span>
                <span className="text-2xl font-black text-amber-600 font-heading">
                  ₹{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={onCheckout}
              disabled={isProcessing}
              className={`w-full py-4 px-6 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-md shadow-amber-900/10 transition-all active:scale-[0.98] ${
                isProcessing
                  ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 text-white hover:from-black hover:to-stone-800'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Transmitting to Kitchen...</span>
                </>
              ) : (
                <>
                  <span>Send Order to Kitchen</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-stone-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Contactless Table Dining • Pay at table or counter</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartSidebar;
