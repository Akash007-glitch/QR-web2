import React, { useState } from 'react';
import TopNavBar from './TopNavBar';
import Sidebar from './Sidebar';

interface DashboardLayoutProps {
    children: React.ReactNode;
    currentPage: string;
    onNavigate: (page: string) => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, currentPage, onNavigate }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-stone-50">
            {/* Top Navigation Bar */}
            <TopNavBar onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />

            <div className="flex">
                {/* Sidebar */}
                <Sidebar
                    currentPage={currentPage}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                    onNavigate={onNavigate}
                />

                {/* Main Content Area */}
                <main className="flex-1 lg:ml-64 mt-16 p-6 transition-all duration-300">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}
        </div>
    );
};

export default DashboardLayout;
