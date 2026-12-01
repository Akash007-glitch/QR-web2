import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Search, X, Sparkles, Plus, Minus, ShoppingBag, 
  Clock, ChefHat, CheckCircle2, Flame, Heart, 
  ArrowRight, Filter, AlertCircle, Utensils
} from 'lucide-react';
import Header from './Header';
import CartSidebar from './CartSidebar';
import { MenuItem, CartItem, Order, Category } from '../types';
import { MENU_ITEMS, TABLES } from '../constants';
import { useOrders } from '../hooks/useOrders';
import { useToast } from './common/Toast';

const CATEGORIES: (Category | 'All')[] = ['All', 'Coffee', 'Tea', 'Brunch', 'Pastries', 'Desserts'];

const DIETARY_FILTERS = [
  { label: 'All Diets', tag: 'all' },
  { label: '🌱 Vegetarian', tag: 'Vegetarian' },
  { label: '🌿 Vegan', tag: 'Vegan' },
  { label: '🌾 Gluten-Free', tag: 'Gluten-Free' },
  { label: '⭐ Popular', tag: 'Popular' },
];

const CustomerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const tableId = searchParams.get('table');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [activeDietFilter, setActiveDietFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [modalCustomNotes, setModalCustomNotes] = useState('');
  const [modalOption, setModalOption] = useState<string>('');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  const { orders, addOrder } = useOrders();

  // Redirect if invalid or missing table
  useEffect(() => {
    if (!tableId || !TABLES.includes(tableId)) {
      navigate('/');
    }
  }, [tableId, navigate]);

  // Active orders for this table
  const activeTableOrders = useMemo(() => {
    if (!tableId) return [];
    return orders
      .filter(o => o.tableId === tableId && o.status !== 'Delivered')
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [orders, tableId]);

  const addToCart = (item: MenuItem, customOptions: string[] = [], notes: string = '') => {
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
      const matchesDiet = 
        activeDietFilter === 'all' || 
        (item.tags && item.tags.includes(activeDietFilter));
      const matchesSearch = 
        !searchQuery.trim() || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesDiet && matchesSearch;
    });
  }, [activeCategory, activeDietFilter, searchQuery]);

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalCartValue = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (!tableId) return null;

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-32">
      <Header tableId={tableId} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6">
        {/* Welcome Banner */}
        <section className="bg-gradient-to-br from-stone-900 via-stone-800 to-amber-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-stone-900/10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
              Live Dining • Table #{tableId}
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

                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  activeTableOrders[0].status === 'Pending' 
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
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    activeTableOrders[0].status ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-500'
                  }`}>
                    ✓
                  </div>
                  <span className="text-[10px] font-bold text-stone-700">Received</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    activeTableOrders[0].status === 'Preparing' || activeTableOrders[0].status === 'Ready'
                      ? 'bg-sky-600 text-white animate-pulse'
                      : 'bg-stone-200 text-stone-500'
                  }`}>
                    2
                  </div>
                  <span className="text-[10px] font-bold text-stone-700">Cooking</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    activeTableOrders[0].status === 'Ready'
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
                className={`px-5 py-2.5 rounded-2xl text-xs font-black tracking-tight whitespace-nowrap transition-all duration-200 active:scale-95 ${
                  activeCategory === category
                    ? 'bg-stone-900 text-white shadow-md shadow-stone-900/10'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200/70'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {DIETARY_FILTERS.map(filter => (
              <button
                key={filter.tag}
                onClick={() => setActiveDietFilter(filter.tag)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all ${
                  activeDietFilter === filter.tag
                    ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs'
                    : 'bg-stone-100/80 text-stone-600 hover:bg-stone-200/80'
                }`}
              >
                {filter.label}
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
                No items match your active search or dietary filter. Try clearing your filters to see our full menu.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                  setActiveDietFilter('all');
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
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  t === 'Popular' || t === 'Best Seller'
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

                      {inCartItem ? (
                        <div className="flex items-center gap-2 bg-stone-100 p-1 rounded-xl">
                          <button
                            onClick={() => updateCartQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center active:scale-90 transition-transform"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-black text-stone-900">
                            {inCartItem.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.id, 1)}
                            className="w-8 h-8 rounded-lg bg-white hover:bg-stone-50 text-stone-700 shadow-2xs flex items-center justify-center active:scale-90 transition-transform"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if (item.category === 'Coffee' || item.category === 'Tea') {
                              setSelectedItemForModal(item);
                            } else {
                              addToCart(item);
                            }
                          }}
                          className="px-4 py-2 bg-stone-900 hover:bg-amber-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs active:scale-95 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Tray</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Floating Bottom Cart Bar (Sticky when cart > 0) */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 animate-in slide-in-from-bottom-5 duration-300">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-stone-700/50 group active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black text-sm shadow-md">
                {totalCartCount}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-amber-400 uppercase tracking-widest leading-none">
                  Table #{tableId} Tray
                </p>
                <p className="text-sm font-extrabold text-white leading-tight">
                  Review & Send Order
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-lg font-black text-amber-400 font-heading">
                ₹{totalCartValue.toFixed(2)}
              </span>
              <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      )}

      {/* Item Customization Modal */}
      {selectedItemForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-stone-200">
            <button
              onClick={() => setSelectedItemForModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
            >
              <X className="w-4 h-4" />
            </button>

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
                    <button
                      key={milk}
                      onClick={() => setModalOption(milk)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                        modalOption === milk
                          ? 'border-amber-600 bg-amber-50 text-amber-900'
                          : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {milk}
                    </button>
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

            <button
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
            </button>
          </div>
        </div>
      )}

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
    </div>
  );
};

export default CustomerPage;
