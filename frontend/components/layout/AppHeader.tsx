'use client';

import React from 'react';
import { Minimize2, Bell, Sun, Command } from 'lucide-react';

export default function AppHeader() {
  return (
    <header
      className="fixed top-0 right-0 bg-white border-b border-[#E2E8F0] flex items-center justify-between px-6 z-30"
      style={{
        left: '240px',
        height: '52px',
      }}
    >
      {/* Search */}
      <div className="relative flex items-center">
        <div
          className="flex items-center gap-2 border border-[#E2E8F0] rounded-[6px] pl-3 pr-1.5 bg-white"
          style={{ width: '250px', height: '34px' }}
        >
          <input
            type="text"
            placeholder="Search Keyword"
            className="flex-1 outline-none bg-transparent text-[#0F172A] placeholder:text-[#94A3B8]"
            style={{ fontSize: '13px' }}
          />
          <div
            className="flex items-center justify-center rounded-[5px] bg-[#1F6DB2] shrink-0"
            style={{ width: '22px', height: '22px' }}
          >
            <Command size={12} className="text-white" />
          </div>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2.5">
        <button
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Fullscreen"
        >
          <Minimize2 size={14} className="text-[#334155]" />
        </button>

        <button
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Language"
        >
          <span className="text-[15px] leading-none">🇺🇸</span>
        </button>

        <button
          className="relative w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell size={14} className="text-[#334155]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#DC2626] rounded-full" />
        </button>

        <button
          className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors cursor-pointer"
          title="Theme"
        >
          <Sun size={14} className="text-[#334155]" />
        </button>

        <div
          className="w-8 h-8 rounded-[10px] bg-[#1F6DB2] flex items-center justify-center cursor-pointer overflow-hidden"
          title="Admin"
        >
          <span className="text-white text-xs font-semibold">AD</span>
        </div>
      </div>
    </header>
  );
}
