import React from 'react';
import AppSidebar from './AppSidebar';
import AppHeader from './AppHeader';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#EEF2F7]">
      <AppSidebar />
      <AppHeader />
      <main
        className="transition-all duration-300"
        style={{
          marginLeft: '240px',
          paddingTop: '52px',
        }}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
