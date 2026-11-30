'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  ChevronDown,
  Package,
  PackageOpen,
  Truck,
  BadgeDollarSign,
  FileBarChart,
  Settings,
  ChevronLeft,
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: React.ElementType;
  active?: boolean;
  expandable?: boolean;
  href?: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Patient management', icon: ShoppingCart, expandable: true },
  { label: 'OPD management', icon: Package, expandable: true },
  { label: 'IPD management', icon: PackageOpen, expandable: true },
  { label: 'Hospital operations', icon: Truck, expandable: true },
  { label: 'Administration', icon: BadgeDollarSign, expandable: true },
  { label: 'Invoices', icon: FileBarChart },
  { label: 'Settings', icon: Settings },
];

export default function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className="fixed left-0 top-0 h-full bg-white border-r border-[#E2E8F0] flex flex-col z-40 transition-all duration-300"
      style={{ width: collapsed ? '64px' : '240px' }}
    >
      {/* Brand Header */}
      <div className="px-5 py-4 flex items-center gap-3 border-b border-[#E2E8F0]" style={{ minHeight: '72px' }}>
        {/* Logo mark */}
        <div className="relative shrink-0">
          <div
            className="w-[31px] h-[31px] rounded-sm bg-[#172554] flex items-center justify-center"
          >
            <span className="text-white text-[10px] font-bold">H</span>
          </div>
          <div className="absolute -top-[2px] -right-[2px] w-[8.5px] h-[8.5px] rounded-full bg-[#F97316]" />
        </div>
        {!collapsed && (
          <div>
            <div
              className="text-[#1A1A1A] leading-none"
              style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 800, fontSize: '20px' }}
            >
              HMS 360
            </div>
            <div
              className="text-[#334155] mt-[2px] tracking-[0.08em]"
              style={{ fontFamily: '"DM Sans", sans-serif', fontWeight: 500, fontSize: '6.9px' }}
            >
              HOSPITAL MANAGEMENT
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-4 overflow-y-auto">
        {!collapsed && (
          <div
            className="mb-3 px-1 text-[#7E8299] uppercase tracking-[0.1em]"
            style={{ fontFamily: '"Segoe UI", sans-serif', fontWeight: 600, fontSize: '12px' }}
          >
            MENU
          </div>
        )}
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <button
                  className={`w-full flex items-center gap-2 rounded-[8px] transition-colors ${
                    item.active
                      ? 'bg-[#172554] text-white'
                      : 'text-[#707D97] hover:bg-[#EEF2F7]'
                  } ${collapsed ? 'justify-center px-3 py-2' : 'px-3 py-2'}`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    size={18}
                    className={item.active ? 'text-white' : 'text-[#707D97]'}
                  />
                  {!collapsed && (
                    <>
                      <span
                        className="flex-1 text-left truncate"
                        style={{
                          fontSize: '14px',
                          fontWeight: item.active ? 700 : 500,
                          lineHeight: '20px',
                        }}
                      >
                        {item.label}
                      </span>
                      {item.expandable && (
                        <ChevronDown size={14} className={item.active ? 'text-white' : 'text-[#707D97]'} />
                      )}
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-[72px] w-6 h-6 bg-white border border-[#E2E8F0] rounded-[4px] flex items-center justify-center shadow-sm z-50"
        title={collapsed ? 'Expand' : 'Collapse'}
      >
        <ChevronLeft
          size={12}
          className="text-[#334155] transition-transform"
          style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
    </aside>
  );
}
