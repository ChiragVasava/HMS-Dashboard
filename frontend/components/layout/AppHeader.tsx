'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Minimize2, Maximize2, Bell, Sun, Command, LogOut } from 'lucide-react';
import { useSidebar } from '@/lib/context/SidebarContext';
import { useToast } from '@/lib/context/ToastContext';

export default function AppHeader() {
  const { collapsed } = useSidebar();
  const { showToast } = useToast();
  const router = useRouter();
  const [searchValue, setSearchValue] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      showToast('Fullscreen mode is blocked by the browser.', 'warning');
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!searchValue.trim()) {
      showToast('Enter a keyword to search (global search requires backend integration).', 'info');
      return;
    }
    showToast(`Global search for "${searchValue.trim()}" requires backend integration.`, 'info');
  }

  function handleLogout() {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('hms_token');
    }
    setProfileOpen(false);
    router.push('/login');
  }

  return (
    <header
      className="fixed top-0 right-0 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 z-30 transition-all duration-300"
      style={{
        left: collapsed ? '64px' : '240px',
        height: '52px',
      }}
    >
      {/* Search */}
      <form onSubmit={handleSearchSubmit} className="relative flex items-center">
        <div
          className="flex items-center gap-2 border border-[#E2E8F0] rounded-[6px] pl-3 pr-1.5 bg-white"
          style={{ width: '250px', height: '34px' }}
        >
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search Keyword"
            aria-label="Search Keyword"
            className="flex-1 outline-none bg-transparent text-[#0F172A] placeholder:text-[#94A3B8]"
            style={{ fontSize: '13px' }}
          />
          <button
            type="submit"
            className="flex items-center justify-center rounded-[5px] bg-[#1F6DB2] shrink-0 cursor-pointer hover:bg-[#155fa0] transition-colors"
            style={{ width: '22px', height: '22px' }}
            title="Search (requires backend integration)"
          >
            <Command size={12} className="text-white" />
          </button>
        </div>
      </form>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 relative">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? (
            <Minimize2 size={14} className="text-[#334155]" />
          ) : (
            <Maximize2 size={14} className="text-[#334155]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => showToast('Language switching is not implemented (English only).', 'info')}
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Language (English only)"
          aria-label="Language selector"
        >
          <span className="text-[15px] leading-none">🇺🇸</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((v) => !v);
            }}
            className="relative w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={14} className="text-[#334155]" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#DC2626] rounded-full" />
          </button>
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#E2E8F0] rounded-[12px] p-3.5 shadow-lg z-50">
                <div className="text-[13px] font-semibold text-[#0F172A] mb-1">Notifications</div>
                <p className="text-[12px] text-[#475569]">
                  Real-time notifications require backend integration.
                </p>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => showToast('Dark theme is outside assignment scope (Light mode only).', 'info')}
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Theme (Light mode only)"
          aria-label="Theme toggle"
        >
          <Sun size={14} className="text-[#334155]" />
        </button>

        {/* Admin Avatar / Account Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((v) => !v);
            }}
            className="w-8 h-8 rounded-[10px] bg-[#1F6DB2] flex items-center justify-center cursor-pointer overflow-hidden hover:opacity-90 transition-opacity"
            title="Admin account"
            aria-label="Admin account menu"
          >
            <span className="text-white text-xs font-semibold">AD</span>
          </button>
          {profileOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-[#E2E8F0] rounded-[12px] p-2 shadow-lg z-50">
                <div className="px-2.5 py-2 border-b border-[#E2E8F0]">
                  <div className="text-[13px] font-semibold text-[#0F172A]">Admin</div>
                  <div className="text-[11.5px] text-[#475569]">Hospital Administrator</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-2.5 py-2 mt-1 rounded-[8px] text-[13px] text-[#B71C1C] hover:bg-[#FBECEA] transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Sign out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
