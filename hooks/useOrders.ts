import { useState, useEffect } from 'react';
import { Order } from '../types';

// Custom hook to manage orders with localStorage persistence
export const useOrders = () => {
    const [orders, setOrders] = useState<Order[]>([]);

    // Load orders from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('lumiere_live_orders_v3');
        if (saved) {
            setOrders(JSON.parse(saved));
        }

        // Listen for storage changes (cross-tab synchronization)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'lumiere_live_orders_v3' && e.newValue) {
                setOrders(JSON.parse(e.newValue));
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Save orders to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('lumiere_live_orders_v3', JSON.stringify(orders));
    }, [orders]);

    const addOrder = (order: Order) => {
        setOrders(prev => [order, ...prev]);
    };

    const updateOrderStatus = (id: string, status: Order['status']) => {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    };

    return { orders, addOrder, updateOrderStatus };
};
