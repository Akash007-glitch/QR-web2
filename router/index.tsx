import React from 'react';
import { createBrowserRouter, Navigate, useSearchParams } from 'react-router-dom';
import LandingPage from '../components/LandingPage';
import CustomerPage from '../components/CustomerPage';
import KitchenPage from '../components/KitchenPage';
import OwnerPage from '../components/OwnerPage';
import StaffProtectedRoute from '../components/StaffProtectedRoute';
import { getQrCustomerLock, getStaffRole } from '../services/tableSecurity';

// Component to handle legacy URL redirects and keep QR customers inside the menu
const RootHandler = () => {
    const [searchParams] = useSearchParams();

    const tableParam = searchParams.get('table');
    const qrParam = searchParams.get('qr');
    const staffParam = searchParams.get('staff');
    const viewParam = searchParams.get('view');

    // Handle legacy URLs
    if (tableParam) {
        const qrSuffix = qrParam ? `&qr=${encodeURIComponent(qrParam)}` : '';
        return <Navigate to={`/customer?table=${encodeURIComponent(tableParam)}${qrSuffix}`} replace />;
    }
    if (staffParam === 'kitchen') {
        return <Navigate to="/kitchen" replace />;
    }
    if (viewParam === 'owner-dashboard') {
        return <Navigate to="/owner" replace />;
    }

    // Keep customers who arrived via QR scan locked to their table menu
    const lockedTable = getQrCustomerLock();
    if (lockedTable && !getStaffRole()) {
        return <Navigate to={`/customer?table=${encodeURIComponent(lockedTable)}&qr=1`} replace />;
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
        element: (
            <StaffProtectedRoute requiredRole="kitchen">
                <KitchenPage />
            </StaffProtectedRoute>
        ),
    },
    {
        path: '/owner',
        element: (
            <StaffProtectedRoute requiredRole="owner">
                <OwnerPage />
            </StaffProtectedRoute>
        ),
    },
    {
        // 404 fallback
        path: '*',
        element: <Navigate to="/" replace />,
    },
]);

export default router;
