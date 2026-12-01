import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, X, Sparkles, Plus, Minus, ShoppingBag,
  Clock, ChefHat, CheckCircle2, Flame, Heart,
  ArrowRight, Filter, AlertCircle, Utensils, Lock, ShieldCheck, KeyRound
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@animate-ui/react/primitives/buttons/button';
import {
  blur,
  ReducedMotionConfig,
  scale,
  spring,
  transition as motionTransition,
  useShouldReduceMotion,
  useTempoTransition,
} from '@animate-ui/react/utils/motion';
import Header from './Header';
import CartSidebar from './CartSidebar';
import { MenuItem, CartItem, Order, Category } from '../types';
import { MENU_ITEMS } from '../constants';
import { useOrders } from '../hooks/useOrders';
import { useTableSecurity } from '../hooks/useTableSecurity';
import { useToast } from './common/Toast';

const CATEGORIES: (Category | 'All')[] = ['All', 'Coffee', 'Tea', 'Brunch', 'Pastries', 'Desserts'];

const MODAL_TIPPED = `perspective(500px) rotateX(-20deg) scale(${scale.dialog})`;
const MODAL_UPRIGHT = 'perspective(500px) rotateX(0deg) scale(1)';
const RESTING_BUTTON_TRANSFORM = { transform: 'scale(1)' } as const;

interface MenuCardActionProps {
  item: MenuItem;
  inCartItem?: CartItem;
  tableVerified: boolean;
  onAddClick: () => void;
  onUpdateQuantity: (delta: number) => void;
}

const MenuCardAction: React.FC<MenuCardActionProps> = ({
  item,
  inCartItem,
  tableVerified,
  onAddClick,
  onUpdateQuantity,
}) => {
  const reduce = useShouldReduceMotion();
  const swap = useTempoTransition(motionTransition.swap);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const plusBtnRef = useRef<HTMLButtonElement>(null);
  const pendingFocusRef = useRef<'plus' | 'add' | null>(null);
  const hasInCart = Boolean(inCartItem);

  useEffect(() => {
    if (hasInCart && pendingFocusRef.current === 'plus') {
      plusBtnRef.current?.focus();
    } else if (!hasInCart && pendingFocusRef.current === 'add') {
      addBtnRef.current?.focus();
    }
    pendingFocusRef.current = null;
  }, [hasInCart]);

  const hiddenActionTransform = `scale(${reduce ? 1 : scale.action})`;

  return (
    <span className="relative inline-flex items-center justify-end">
      <AnimatePresence mode="popLayout" initial={false}>
        {inCartItem ? (
          <motion.div
            key="stepper"
            initial={{ opacity: 0, filter: blur.icon, transform: hiddenActionTransform }}
            animate={{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)', transition: swap }}
            exit={{
              opacity: 0,
              filter: blur.icon,
              transform: hiddenActionTransform,
              pointerEvents: 'none',
              transition: swap,
            }}
            className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl"
          >
            <Button
              type="button"
              animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
              onClick={() => {
                if (inCartItem.quantity === 1) {
                  pendingFocusRef.current = 'add';
                }
                onUpdateQuantity(-1);
              }}
              className="w-8 h-8 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center transition-colors"
              aria-label={`Decrease quantity of ${item.name}`}
            >
              <Minus className="w-3.5 h-3.5" />
            </Button>
            <span className="relative inline-flex w-6 h-5 items-center justify-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={inCartItem.quantity}
                  initial={{ opacity: 0, filter: blur.icon }}
                  animate={{ opacity: 1, filter: 'blur(0px)', transition: swap }}
                  exit={{ opacity: 0, filter: blur.icon, transition: swap }}
                  className="text-xs font-black text-stone-900 tabular-nums"
                >
                  {inCartItem.quantity}
                </motion.span>
              </AnimatePresence>
            </span>
            <Button
              ref={plusBtnRef}
              type="button"
              animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
              onClick={() => onUpdateQuantity(1)}
              className="w-8 h-8 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center transition-colors"
              aria-label={`Increase quantity of ${item.name}`}
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="add"
            initial={{ opacity: 0, filter: blur.icon, transform: hiddenActionTransform }}
            animate={{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)', transition: swap }}
            exit={{
              opacity: 0,
              filter: blur.icon,
              transform: hiddenActionTransform,
              pointerEvents: 'none',
              transition: swap,
            }}
          >
            <Button
              ref={addBtnRef}
              type="button"
              animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
              onClick={() => {
                if (tableVerified && document.activeElement === addBtnRef.current) {
                  pendingFocusRef.current = 'plus';
                }
                onAddClick();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs transition-colors ${tableVerified
                ? 'bg-stone-900 hover:bg-amber-700 text-white'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                }`}
            >
              {tableVerified ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{tableVerified ? 'Add to Tray' : 'Unlock to Order'}</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};

const CustomerPage: React.FC = () => (
  <ReducedMotionConfig>
    <CustomerPageContent />
  </ReducedMotionConfig>
);

const CustomerPageContent: React.FC = () => {
  const reduce = useShouldReduceMotion();
  const swap = useTempoTransition(motionTransition.swap);
  const toastEnter = useTempoTransition(spring.toast);
  const toastLeave = useTempoTransition(motionTransition.dismiss);
  const dialogTip = useTempoTransition(spring.dialog);
  const dialogFade = useTempoTransition(motionTransition.dialogFade);
  const dialogOverlay = useTempoTransition(motionTransition.overlay);
  const dialogDismiss = useTempoTransition(motionTransition.dismiss);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const tableId = searchParams.get('table');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [modalCustomNotes, setModalCustomNotes] = useState('');
  const [modalOption, setModalOption] = useState<string>('');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  const { orders, addOrder } = useOrders();
  const {
    tables,
    isTableVerified,
    verifyTableCode,
    setQrCustomerLock,
  } = useTableSecurity();

  const tableVerified = isTableVerified(tableId);
  const [showVerifyModal, setShowVerifyModal] = useState<boolean>(() => !isTableVerified(tableId));
  const [tableCodeInput, setTableCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  // Redirect if invalid or missing table; otherwise lock customer QR session & prompt verification
  useEffect(() => {
    if (!tableId || !tables.includes(tableId)) {
      navigate('/', { replace: true });
      return;
    }
    setQrCustomerLock(tableId);
  }, [tableId, tables, navigate, setQrCustomerLock]);

  // Re-open verification popup if tableId changes or table code is rotated by manager
  useEffect(() => {
    if (!tableId) return;
    if (!tableVerified) {
      setShowVerifyModal(true);
    } else {
      setShowVerifyModal(false);
    }
  }, [tableId, tableVerified]);

  // Active orders for this table
  const activeTableOrders = useMemo(() => {
    if (!tableId) return [];
    return orders
      .filter(o => o.tableId === tableId && o.status !== 'Delivered')
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [orders, tableId]);

  const handleVerifyTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableId) return;
    setCodeError('');
    const valid = verifyTableCode(tableId, tableCodeInput);
    if (!valid) {
      setCodeError(`Incorrect code for Table #${tableId}. Please check the code on your table stand.`);
      return;
    }
    setTableCodeInput('');
    setShowVerifyModal(false);
    showToast(`Table #${tableId} verified! You can now place orders.`, 'success');
  };

  const addToCart = (item: MenuItem, customOptions: string[] = [], notes: string = '') => {
    if (!isTableVerified(tableId)) {
      setShowVerifyModal(true);
      showToast(`Please enter Table #${tableId} code to order`, 'error');
      return;
    }
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1, selectedOptions: customOptions, notes }];
    });
    showToast(`Added "${item.name}" to tray`, 'success');
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (!existing) return prev;
      const newQty = existing.quantity + delta;
      return newQty <= 0 ? prev.filter(i => i.id !== id) : prev.map(i => i.id === id ? { ...i, quantity: newQty } : i);
    });
  };

  const clearCart = () => {
    setCart([]);
    showToast('Tray cleared', 'info');
  };

  const handlePlaceOrder = () => {
    if (!tableId || cart.length === 0) return;

    if (!isTableVerified(tableId)) {
      setIsCartOpen(false);
      setShowVerifyModal(true);
      showToast(`Table #${tableId} code verification is required before ordering.`, 'error');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const tax = subtotal * 0.05;
      const newOrder: Order = {
        id: `ORD-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        tableId: tableId,
        items: [...cart],
        status: 'Pending',
        timestamp: Date.now(),
        total: subtotal + tax,
        userName: `Table ${tableId} Guest`
      };

      addOrder(newOrder);
      setLastPlacedOrder(newOrder);
      setCart([]);
      setIsProcessing(false);
      setIsCartOpen(false);
      setShowConfirmationModal(true);
      showToast('Order successfully sent to kitchen!', 'success');
    }, 750);
  };

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalCartValue = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!tableId || !tables.includes(tableId)) return null;

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-32">
      <Header
        tableId={tableId}
        isTableVerified={tableVerified}
        onOpenVerifyModal={() => setShowVerifyModal(true)}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Table Verification Banner when browsing without code */}
        {!tableVerified && (
          <section className="mb-6 bg-amber-50 border-2 border-amber-300 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-amber-950">
                  Table #{tableId} Verification Required
                </h2>
                <p className="text-xs text-amber-800 mt-0.5">
                  Please enter the 4-digit table code displayed on Table #{tableId} before adding items or placing an order.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowVerifyModal(true)}
              className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all active:scale-95"
            >
              Enter Table Code
            </button>
          </section>
        )}

        {/* Welcome Banner */}
        <section className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-stone-900/10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-3">

              Table #{tableId}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight font-heading mb-2">
              Artisanal Coffee & Kitchen
            </h1>
            <p className="text-stone-300 text-sm sm:text-base max-w-xl font-normal leading-relaxed">
              Order directly to your table with live kitchen tracking. Crafted fresh upon every order.
            </p>
          </div>
        </section>

        {/* Live Active Order Status Card (if customer has orders in progress) */}
        {activeTableOrders.length > 0 && (
          <section className="mb-8 animate-in slide-in-from-top-4 duration-300">
            <div className="bg-white rounded-3xl p-5 border-2 border-amber-500/30 shadow-lg shadow-amber-900/5">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center">
                    <ChefHat className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-stone-900">
                      Kitchen is preparing your order
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Ticket #{activeTableOrders[0].id} • Placed {Math.max(1, Math.floor((Date.now() - activeTableOrders[0].timestamp) / 60000))}m ago
                    </p>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${activeTableOrders[0].status === 'Pending'
                  ? 'bg-amber-100 text-amber-800'
                  : activeTableOrders[0].status === 'Preparing'
                    ? 'bg-sky-100 text-sky-800'
                    : 'bg-emerald-100 text-emerald-800'
                  }`}>
                  {activeTableOrders[0].status}
                </span>
              </div>

              {/* Progress Stepper */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${activeTableOrders[0].status ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-500'
                    }`}>
                    ✓
                  </div>
                  <span className="text-[10px] font-bold text-stone-700">Received</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${activeTableOrders[0].status === 'Preparing' || activeTableOrders[0].status === 'Ready'
                    ? 'bg-sky-600 text-white animate-pulse'
                    : 'bg-stone-200 text-stone-500'
                    }`}>
                    2
                  </div>
                  <span className="text-[10px] font-bold text-stone-700">Cooking</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${activeTableOrders[0].status === 'Ready'
                    ? 'bg-emerald-600 text-white animate-bounce'
                    : 'bg-stone-200 text-stone-500'
                    }`}>
                    3
                  </div>
                  <span className="text-[10px] font-bold text-stone-700">Serving</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Search & Filter Controls */}
        <section className="space-y-4 mb-8">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search dishes, coffees, sourdough, matcha..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-10 py-3.5 bg-white rounded-2xl border border-stone-200/80 shadow-xs text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition-all placeholder:text-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center hover:bg-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black tracking-tight whitespace-nowrap transition-all duration-200 active:scale-95 ${activeCategory === category
                  ? 'bg-stone-900 text-white shadow-md shadow-stone-900/10'
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200/70'
                  }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {/* Menu Items Grid / List */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-stone-900 font-heading">
              {activeCategory === 'All' ? 'All Curated Delights' : activeCategory}
            </h2>
            <span className="text-xs font-bold text-stone-500">
              {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/80 space-y-3">
              <Utensils className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="font-extrabold text-stone-800 text-base">No dishes found</h3>
              <p className="text-xs text-stone-400 max-w-xs mx-auto">
                No items match your active search or category filter. Try clearing your filters to see our full menu.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-2 px-4 py-2 bg-stone-900 text-white text-xs font-bold rounded-xl hover:bg-stone-800"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map(item => {
                const inCartItem = cart.find(i => i.id === item.id);

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-3xl p-4 border border-stone-200/70 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div className="flex gap-4">
                      {/* Dish Image */}
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 bg-stone-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        {item.calories && (
                          <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold">
                            {item.calories} cal
                          </span>
                        )}
                      </div>

                      {/* Dish Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <h3 className="font-black text-stone-900 text-base leading-tight">
                            {item.name}
                          </h3>
                        </div>

                        <p className="text-stone-500 text-xs line-clamp-2 leading-relaxed mb-2 font-normal">
                          {item.description}
                        </p>

                        {/* Dietary Tags */}
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {item.tags.map(t => (
                              <span
                                key={t}
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t === 'Popular' || t === 'Best Seller'
                                  ? 'bg-amber-100 text-amber-800'
                                  : t === 'Vegan' || t === 'Vegetarian'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : t === 'Spicy'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-stone-100 text-stone-600'
                                  }`}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price & Action Row */}
                    <div className="pt-3 border-t border-stone-100 mt-2 flex items-center justify-between">
                      <div>
                        <span className="text-lg font-black text-amber-700 font-heading">
                          ₹{item.price.toFixed(2)}
                        </span>
                      </div>

                      <MenuCardAction
                        item={item}
                        inCartItem={inCartItem}
                        tableVerified={tableVerified}
                        onAddClick={() => {
                          if (!tableVerified) {
                            setShowVerifyModal(true);
                            showToast(`Enter Table #${tableId} code to unlock ordering`, 'info');
                            return;
                          }
                          if (item.category === 'Coffee' || item.category === 'Tea') {
                            setSelectedItemForModal(item);
                          } else {
                            addToCart(item);
                          }
                        }}
                        onUpdateQuantity={(delta) => updateCartQuantity(item.id, delta)}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Floating Bottom Cart Bar (Sticky when cart > 0) */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div
            key="floating-tray-bar"
            initial={{
              opacity: 0,
              y: '100%',
              scale: scale.toast,
              filter: blur.surface,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              transition: toastEnter,
            }}
            exit={{
              opacity: 0,
              scale: scale.toast,
              filter: blur.surface,
              pointerEvents: 'none',
              transition: toastLeave,
            }}
            style={{ originY: 1 }}
            className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40"
          >
            <Button
              type="button"
              tapScale={scale.choice}
              animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
              onClick={() => setIsCartOpen(true)}
              className="w-full bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-stone-700/50 group transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black text-sm shadow-md overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={totalCartCount}
                      initial={{ opacity: 0, filter: blur.icon }}
                      animate={{ opacity: 1, filter: 'blur(0px)', transition: swap }}
                      exit={{ opacity: 0, filter: blur.icon, transition: swap }}
                      className="tabular-nums"
                    >
                      {totalCartCount}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-amber-400 uppercase tracking-widest leading-none">
                    Table #{tableId} Tray
                  </p>
                  <p className="text-sm font-extrabold text-white leading-tight">
                    Review &amp; Send Order
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="relative inline-flex justify-end">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={totalCartValue.toFixed(2)}
                      initial={{ opacity: 0, filter: blur.icon }}
                      animate={{ opacity: 1, filter: 'blur(0px)', transition: swap }}
                      exit={{ opacity: 0, filter: blur.icon, transition: swap }}
                      className="text-lg font-black text-amber-400 font-heading tabular-nums"
                    >
                      ₹{totalCartValue.toFixed(2)}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <ArrowRight className="w-4 h-4 text-stone-400 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1 transition-transform" />
              </div>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Item Customization Modal */}
      <AnimatePresence>
        {selectedItemForModal && (
          <motion.div
            key="customization-modal-overlay"
            initial={{
              backgroundColor: 'rgb(12 10 9 / 0)',
              backdropFilter: 'blur(0px)',
            }}
            animate={{
              backgroundColor: 'rgb(12 10 9 / 0.7)',
              backdropFilter: 'blur(4px)',
              transition: dialogOverlay,
            }}
            exit={{
              backgroundColor: 'rgb(12 10 9 / 0)',
              backdropFilter: 'blur(0px)',
              pointerEvents: 'none',
              transition: dialogOverlay,
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{
                opacity: 0,
                filter: blur.surface,
                transform: reduce ? MODAL_UPRIGHT : MODAL_TIPPED,
              }}
              animate={{
                opacity: 1,
                filter: 'blur(0px)',
                transform: MODAL_UPRIGHT,
                transition: { ...dialogTip, opacity: dialogFade },
              }}
              exit={{
                opacity: 0,
                filter: blur.surface,
                transform: reduce ? MODAL_UPRIGHT : MODAL_TIPPED,
                transition: dialogDismiss,
              }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-stone-200"
            >
              <Button
                type="button"
                animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
                onClick={() => setSelectedItemForModal(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors"
                aria-label="Close customization modal"
              >
                <X className="w-4 h-4" />
              </Button>

              <div className="flex items-center gap-4 mb-4">
                <img
                  src={selectedItemForModal.image}
                  alt={selectedItemForModal.name}
                  className="w-20 h-20 rounded-2xl object-cover shrink-0"
                />
                <div>
                  <h3 className="text-lg font-black text-stone-900">
                    {selectedItemForModal.name}
                  </h3>
                  <p className="text-amber-700 font-extrabold text-base">
                    ₹{selectedItemForModal.price.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Customization Options */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-2">
                    Milk Preference
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Oat Milk', 'Almond Milk', 'Whole Milk'].map(milk => (
                      <Button
                        key={milk}
                        type="button"
                        animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
                        onClick={() => setModalOption(milk)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-colors ${modalOption === milk
                          ? 'border-amber-600 bg-amber-50 text-amber-900'
                          : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                          }`}
                      >
                        {milk}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Special Kitchen Note (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Extra hot, less sweet, decaf"
                    value={modalCustomNotes}
                    onChange={(e) => setModalCustomNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <Button
                type="button"
                animate={reduce ? undefined : RESTING_BUTTON_TRANSFORM}
                onClick={() => {
                  addToCart(
                    selectedItemForModal,
                    modalOption ? [modalOption] : [],
                    modalCustomNotes
                  );
                  setSelectedItemForModal(null);
                  setModalCustomNotes('');
                  setModalOption('');
                }}
                className="w-full py-3.5 bg-stone-900 text-white rounded-2xl font-black text-sm hover:bg-amber-700 transition-colors shadow-sm"
              >
                Add to Tray • ₹{selectedItemForModal.price.toFixed(2)}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Confirmation Modal */}
      {showConfirmationModal && lastPlacedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl relative border border-stone-100 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-black text-stone-900 font-heading mb-1">
              Order Sent!
            </h3>
            <p className="text-xs text-stone-500 mb-4 font-medium">
              Your order has been routed to the kitchen for preparation.
            </p>

            <div className="bg-stone-50 rounded-2xl p-4 text-left border border-stone-200/60 mb-5 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-stone-500 font-medium">Ticket ID</span>
                <span className="font-extrabold text-stone-900 font-mono">{lastPlacedOrder.id}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone-500 font-medium">Table</span>
                <span className="font-extrabold text-stone-900">Table #{lastPlacedOrder.tableId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone-500 font-medium">Est. Prep Time</span>
                <span className="font-extrabold text-amber-700">10 – 15 mins</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-stone-200">
                <span className="font-bold text-stone-800">Total</span>
                <span className="font-black text-amber-700">₹{lastPlacedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => setShowConfirmationModal(false)}
              className="w-full py-3.5 bg-stone-900 text-white rounded-2xl font-black text-sm hover:bg-stone-800 transition-colors shadow-sm"
            >
              Back to Menu
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        tableId={tableId}
        onUpdateQuantity={updateCartQuantity}
        onClear={clearCart}
        onCheckout={handlePlaceOrder}
        isProcessing={isProcessing}
      />

      {/* Table Presence Verification Popup */}
      {showVerifyModal && !tableVerified && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-7 text-center shadow-2xl relative border border-stone-200 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-700 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-[11px] font-black uppercase tracking-wider mb-2">
              <span>Table #{tableId}</span>
            </div>

            <h3 className="text-2xl font-black text-stone-900 font-heading mb-1.5">
              Enter Table Code
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed mb-5">
              Please enter the 4-digit code shown on your Table #{tableId} stand to verify you are seated at this table.
            </p>

            <form onSubmit={handleVerifyTableSubmit} className="space-y-3 text-left">
              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  value={tableCodeInput}
                  onChange={(e) => {
                    setTableCodeInput(e.target.value);
                    setCodeError('');
                  }}
                  placeholder="Enter 4-digit code"
                  className="w-full px-4 py-3.5 bg-stone-50 border-2 border-stone-200 rounded-2xl text-center text-2xl font-black font-mono tracking-[0.35em] text-stone-900 placeholder:tracking-normal placeholder:text-sm placeholder:font-sans placeholder:font-medium placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-600"
                />
              </div>

              {codeError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{codeError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!tableCodeInput.trim()}
                className="w-full py-3.5 bg-stone-900 hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl font-black text-sm transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify &amp; Unlock Ordering</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowVerifyModal(false)}
              className="mt-4 text-xs font-bold text-stone-400 hover:text-stone-700 transition-colors"
            >
              Browse menu only (ordering stays locked)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerPage;
