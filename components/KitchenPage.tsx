import React from 'react';
import KitchenDashboard from './KitchenDashboard';
import { useOrders } from '../hooks/useOrders';

const KitchenPage: React.FC = () => {
    const { orders, updateOrderStatus } = useOrders();

    return <KitchenDashboard orders={orders} onUpdateStatus={updateOrderStatus} orderSuccess={false} />;
};

export default KitchenPage;
