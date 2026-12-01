import React from 'react';
import { createBrowserRouter, Navigate, useSearchParams } from 'react-router-dom';
import LandingPage from '../components/LandingPage';
import CustomerPage from '../components/CustomerPage';
import KitchenPage from '../components/KitchenPage';
import OwnerPage from '../components/OwnerPage';

// Component to handle legacy URL redirects
const RootHandler = () => {
    const [searchParams] = useSearchParams();

    const tableParam = searchParams.get('table');
    const staffParam = searchParams.get('staff');
    const viewParam = searchParams.get('view');

    // Handle legacy URLs
    if (tableParam) {
        return <Navigate to={`/customer?table=${tableParam}`} replace />;
    }
    if (staffParam === 'kitchen') {
        return <Navigate to="/kitchen" replace />;
    }
    if (viewParam === 'owner-dashboard') {
        return <Navigate to="/owner" replace />;
    }

    // No legacy params, show landing page
    return <LandingPage />;
};

export const router = createBrowserRouter([
    {
        path: '/',
        element: <RootHandler />,
    },
    {
        path: '/customer',
        element: <CustomerPage />,
    },
    {
        path: '/kitchen',
        element: <KitchenPage />,
    },
    {
        path: '/owner',
        element: <OwnerPage />,
    },
    {
        // 404 fallback
        path: '*',
        element: <Navigate to="/" replace />,
    },
]);

export default router;
