import React, { useState } from 'react';
import { 
  Plus, Search, Edit3, Trash2, Check, 
  X, Sparkles, AlertCircle, Eye, EyeOff 
} from 'lucide-react';
import { MENU_ITEMS } from '../../constants';
import { MenuItem, Category } from '../../types';
import { useToast } from '../common/Toast';

const CATEGORIES: (Category | 'All')[] = ['All', 'Coffee', 'Tea', 'Brunch', 'Pastries', 'Desserts'];

const MenuItemsPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // New item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<Category>('Coffee');
  const [newItemImage, setNewItemImage] = useState('');
  const [newItemCalories, setNewItemCalories] = useState('');

  const toggleAvailability = (id: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = item.isAvailable === false ? true : false;
        showToast(
          `"${item.name}" marked as ${nextState ? 'In Stock' : 'Sold Out'}`,
          nextState ? 'success' : 'info'
        );
        return { ...item, isAvailable: nextState };
      }
      return item;
    }));
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove "${name}" from the menu?`)) {
      setItems(prev => prev.filter(i => i.id !== id));
      showToast(`Removed "${name}" from menu`, 'info');
    }
  };

  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) {
      showToast('Please enter item name and price', 'error');
      return;
    }

    const priceNum = parseFloat(newItemPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      showToast('Please enter a valid price', 'error');
      return;
    }

    const createdItem: MenuItem = {
      id: Math.random().toString(36).substring(2, 9),
      name: newItemName.trim(),
      description: newItemDesc.trim() || 'Freshly prepared specialty dish.',
      price: priceNum,
      category: newItemCategory,
      image: newItemImage.trim() || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600',
      calories: newItemCalories ? parseInt(newItemCalories) : undefined,
      tags: ['Chef\'s Special'],
      isAvailable: true,
    };

    setItems(prev => [createdItem, ...prev]);
    showToast(`Added "${createdItem.name}" to menu!`, 'success');
    setShowAddModal(false);

    // Reset form
    setNewItemName('');
    setNewItemDesc('');
    setNewItemPrice('');
    setNewItemImage('');
    setNewItemCalories('');
  };

  const filteredItems = items.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = 
      !searchQuery.trim() || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-heading tracking-tight">
            Menu Items & Pricing
          </h1>
          <p className="text-stone-500 text-xs sm:text-sm font-medium mt-0.5">
            Manage your dishes, prices, descriptions, and real-time stock availability.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shadow-xs self-start sm:self-auto active:scale-95"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>Add New Dish</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl p-4 border border-stone-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search menu dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar w-full md:w-auto">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Dishes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className={`bg-white rounded-3xl border p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
              item.isAvailable === false ? 'border-rose-200 bg-rose-50/20' : 'border-stone-200/80'
            }`}
          >
            <div>
              <div className="relative h-44 rounded-2xl overflow-hidden mb-3 bg-stone-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold">
                  {item.category}
                </span>

                <button
                  onClick={() => toggleAvailability(item.id)}
                  className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md transition-all ${
                    item.isAvailable === false
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-600/90 text-white'
                  }`}
                >
                  {item.isAvailable === false ? 'Sold Out' : 'In Stock'}
                </button>
              </div>

              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-extrabold text-stone-900 text-base leading-snug">
                  {item.name}
                </h3>
                <span className="text-base font-black text-amber-700 font-heading shrink-0">
                  ₹{item.price.toFixed(2)}
                </span>
              </div>

              <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mb-3">
                {item.description}
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-[11px] text-stone-400 font-medium">
                {item.calories ? `${item.calories} kcal` : 'Artisanal'}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => toggleAvailability(item.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors flex items-center gap-1"
                  title="Toggle stock status"
                >
                  {item.isAvailable === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{item.isAvailable === false ? 'Enable' : 'Disable'}</span>
                </button>

                <button
                  onClick={() => handleDeleteItem(item.id, item.name)}
                  className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors"
                  title="Delete dish"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative border border-stone-200 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200"
            >
              ✕
            </button>

            <h3 className="text-xl font-black text-stone-900 font-heading mb-1">
              Add New Dish to Menu
            </h3>
            <p className="text-xs text-stone-500 mb-6">
              Item will be immediately available to order on customer table menus.
            </p>

            <form onSubmit={handleAddNewItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Cinnamon Spiced French Toast"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="280"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value as Category)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    <option value="Coffee">Coffee</option>
                    <option value="Tea">Tea</option>
                    <option value="Brunch">Brunch</option>
                    <option value="Pastries">Pastries</option>
                    <option value="Desserts">Desserts</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief culinary ingredients description..."
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Calories (optional)</label>
                  <input
                    type="number"
                    placeholder="320"
                    value={newItemCalories}
                    onChange={(e) => setNewItemCalories(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Photo Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newItemImage}
                    onChange={(e) => setNewItemImage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-black transition-colors shadow-sm"
                >
                  Save & Publish Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuItemsPage;
