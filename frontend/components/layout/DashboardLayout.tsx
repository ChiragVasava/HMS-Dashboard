'use client';

import React from 'react';
import AppSidebar from './AppSidebar';
import AppHeader from './AppHeader';
import { useSidebar } from '@/lib/context/SidebarContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-[#EEF2F7]">
      <AppSidebar />
      <AppHeader />
      <main
        className="transition-all duration-300"
        style={{
          marginLeft: collapsed ? '64px' : '240px',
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
