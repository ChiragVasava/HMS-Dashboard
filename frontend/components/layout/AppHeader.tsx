'use client';

import React from 'react';
import { Minimize2, Bell, Sun, Search, Command } from 'lucide-react';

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
        <div className="flex items-center gap-2 border border-[#E2E8F0] rounded-[5px] px-3 bg-white"
          style={{ width: '250px', height: '32px' }}
        >
          <Search size={14} className="text-[#94A3B8] shrink-0" />
          <input
            type="text"
            placeholder="Search Keyword"
            className="flex-1 outline-none bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8]"
            style={{ fontSize: '14px' }}
          />
          <div
            className="flex items-center gap-1 px-2 py-[2px] rounded-[6px] bg-[#1F6DB2] shrink-0"
            style={{ width: '22px', height: '22px', justifyContent: 'center' }}
          >
            <Command size={12} className="text-white" />
          </div>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* Minimize */}
        <button className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors">
          <Minimize2 size={15} className="text-[#334155]" />
        </button>

        {/* Flag */}
        <button className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors overflow-hidden">
          <span className="text-base">🇺🇸</span>
        </button>

        {/* Bell */}
        <button className="relative w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors">
          <Bell size={15} className="text-[#334155]" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
        </button>

        {/* Sun */}
        <button className="w-8 h-8 border border-[#E2E8F0] rounded-[10px] flex items-center justify-center hover:bg-[#EEF2F7] transition-colors">
          <Sun size={15} className="text-[#334155]" />
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-[10px] bg-[#1F6DB2] flex items-center justify-center cursor-pointer overflow-hidden"
        >
          <span className="text-white text-xs font-semibold">A</span>
        </div>
      </div>
    </header>
  );
}
